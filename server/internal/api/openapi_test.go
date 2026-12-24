package api

import (
	"maps"
	"os"
	"regexp"
	"slices"
	"strings"
	"testing"
)

// These tests read openapi.yaml line by line instead of parsing it: that would need another module.
// The browser tests check the answers themselves against it.

func readSpec(t *testing.T) string {
	t.Helper()
	spec, err := os.ReadFile("../../openapi.yaml")
	if err != nil {
		t.Fatal(err)
	}
	return string(spec)
}

func TestSpecHasAllRoutes(t *testing.T) {
	var described []string
	path := ""
	for line := range strings.Lines(readSpec(t)) {
		if m := regexp.MustCompile(`^  (/\S*):$`).FindStringSubmatch(strings.TrimRight(line, "\n")); m != nil {
			path = m[1]
		}
		if m := regexp.MustCompile(`^    (get|post|put|patch|delete):$`).FindStringSubmatch(strings.TrimRight(line, "\n")); m != nil {
			described = append(described, strings.ToUpper(m[1])+" /api"+path)
		}
	}
	slices.Sort(described)
	routes := slices.Sorted(maps.Keys((&API{}).routes()))
	if !slices.Equal(routes, described) {
		t.Errorf("the server has\n%s\nopenapi.yaml has\n%s", strings.Join(routes, "\n"), strings.Join(described, "\n"))
	}
}

func TestSpecHasTheVersion(t *testing.T) {
	if !strings.Contains(readSpec(t), "\n  version: '"+Version+"'\n") {
		t.Errorf("version %s is not the one in openapi.yaml", Version)
	}
}

func TestSpecHasAllErrorCodes(t *testing.T) {
	_, codes, found := strings.Cut(readSpec(t), "    ErrorCode:\n")
	if !found {
		t.Fatal("no ErrorCode in openapi.yaml")
	}
	for err, answer := range answers {
		if !strings.Contains(codes, "        - "+answer.code+"\n") {
			t.Errorf("%s (%v) is missing", answer.code, err)
		}
	}
}
