// Package web serves the built app.
package web

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/base64"
	"fmt"
	"html"
	"io/fs"
	"net/http"
	"path"
	"strings"
	"time"
)

const indexName = "index.html"

// App holds the files in memory: there are few, and nothing outside of the folder can be reached.
type App struct {
	files  map[string]file
	policy string
	// Preview returns what a chat shows of a public link, or false if the link does not work. Nil: never anything.
	Preview func(ctx context.Context, token string) (title, text string, ok bool)
}

type file struct {
	content      []byte
	contentType  string
	cacheControl string
	etag         string
}

// siteURL is for the public address of the site in the page. One build is for all sites.
const siteURL = "{{SITE_URL}}"

// Analytics are a choice of the server. The build leaves a place in each page, and a file with what goes there,
// see scripts/tracking.ts.
const (
	trackingName  = "tracking.html"
	trackingPlace = "<!-- TRACKING_CODE -->"
	counterSite   = "{{GOATCOUNTER_SITE}}"
)

// Load reads the built app. Without an index.html the error is fs.ErrNotExist.
func Load(dir fs.FS, origin, goatcounterSite string) (*App, error) {
	// First, so that a wrong folder is not read as a whole
	index, err := fs.ReadFile(dir, indexName)
	if err != nil {
		return nil, err
	}
	tracking := ""
	if goatcounterSite != "" {
		template, err := fs.ReadFile(dir, trackingName)
		if err != nil {
			return nil, fmt.Errorf("this build of the app cannot count visits: %v", err) // not %w: no index.html is another matter
		}
		tracking = strings.ReplaceAll(string(template), counterSite, goatcounterSite)
	}
	fill := func(page []byte) []byte { return bytes.ReplaceAll(page, []byte(trackingPlace), []byte(tracking)) }
	app := &App{files: map[string]file{}, policy: contentSecurityPolicy(string(fill(index)))}
	err = fs.WalkDir(dir, ".", func(name string, entry fs.DirEntry, err error) error {
		if err != nil || entry.IsDir() || name == trackingName {
			return err
		}
		content, err := fs.ReadFile(dir, name)
		if err != nil {
			return err
		}
		if path.Ext(name) == ".html" {
			content = fill(bytes.ReplaceAll(content, []byte(siteURL), []byte(origin)))
		}
		app.files[name] = newFile(name, content)
		return nil
	})
	if err != nil {
		return nil, err
	}
	return app, nil
}

// contentTypes are fixed here because the table of package mime depends on the machine. Other files
// get theirs from http.ServeContent.
var contentTypes = map[string]string{
	".css":         "text/css; charset=utf-8",
	".html":        "text/html; charset=utf-8",
	".ico":         "image/x-icon",
	".js":          "text/javascript; charset=utf-8",
	".png":         "image/png",
	".svg":         "image/svg+xml",
	".webmanifest": "application/manifest+json",
}

func newFile(name string, content []byte) file {
	f := file{
		content:     content,
		contentType: contentTypes[path.Ext(name)],
		// Installed apps would miss updates if the browser kept these without asking
		cacheControl: "no-cache",
	}
	// Vite puts a hash of the content into these names
	if strings.HasPrefix(name, "assets/") {
		f.cacheControl = "public, max-age=31536000, immutable"
	}
	// Not the time of the file: image builds may give all versions the same one
	sum := sha256.Sum256(content)
	f.etag = `"` + base64.RawURLEncoding.EncodeToString(sum[:]) + `"`
	return f
}

// publicName is the page of the public links, with the token as the next part of the path. Search engines must not list it.
const publicName = "public"

// What public.html leaves open, see scripts/previewPages.ts
const (
	previewToken = "{{TOKEN}}"
	previewTitle = "{{TITLE}}"
	previewText  = "{{TEXT}}"
)

// publicPage is the app with a preview of what is behind the link. Chats read only this, as they run no scripts.
func (a *App) publicPage(ctx context.Context, token string) file {
	title := "A prediction or wager, shared with you"
	text := "See who says what, how sure they are, and how it turns out. This link always shows the latest state. No account needed."
	part := ""
	if token != "" && a.Preview != nil {
		if t, d, ok := a.Preview(ctx, token); ok {
			title, text, part = t, d, "/"+token
		}
	}
	// All at once: what people have written is not searched again
	content := strings.NewReplacer(previewToken, html.EscapeString(part), previewTitle, html.EscapeString(title),
		previewText, html.EscapeString(text)).Replace(string(a.files[publicName+".html"].content))
	f := newFile(publicName+".html", []byte(content))
	f.cacheControl = "private, no-cache"
	return f
}

func (a *App) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		w.Header().Set("Allow", "GET, HEAD")
		http.Error(w, http.StatusText(http.StatusMethodNotAllowed), http.StatusMethodNotAllowed)
		return
	}
	name := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
	first, token, _ := strings.Cut(name, "/")
	isPublic := first == publicName
	f, ok := a.files[name]
	if _, exists := a.files[publicName+".html"]; isPublic && exists {
		f, ok = a.publicPage(r.Context(), token), true
	}
	if !ok {
		// A page of the app with a preview of its own, such as the calculator
		f, ok = a.files[name+".html"]
	}
	if !ok {
		// The API gets here only with an encoded slash, which the mux takes for a part of the name
		if path.Ext(name) != "" || name == "api" || strings.HasPrefix(name, "api/") {
			http.NotFound(w, r)
			return
		}
		// An address inside the app, which shows its own "not found"
		f = a.files[indexName]
	}
	h := w.Header()
	h.Set("Content-Security-Policy", a.policy)
	h.Set("Cache-Control", f.cacheControl)
	h.Set("ETag", f.etag)
	if isPublic {
		h.Set("X-Robots-Tag", "noindex")
	}
	if f.contentType != "" {
		h.Set("Content-Type", f.contentType)
	}
	http.ServeContent(w, r, name, time.Time{}, bytes.NewReader(f.content))
}
