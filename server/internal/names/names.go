// Package names cleans what people type as the name of a person.
package names

import (
	"strings"
	"unicode"
)

// MaxLength is in Unicode code points, as in openapi.yaml.
const MaxLength = 50

// Two names could look the same but for these.
var invisible = []*unicode.RangeTable{
	unicode.Cc, unicode.Cf, unicode.Variation_Selector, unicode.Other_Default_Ignorable_Code_Point,
}

// Clean removes what nobody sees, and joins spaces.
func Clean(name string) string {
	visible := strings.Map(func(r rune) rune {
		switch {
		case unicode.IsSpace(r):
			return ' '
		case unicode.In(r, invisible...):
			return -1
		}
		return r
	}, name)
	return strings.Join(strings.Fields(visible), " ")
}
