package web

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"io/fs"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"testing/fstest"
)

const page = `<!doctype html><script type="module" src="/assets/index-1a2b.js"></script><div id="root"></div>`

const origin = "https://howsure.example"

func load(t *testing.T, index string) *App {
	t.Helper()
	app, err := Load(fstest.MapFS{
		"index.html":             {Data: []byte(index)},
		"sw.js":                  {Data: []byte("worker")},
		"manifest.webmanifest":   {Data: []byte("{}")},
		"icon-192.png":           {Data: []byte("\x89PNG\r\n\x1a\n")},
		"favicon.ico":            {Data: []byte("ico")},
		"favicon.svg":            {Data: []byte("<svg/>")},
		"assets/index-1a2b.js":   {Data: []byte("script")},
		"assets/index-3c4d.css":  {Data: []byte("style")},
		"workbox-835c8c05.js":    {Data: []byte("workbox")},
		"deeper/folder/file.txt": {Data: []byte("text")},
	}, origin, "")
	if err != nil {
		t.Fatal(err)
	}
	return app
}

func request(app http.Handler, method, target string, header ...string) *http.Response {
	r := httptest.NewRequest(method, target, nil)
	for i := 0; i < len(header); i += 2 {
		r.Header.Set(header[i], header[i+1])
	}
	w := httptest.NewRecorder()
	app.ServeHTTP(w, r)
	return w.Result()
}

func body(t *testing.T, res *http.Response) string {
	t.Helper()
	var b strings.Builder
	if err := res.Write(&b); err != nil {
		t.Fatal(err)
	}
	_, content, _ := strings.Cut(b.String(), "\r\n\r\n")
	return content
}

func TestServesTheBuiltApp(t *testing.T) {
	const (
		revalidate = "no-cache"
		immutable  = "public, max-age=31536000, immutable"
	)
	app := load(t, page)
	tests := []struct {
		path         string
		status       int
		contentType  string
		cacheControl string
		body         string
	}{
		{"/", 200, "text/html; charset=utf-8", revalidate, page},
		{"/index.html", 200, "text/html; charset=utf-8", revalidate, page},
		{"/sw.js", 200, "text/javascript; charset=utf-8", revalidate, "worker"},
		{"/manifest.webmanifest", 200, "application/manifest+json", revalidate, "{}"},
		{"/icon-192.png", 200, "image/png", revalidate, "\x89PNG\r\n\x1a\n"},
		{"/favicon.ico", 200, "image/x-icon", revalidate, "ico"},
		{"/favicon.svg", 200, "image/svg+xml", revalidate, "<svg/>"},
		{"/workbox-835c8c05.js", 200, "text/javascript; charset=utf-8", revalidate, "workbox"},
		{"/assets/index-1a2b.js", 200, "text/javascript; charset=utf-8", immutable, "script"},
		{"/assets/index-3c4d.css", 200, "text/css; charset=utf-8", immutable, "style"},

		// Addresses inside the app
		{"/wager", 200, "text/html; charset=utf-8", revalidate, page},
		{"/wager/", 200, "text/html; charset=utf-8", revalidate, page},
		{"/claims/4F5K2J7Q", 200, "text/html; charset=utf-8", revalidate, page},
		{"/no/such/page", 200, "text/html; charset=utf-8", revalidate, page},
		// A folder is not listed
		{"/assets/", 200, "text/html; charset=utf-8", revalidate, page},
		{"/deeper/folder", 200, "text/html; charset=utf-8", revalidate, page},

		// A page instead of a missing file would hide the mistake, and an old app would run it
		{"/assets/index-old.js", 404, "text/plain; charset=utf-8", "", "404 page not found\n"},
		{"/.env", 404, "text/plain; charset=utf-8", "", "404 page not found\n"},
		// The server sends /api/ elsewhere, but not if the slash is encoded
		{"/api%2Fhealth", 404, "text/plain; charset=utf-8", "", "404 page not found\n"},
		{"/api", 404, "text/plain; charset=utf-8", "", "404 page not found\n"},
		{"/apidemic", 200, "text/html; charset=utf-8", revalidate, page},
		{"/../../etc/passwd.txt", 404, "text/plain; charset=utf-8", "", "404 page not found\n"},
	}
	for _, tt := range tests {
		t.Run(tt.path, func(t *testing.T) {
			res := request(app, http.MethodGet, tt.path)
			if res.StatusCode != tt.status {
				t.Errorf("status %d, want %d", res.StatusCode, tt.status)
			}
			if got := res.Header.Get("Content-Type"); got != tt.contentType {
				t.Errorf("Content-Type %q, want %q", got, tt.contentType)
			}
			if got := res.Header.Get("Cache-Control"); got != tt.cacheControl {
				t.Errorf("Cache-Control %q, want %q", got, tt.cacheControl)
			}
			if got := body(t, res); got != tt.body {
				t.Errorf("body %q, want %q", got, tt.body)
			}
		})
	}
}

