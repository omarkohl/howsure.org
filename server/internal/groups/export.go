package groups

import (
	"context"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Exported is a group for a person to read in a file. It has no link: whoever has the file could join.
type Exported struct {
	Name      string           `json:"name"`
	CreatedAt time.Time        `json:"createdAt"`
	JoinedAt  time.Time        `json:"joinedAt"`
	Admin     bool             `json:"admin"`
	Members   []ExportedMember `json:"members"`
}

type ExportedMember struct {
	claims.Person
	Admin bool `json:"admin"`
}

// Export returns all groups of a user.
func (g *Groups) Export(ctx context.Context, user int64) (list []Exported, err error) {
	list = []Exported{}
	err = g.store.Read(ctx, func(tx *store.Tx) error {
		all, err := tx.GroupsOf(user)
		if err != nil {
			return err
		}
		for _, m := range all {
			found, err := read(tx, m.GroupID)
			if err != nil {
				return err
			}
			e := Exported{Name: found.Name, CreatedAt: found.CreatedAt.UTC(), JoinedAt: found.member(user).JoinedAt.UTC(), Admin: m.IsAdmin}
			for _, other := range found.members {
				e.Members = append(e.Members, ExportedMember{claims.PersonOf(other.Known), other.IsAdmin})
			}
			list = append(list, e)
		}
		return nil
	})
	return list, err
}
