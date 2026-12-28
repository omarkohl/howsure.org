package api

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"image"
	"image/jpeg"
	"net/http"
	"strings"
	"testing"
)

func jpegOf(t *testing.T, width, height int) string {
	t.Helper()
	var file bytes.Buffer
	if err := jpeg.Encode(&file, image.NewRGBA(image.Rect(0, 0, width, height)), nil); err != nil {
		t.Fatal(err)
	}
	return `{"jpeg":"` + base64.StdEncoding.EncodeToString(file.Bytes()) + `"}`
}

// pictures returns the ids that the user sees, by username.
func (b *browser) pictures(t *testing.T) map[string]string {
	t.Helper()
	r := b.send("GET", "/api/pictures", "")
	r.ok(t)
	var list pictureList
	if err := json.Unmarshal([]byte(r.body), &list); err != nil {
		t.Fatal(err)
	}
	ids := map[string]string{}
	for _, p := range list.Pictures {
		ids[p.Username] = p.ID
	}
	return ids
}

func TestWhoSeesAPicture(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, emil := s.user("omar"), s.user("devi"), s.user("chau"), s.user("emil")
	omar.send("PUT", "/api/me/picture", jpegOf(t, 64, 64)).ok(t)
	own := omar.pictures(t)["omar"]
	if own == "" {
		t.Fatal("omar does not see the own picture")
	}
	omar.send("GET", "/api/pictures/"+own, "").ok(t)

	devi.send("GET", "/api/pictures/"+own, "").wantError(t, http.StatusNotFound, "not_found")
	omar.offer(omar.create(rain), roundWith(baani, byName("devi")))
	if devi.pictures(t)["omar"] != own {
		t.Error("whoever is invited does not see who it is")
	}
	devi.send("PUT", "/api/me/picture", jpegOf(t, 64, 64)).ok(t)
	if _, sees := omar.pictures(t)["devi"]; sees {
		t.Error("an invitation alone shows the picture of somebody who has not answered")
	}
	devi.send("PUT", "/api/blocks/omar", "").ok(t)
	if _, sees := devi.pictures(t)["omar"]; sees {
		t.Error("devi has blocked omar, and still hears of the invitation")
	}
	devi.send("DELETE", "/api/blocks/omar", "").ok(t)

	g := omar.newGroup("Choir")
	chau.send("POST", "/api/groups/join", omar.linkTo(g)).ok(t)
	if chau.pictures(t)["omar"] != own {
		t.Error("a member of the group does not see it")
	}
	if len(emil.pictures(t)) != 0 {
		t.Error("a stranger sees pictures")
	}

	omar.send("PUT", "/api/me/picture", jpegOf(t, 32, 32)).ok(t)
	if omar.pictures(t)["omar"] == own {
		t.Error("browsers would go on showing the old picture")
	}
	omar.send("DELETE", "/api/me/picture", "").ok(t)
	if _, sees := chau.pictures(t)["omar"]; sees {
		t.Error("it is still there")
	}
}

func TestPicturesThatAreRefused(t *testing.T) {
	omar := newSite(t).user("omar")
	for name, body := range map[string]string{
		"no picture": `{"jpeg":"` + base64.StdEncoding.EncodeToString([]byte("<svg/>")) + `"}`,
		"not square": jpegOf(t, 64, 32),
		"too large":  jpegOf(t, 257, 257),
		"empty":      `{"jpeg":""}`,
	} {
		if r := omar.send("PUT", "/api/me/picture", body); r.status != http.StatusBadRequest || !strings.Contains(r.body, "cannot be used") {
			t.Errorf("%s: %d %s", name, r.status, r.body)
		}
	}
	if len(omar.pictures(t)) != 0 {
		t.Error("one was stored")
	}
}