func TestUnchangedFilesAreNotSentAgain(t *testing.T) {
	app := load(t, page)
	tag := request(app, http.MethodGet, "/wager").Header.Get("ETag")
	if res := request(app, http.MethodGet, "/wager", "If-None-Match", tag); res.StatusCode != 304 {
		t.Errorf("same version: status %d, want 304", res.StatusCode)
	}
	updated := load(t, page+"<!-- new -->")
	if res := request(updated, http.MethodGet, "/wager", "If-None-Match", tag); res.StatusCode != 200 {
		t.Errorf("new version: status %d, want 200", res.StatusCode)
	}
}

func TestAnswersOnlyReading(t *testing.T) {
	app := load(t, page)
	if res := request(app, http.MethodHead, "/wager"); res.StatusCode != 200 {
		t.Errorf("HEAD: status %d, want 200", res.StatusCode)
	}
	res := request(app, http.MethodPost, "/wager")
	if res.StatusCode != 405 || res.Header.Get("Allow") != "GET, HEAD" {
		t.Errorf("POST: status %d, Allow %q", res.StatusCode, res.Header.Get("Allow"))
	}
}

// One image is for all sites, so the build cannot know the address for the previews of links.
func TestThePageKnowsItsAddress(t *testing.T) {
	app := load(t, `<meta property="og:image" content="{{SITE_URL}}/og-image.png" />`)
	want := `<meta property="og:image" content="https://howsure.example/og-image.png" />`
	if got := body(t, request(app, http.MethodGet, "/wager")); got != want {
		t.Errorf("got %s", got)
	}
}

// The preview of a link to the calculator is not that of the site.
func TestAPageOfItsOwn(t *testing.T) {
	app, err := Load(fstest.MapFS{
		"index.html": {Data: []byte("site")},
		"wager.html": {Data: []byte("calculator at {{SITE_URL}}/wager")},
	}, origin, "")
	if err != nil {
		t.Fatal(err)
	}
	for target, want := range map[string]string{
		"/wager": "calculator at " + origin + "/wager", "/wagers": "site", "/wager/x": "site", "/": "site",
	} {
		res := request(app, http.MethodGet, target)
		if got := body(t, res); got != want {
			t.Errorf("%s: got %q, want %q", target, got, want)
		}
		if got := res.Header.Get("Content-Type"); got != "text/html; charset=utf-8" {
			t.Errorf("%s: got the type %q", target, got)
		}
	}
}

func TestAPublicLinkSaysWhatIsBehindIt(t *testing.T) {
	app, err := Load(fstest.MapFS{
		"index.html":  {Data: []byte("site")},
		"public.html": {Data: []byte(`{{SITE_URL}}/public{{TOKEN}}|{{TITLE}}|{{TEXT}}|{{TITLE}}`)},
	}, origin, "")
	if err != nil {
		t.Fatal(err)
	}
	const general = "|A prediction or wager, shared with you|See who says what"
	if got := body(t, request(app, http.MethodGet, "/public/GOOD")); !strings.HasPrefix(got, origin+"/public"+general) {
		t.Errorf("without previews: %s", got)
	}
	text := "Ana: Yes 70%"
	app.Preview = func(_ context.Context, token string) (string, string, bool) {
		return `<b>"{{TEXT}}" & {{SITE_URL}}`, text, token == "GOOD"
	}
	const title = `&lt;b&gt;&#34;{{TEXT}}&#34; &amp; {{SITE_URL}}`
	res := request(app, http.MethodGet, "/public/GOOD")
	if got, want := body(t, res), origin+"/public/GOOD|"+title+"|Ana: Yes 70%|"+title; got != want {
		t.Errorf("got %s, want %s", got, want)
	}
	if got := res.Header.Get("Cache-Control"); got != "private, no-cache" {
		t.Errorf("cached: %s", got)
	}
	for _, target := range []string{"/public", "/public/", "/public/OTHER", "/public/GOOD/more", `/public/"><script>`} {
		r := httptest.NewRequest(http.MethodGet, "/", nil)
		r.URL.Path = target
		w := httptest.NewRecorder()
		app.ServeHTTP(w, r)
		if got := w.Body.String(); !strings.HasPrefix(got, origin+"/public"+general) {
			t.Errorf("%s: %s", target, got)
		}
	}
	// It is not the same after a change
	etag := res.Header.Get("ETag")
	if got := request(app, http.MethodGet, "/public/GOOD", "If-None-Match", etag).StatusCode; got != http.StatusNotModified {
		t.Errorf("the same page again: %d", got)
	}
	text = "Ana: Yes 80%"
	if got := request(app, http.MethodGet, "/public/GOOD", "If-None-Match", etag).StatusCode; got != http.StatusOK {
		t.Errorf("another page: %d", got)
	}
}

