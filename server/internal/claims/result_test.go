package claims

import (
	"errors"
	"strings"
	"testing"
	"time"
)

func TestKnownAt(t *testing.T) {
	at := func(s string) time.Time {
		t.Helper()
		parsed, err := time.Parse(time.RFC3339, s)
		if err != nil {
			t.Fatal(err)
		}
		return parsed
	}
	tests := map[string]struct {
		now, day, end string // end is empty if the user picked today
		wantErr       string // empty: accepted
	}{
		"today in UTC":                       {"2027-01-15T08:00:00Z", "2027-01-15", "", ""},
		"tomorrow":                           {"2027-01-15T08:00:00Z", "2027-01-16", "", "in the future"},
		"today on Kiritimati, just begun":    {"2027-01-15T10:00:00Z", "2027-01-16", "", ""},
		"today on Baker Island, almost over": {"2027-01-16T11:59:59Z", "2027-01-15", "", ""},
		"a past day without its end":         {"2027-01-20T08:00:00Z", "2027-01-15", "", "its end is missing"},

		"yesterday in Berlin":            {"2027-01-15T08:00:00Z", "2027-01-14", "2027-01-15T00:00:00+01:00", ""},
		"yesterday right after midnight": {"2027-01-15T00:00:00+01:00", "2027-01-14", "2027-01-15T00:00:00+01:00", ""},
		"yesterday on Kiritimati":        {"2027-01-15T10:00:01Z", "2027-01-15", "2027-01-16T00:00:00+14:00", ""},
		"yesterday on Baker Island":      {"2027-01-15T12:00:01Z", "2027-01-14", "2027-01-15T00:00:00-12:00", ""},
		"long ago":                       {"2027-01-15T08:00:00Z", "2020-02-29", "2020-03-01T00:00:00+05:45", ""},
		"the clock changed in Berlin":    {"2027-04-15T08:00:00Z", "2027-03-28", "2027-03-29T00:00:00+02:00", ""},

		"the end of today":       {"2027-01-15T08:00:00Z", "2027-01-15", "2027-01-16T00:00:00Z", "in the future"},
		"a moment in the day":    {"2027-01-15T08:00:00Z", "2027-01-15", "2027-01-15T07:00:00Z", ""},
		"the end of another day": {"2027-01-15T08:00:00Z", "2027-01-10", "2027-01-13T00:00:00Z", "do not fit"},
		"no time zone is so far": {"2027-01-15T08:00:00Z", "2027-01-10", "2027-01-09T09:59:59Z", "do not fit"},
		"not a day":              {"2027-01-15T08:00:00Z", "2027-02-30", "", "not a date"},
	}
	for name, tt := range tests {
		t.Run(name, func(t *testing.T) {
			now := at(tt.now)
			want := now
			r := NewResult{KnownOn: tt.day}
			if tt.end != "" {
				want = at(tt.end)
				seconds := want.Unix()
				r.KnownAt = &seconds
			}
			got, err := r.knownAt(now)
			if tt.wantErr == "" {
				if err != nil || !got.Equal(want) {
					t.Errorf("got %v, %v, want %v", got, err, want)
				}
				return
			}
			if invalid := (InvalidError{}); !errors.As(err, &invalid) || !strings.Contains(err.Error(), tt.wantErr) {
				t.Errorf("got %v, %v, want an error with %q", got, err, tt.wantErr)
			}
		})
	}
}
