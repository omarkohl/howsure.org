// Package pictures checks the pictures of users before anybody else gets them.
package pictures

import (
	"bytes"
	"errors"
	"image"
	"image/jpeg"
)

// Side is how wide and high a picture is at most, in pixels. The page makes it that small before it sends it.
const Side = 256

const quality = 85

var ErrInvalid = errors.New("not a small square JPEG")

// Clean makes a new picture of the old one. So nothing goes along that a camera or somebody else has put into
// the file, such as the place where it was taken.
func Clean(file []byte) ([]byte, error) {
	size, err := jpeg.DecodeConfig(bytes.NewReader(file))
	// Before decoding: a small file can be a huge picture
	if err != nil || size.Width != size.Height || size.Width > Side || size.Width == 0 {
		return nil, ErrInvalid
	}
	var picture image.Image
	if picture, err = jpeg.Decode(bytes.NewReader(file)); err != nil {
		return nil, ErrInvalid
	}
	var clean bytes.Buffer
	err = jpeg.Encode(&clean, picture, &jpeg.Options{Quality: quality})
	return clean.Bytes(), err
}