// The links that anybody can open are in no list.
func TestSearchEnginesSkipThePublicLinks(t *testing.T) {
	app, err := Load(fstest.MapFS{
		"index.html": {Data: []byte("site")}, "public.html": {Data: []byte("shared")},
	}, origin, "")
	if err != nil {
		t.Fatal(err)
	}
	for target, want := range map[string]string{
		"/public": "noindex", "/public/": "noindex", "/public/TOKEN": "noindex", "/": "", "/wager": ""} {
		if got := request(app, http.MethodGet, target).Header.Get("X-Robots-Tag"); got != want {
			t.Errorf("%s: got %q, want %q", target, got, want)
		}
	}
}

func TestLoadNeedsAPage(t *testing.T) {
	_, err := Load(fstest.MapFS{"favicon.ico": {}}, origin, "")
	if !errors.Is(err, fs.ErrNotExist) {
		t.Errorf("got %v, want fs.ErrNotExist", err)
	}
}

// directive returns the sources of one directive of the page's policy.
func directive(t *testing.T, app *App, name string) []string {
	t.Helper()
	policy := request(app, http.MethodGet, "/").Header.Get("Content-Security-Policy")
	for part := range strings.SplitSeq(policy, ";") {
		if fields := strings.Fields(part); len(fields) > 0 && fields[0] == name {
			return fields[1:]
		}
	}
	t.Fatalf("no %s in the policy %q", name, policy)
	return nil
}

func TestPolicyWithoutAnalytics(t *testing.T) {
	app := load(t, page)
	want := map[string][]string{
		"default-src":     {"'self'"},
		"script-src":      {"'self'"},
		"frame-ancestors": {"'none'"},
		"object-src":      {"'none'"},
		"base-uri":        {"'none'"},
	}
	for name, sources := range want {
		if got := directive(t, app, name); !slices.Equal(got, sources) {
			t.Errorf("%s %q, want %q", name, got, sources)
		}
	}
}

func TestPolicyAllowsTheAnalyticsOfTheBuild(t *testing.T) {
	const inline = "\n      window.goatcounter = {no_onload: true}\n    "
	app := load(t, page+`<script>`+inline+`</script>
    <script data-goatcounter="https://example.goatcounter.com/count" async src="/count.js"></script>`)

	sum := sha256.Sum256([]byte(inline))
	hash := "'sha256-" + base64.StdEncoding.EncodeToString(sum[:]) + "'"
	if got, want := directive(t, app, "script-src"), []string{"'self'", hash}; !slices.Equal(got, want) {
		t.Errorf("script-src %q, want %q", got, want)
	}
	for _, name := range []string{"connect-src", "img-src"} {
		if got := directive(t, app, name); !slices.Contains(got, "https://example.goatcounter.com") {
			t.Errorf("%s %q lacks the analytics", name, got)
		}
	}
}

func TestCountsVisitsOnlyIfTheServerSaysSo(t *testing.T) {
	const marked = `<!doctype html><head><!-- TRACKING_CODE --></head>`
	const inline = `window.goatcounter = {no_onload: true}`
	sum := sha256.Sum256([]byte(inline))
	hash := "'sha256-" + base64.StdEncoding.EncodeToString(sum[:]) + "'"
	files := fstest.MapFS{
		"index.html": {Data: []byte(marked)},
		"wager.html": {Data: []byte(marked)},
		"tracking.html": {Data: []byte(`<script>` + inline + `</script>` +
			`<script data-goatcounter="https://{{GOATCOUNTER_SITE}}.goatcounter.com/count" async src="/count.js"></script>`)},
	}
	for _, site := range []string{"", "friends"} {
		app, err := Load(files, origin, site)
		if err != nil {
			t.Fatal(err)
		}
		for _, path := range []string{"/", "/wager"} {
			res := request(app, http.MethodGet, path)
			page, policy := body(t, res), res.Header.Get("Content-Security-Policy")
			counts := strings.Contains(page, `data-goatcounter="https://friends.goatcounter.com/count"`)
			allowed := strings.Contains(policy, "connect-src 'self' https://friends.goatcounter.com") &&
				strings.Contains(policy, hash)
			if counts != (site != "") || allowed != (site != "") || strings.Contains(page, "TRACKING_CODE") {
				t.Errorf("site %q, %s: %s\n%s", site, path, page, policy)
			}
		}
		// A template of the server, not a page
		if got := body(t, request(app, http.MethodGet, "/tracking.html")); strings.Contains(got, "GOATCOUNTER_SITE") {
			t.Errorf("the template is served: %s", got)
		}
	}
}

func TestRefusesToCountWithAnAppThatCannot(t *testing.T) {
	_, err := Load(fstest.MapFS{"index.html": {Data: []byte(page)}}, origin, "friends")
	if err == nil {
		t.Fatal("no error")
	}
}
