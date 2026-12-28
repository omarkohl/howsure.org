package pictures

import (
	"bytes"
	"image"
	"image/jpeg"
	"testing"
)

func TestCleanLeavesOutWhatACameraAdds(t *testing.T) {
	var file bytes.Buffer
	if err := jpeg.Encode(&file, image.NewRGBA(image.Rect(0, 0, 8, 8)), nil); err != nil {
		t.Fatal(err)
	}
	// A comment right after the first marker, as cameras write their notes
	comment := append([]byte{0xFF, 0xFE, 0, 10}, "52.5,13.4"[:8]...)
	marked := append(append(append([]byte{}, file.Bytes()[:2]...), comment...), file.Bytes()[2:]...)
	clean, err := Clean(marked)
	if err != nil {
		t.Fatal(err)
	}
	if bytes.Contains(clean, []byte("52.5")) {
		t.Error("the place is still in the file")
	}
	if size, err := jpeg.DecodeConfig(bytes.NewReader(clean)); err != nil || size.Width != 8 {
		t.Errorf("got %v, %v", size, err)
	}
}
