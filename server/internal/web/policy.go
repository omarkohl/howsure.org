package web

import (
	"crypto/sha256"
	"encoding/base64"
	"regexp"
	"strings"
)

var (
	scriptElement = regexp.MustCompile(`(?is)<script([^>]*)>(.*?)</script>`)
	srcAttribute  = regexp.MustCompile(`(?i)\ssrc\s*=`)
	// Set by scripts/inject-meta.js if the build has analytics
	goatcounter = regexp.MustCompile(`\sdata-goatcounter="(https://[^/"]+)`)
)

// contentSecurityPolicy allows what the page itself contains: inline scripts by their hash, and the
// analytics only if the build has them.
func contentSecurityPolicy(index string) string {
	script := []string{"'self'"}
	for _, element := range scriptElement.FindAllStringSubmatch(index, -1) {
		if attributes, content := element[1], element[2]; !srcAttribute.MatchString(attributes) {
			sum := sha256.Sum256([]byte(content))
			script = append(script, "'sha256-"+base64.StdEncoding.EncodeToString(sum[:])+"'")
		}
	}
	// The service worker fetches the font styles for its cache: for the policy, that is a connection
	connect := []string{"'self'", "https://fonts.googleapis.com"}
	img := []string{"'self'"}
	if match := goatcounter.FindStringSubmatch(index); match != nil {
		script = append(script, "gc.zgo.at")
		connect = append(connect, match[1])
		img = append(img, match[1])
	}
	return strings.Join([]string{
		"default-src 'self'",
		"script-src " + strings.Join(script, " "),
		"style-src 'self' https://fonts.googleapis.com",
		// Only the attributes: the message for browsers without JavaScript has them
		"style-src-attr 'unsafe-inline'",
		"font-src https://fonts.gstatic.com",
		"connect-src " + strings.Join(connect, " "),
		"img-src " + strings.Join(img, " "),
		"object-src 'none'",
		"base-uri 'none'",
		"form-action 'self'",
		"frame-ancestors 'none'",
	}, "; ")
}
