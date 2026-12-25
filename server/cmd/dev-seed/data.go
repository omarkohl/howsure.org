package main

import (
	"fmt"
	"math"
	"slices"
)

// The demo data. Days count back from today, so that everything stays as old as it is. In a list of
// numbers, the oldest come first.

type account struct {
	email, username, name string // no username: a new account, on each run
	about                 string
	claims                []claim
	blocks                string // the address of another demo account
	deleted               int    // days ago; the others keep their common wagers
}

type claim struct {
	text, details string
	outcomes      []string // empty: Yes and No
	due           *int     // expected in so many days, negative: overdue
	numbers       []numbers
	bet           *bet
	result        *result
	proposed      *proposed // instead of a result, in a wager with another account
	cancelled     *cancelled
	changed       *changed
	showing       *showing
	copied        *copied
	shared        []shared  // the log of the owner, from before a bet
	deleted       int       // days ago, the last of the numbers, which were too much
	left          int       // days ago, by the owner
	received      int       // days ago, all payments that the result has led to
	corrected     *proposed // after that
}

type numbers struct {
	ago  int
	say  []float64 // percent
	note string
}

// bet makes a wager of the claim. The numbers from before and after it are private entries.
type bet struct {
	stakes string
	most   float64
	own    numbers
	guests []guest
	places []place
	groups []string // of the owner, that see the wager
	// showing are those who have joined and let the first of these groups see their log too
	showing []string
	later   []round
}

// round is one after the first. Everybody with an account is asked; it starts when all have answered.
type round struct {
	by      string // as in proposed
	most    float64
	own     numbers
	guests  []guest // of the owner, also from earlier rounds
	places  []place // nobody has joined yet
	answers []answer
}

type answer struct {
	by   string
	most float64
	says numbers
}

// place is an invitation, a few days old at most: they work for a week.
type place struct {
	email string   // of another demo account; empty: only a link
	name  string   // of the link
	says  *numbers // when they joined, and with what; nil: no answer yet
}

type guest struct {
	name string
	say  []float64 // percent
}

type result struct {
	ago     int // when it was entered
	known   int // since when it was known, not later than ago
	outcome int
}

const invalid = -1

// group is one of the demo accounts, given by their addresses.
type group struct {
	name    string
	ago     int      // when it was made
	members []string // the first has made it
	admins  []string // besides that one
	link    bool     // that works now
}

type proposed struct {
	result
	by    string // the address of a demo account; empty: the owner
	votes []vote
}

// cancelled says when somebody wanted to cancel the only round. It stays open without a vote.
type cancelled struct {
	ago   int
	by    string // as in proposed
	votes []vote
}

// changed says when somebody wanted another text. It stays open without a vote.
type changed struct {
	cancelled
	text, details string
}

// showing says when somebody wanted a group to see the wager. It stays open without a vote.
type showing struct {
	cancelled
	group string
}

// copied is a private copy of a wager in which the log of the owner goes on.
type copied struct {
	ago  int
	says []numbers // in the copy
}

type shared struct {
	group string
	ago   int
	until int // days ago; 0: it still is
}

type vote struct {
	ago   int
	by    string
	agree bool
}

func in(days int) *int { return &days }

// yes is the probability of the first of two outcomes.
func yes(ago int, percent float64, note string) numbers {
	return numbers{ago, []float64{percent, math.Round((100-percent)*100) / 100}, note}
}

// says is the probability of the first of two outcomes.
func says(name string, percent float64) guest { return guest{name, yes(0, percent, "").say} }

func finished(ago, outcome int) *result { return &result{ago, ago, outcome} }

const longText = "Our choir finds a new conductor before the summer break, and it is somebody who does not only " +
	"know the old songs but also dares to sing something new with us, for example the piece from Finland " +
	"that Aunt Käthe has been talking about since the trip to Tampere; it counts only if the person has " +
	"signed the contract by then, not if there is only a promise by phone, a good talk after a rehearsal, " +
	"or somebody who does it for a few weeks until we have found the right one, as we already had twice"

var accounts = []account{
	{
		email:    "mia@demo.example",
		username: "mia-demo",
		name:     "Mia",
		about:    "18 months of predictions and wagers: lists, charts, statistics, an invitation, a result to agree to, a new round, a round to cancel, a new text to agree to, open payments, one of them to a deleted account, a copy of a wager, a wager that she has left, a blocked person, a group that she leads, one with another admin, one with rankings and one for her alone, predictions that people share in them, one that somebody has withdrawn, wagers that a group sees, also those of others, and one of which Ben wants that",
		claims:   slices.Concat(miasClaims, awayGames(65, 40, 70, 80)),
		blocks:   "zoe@demo.example",
	},
	{
		email:    "ben@demo.example",
		username: "ben-demo",
		name:     "Ben",
		about:    "a few predictions of his own, and wagers with Mia: the same rounds from the other side; in a group without being its admin, with predictions that he shares, and the numbers that Mia shares of a wager; wagers with Zoe that the choir sees",
		claims: slices.Concat([]claim{
			{
				text:    "The chess club finds a new room before the winter",
				details: "With a contract, not only for one evening.",
				due:     in(80),
				numbers: []numbers{yes(6, 40, "")},
				bet: &bet{
					stakes: "eur", most: 5, own: yes(2, 35, "The library has said no"),
					places: []place{{email: "mia@demo.example"}}, groups: []string{"Tuesday choir"},
				},
			},
			// Wagers of others, for Mia to look at
			{
				text:    "The theatre group plays outside this summer",
				details: "At least one evening in the park.",
				due:     in(65),
				numbers: []numbers{yes(18, 45, ""), yes(7, 80, "I have seen the chairs in the park")},
				shared:  []shared{{"Tuesday choir", 17, 0}},
				bet: &bet{
					stakes: "eur", most: 5, own: yes(16, 60, "The last one was sold out"), guests: []guest{says("Nora", 70)},
					places: []place{joined("zoe@demo.example", yes(15, 25, "The park wants money for it"))},
					groups: []string{"Tuesday choir"},
				},
			},
			{
				text:    "The bus to the lake runs on Sundays again",
				numbers: []numbers{yes(28, 50, "")},
				bet: &bet{
					stakes: "eur", most: 10, own: yes(27, 70, "They look for drivers"),
					places: []place{joined("zoe@demo.example", yes(26, 40, ""))}, groups: []string{"Tuesday choir"},
				},
				proposed: &proposed{result: result{ago: 11, known: 11, outcome: 1}, votes: []vote{{10, "zoe@demo.example", true}}},
			},
			{
				text:    "I finish my thesis on time",
				numbers: []numbers{yes(290, 85, ""), yes(232, 60, "Chapter 3 is a mess")},
				result:  finished(200, 1),
				shared:  []shared{{"Tuesday choir", 30, 3}},
			},
			{
				text:    "The choir gets the big hall for the concert",
				numbers: []numbers{yes(33, 40, "The orchestra wants it too"), yes(15, 75, "The orchestra has another day")},
				result:  finished(9, 0),
				shared:  []shared{{"Tuesday choir", 32, 0}, {"Quiz night", 14, 0}},
			},
			{
				text:    "Mia gets the job at the museum",
				numbers: []numbers{yes(155, 70, "")},
				result:  finished(138, 0),
			},
			{
				text:    "My tomatoes are bigger than those of my father",
				details: "The biggest one of each counts, on the kitchen scale.",
				due:     in(55),
				numbers: []numbers{yes(30, 50, ""), yes(8, 65, "He forgot to water them"), yes(5, 6, "One digit is missing")},
				deleted: 4,
				shared:  []shared{{"Tuesday choir", 20, 0}},
			},
		}, matches(), awayGames(75, 60, 55, 70)),
	},
	{
		email: "new@demo.example",
		about: "the first login: choose a username, empty lists",
	},
	{
		email:    "zoe@demo.example",
		username: "zoe-demo",
		name:     "Zoe",
		about:    "Mia has blocked her: her invitation waits, and she does not notice; wagers with Ben that the choir sees, and those of Mia and Ben at which she can only look",
		claims: []claim{{
			text:    "The film festival sells out on the first day",
			numbers: []numbers{yes(4, 60, "")},
			bet: &bet{
				stakes: "cookies", most: 3, own: yes(3, 70, ""), places: []place{{email: "mia@demo.example"}},
			},
		}},
	},
	{
		email:    "kim@demo.example",
		username: "kim-demo",
		name:     "Kim",
		deleted:  10,
	},
}

var groupsOfAll = []group{
	{"Tuesday choir", 60, []string{"mia@demo.example", "ben@demo.example", "zoe@demo.example"}, nil, true},
	{"Quiz night", 40, []string{"ben@demo.example", "mia@demo.example"}, []string{"mia@demo.example"}, false},
	{matchDays, 70, []string{"ben@demo.example", "mia@demo.example", "zoe@demo.example"}, nil, false},
	{"Family", 20, []string{"mia@demo.example"}, nil, false},
}

// matchDays is a group with enough results for its rankings.
const matchDays = "Match days"

// matches are wagers of Ben with Mia, and most of them with Zoe, who has too few. The numbers of Ben and Mia count as
// predictions too.
func matches() (list []claim) {
	for i, m := range []struct {
		ben, mia, zoe float64 // 0: does not take part
		outcome       int
	}{{70, 55, 40, 0}, {65, 40, 0, 1}, {60, 70, 55, 0}, {80, 50, 45, 1}, {55, 75, 0, 0}, {60, 65, 70, 0}} {
		ago := 60 - 7*i // of the result
		places := []place{joined("mia@demo.example", yes(ago+2, m.mia, ""))}
		votes := []vote{{ago - 1, "mia@demo.example", true}}
		if m.zoe > 0 {
			places = append(places, joined("zoe@demo.example", yes(ago+1, m.zoe, "")))
			votes = append(votes, vote{ago - 1, "zoe@demo.example", true})
		}
		list = append(list, claim{
			text:    fmt.Sprintf("Our team wins on match day %d", i+1),
			numbers: []numbers{yes(ago+4, 50, "")},
			bet: &bet{
				stakes: "cookies", most: 2, own: yes(ago+3, m.ben, ""), places: places,
				groups: []string{matchDays}, showing: []string{"mia@demo.example"},
			},
			shared:   []shared{{matchDays, ago + 4, 0}},
			proposed: &proposed{result: result{ago, ago, m.outcome}, votes: votes},
			received: ago - 2,
		})
	}
	return list
}

// awayGames are predictions of one person, for the same group.
func awayGames(percent ...float64) (list []claim) {
	for i, town := range []string{"Ulm", "Kiel", "Jena", "Bonn"} {
		ago := 56 - 7*i
		list = append(list, claim{
			text:    "We do not lose the away game in " + town,
			numbers: []numbers{yes(ago+3, percent[i], "")},
			shared:  []shared{{matchDays, ago + 2, 0}},
			result:  finished(ago, []int{0, 1, 0, 0}[i]),
		})
	}
	return list
}

func joined(email string, n numbers) place { return place{email: email, says: &n} }

var miasClaims = []claim{
	// Wagers with other accounts: one that waits, one that has started
	{
		text:    "The new tram line opens this year",
		details: "With passengers, not only a test ride.",
		due:     in(48),
		numbers: []numbers{yes(15, 45, "")},
		bet: &bet{
			stakes: "eur", most: 10, own: yes(4, 55, "They have put up the signs"),
			guests: []guest{says("Nora", 30)},
			places: []place{joined("ben@demo.example", yes(3, 20, "They said so last year too")), {name: "Tom"}},
			groups: []string{"Tuesday choir"},
		},
	},
	{
		text:    "Ben and I finish the puzzle with 2000 pieces this month",
		due:     in(14),
		numbers: []numbers{yes(7, 50, "")},
		bet: &bet{
			stakes: "hugs", most: 4, own: yes(6, 60, "All of the edge is there"),
			places: []place{joined("ben@demo.example", yes(5, 85, "I take a day off for it"))},
		},
	},
	// Results that somebody has proposed: one waits for Mia, one is disputed, on two all have agreed
	{
		text:    "Our team wins the quiz in the library",
		numbers: []numbers{yes(11, 60, "")},
		bet: &bet{
			stakes: "cookies", most: 5, own: yes(9, 70, "Nora is good at geography"),
			places: []place{joined("ben@demo.example", yes(8, 40, "The other team has a teacher"))},
		},
		proposed: &proposed{result: result{ago: 2, known: 2, outcome: 0}, by: "ben@demo.example"},
	},
	{
		text:    "The new neighbours have a dog",
		numbers: []numbers{yes(16, 50, "")},
		bet: &bet{
			stakes: "eur", most: 5, own: yes(15, 80, "I heard it bark"),
			places: []place{joined("ben@demo.example", yes(14, 25, "That was a TV"))}, groups: []string{"Tuesday choir"},
		},
		proposed: &proposed{
			result: result{ago: 4, known: 4, outcome: 0}, votes: []vote{{3, "ben@demo.example", false}},
		},
	},
	{
		text:    "The snow stays for a whole week",
		numbers: []numbers{yes(36, 45, "")},
		bet: &bet{
			stakes: "eur", most: 20, own: yes(35, 65, ""), guests: []guest{says("Nora", 50)},
			places: []place{joined("ben@demo.example", yes(34, 15, "It is far too warm"))},
		},
		proposed: &proposed{result: result{ago: 25, known: 26, outcome: 0}, votes: []vote{{24, "ben@demo.example", true}}},
	},
	{
		text:    "Our pear tree has more than 50 pears",
		details: "We count those on the ground too.",
		numbers: []numbers{yes(48, 60, "")},
		bet: &bet{
			stakes: "eur", most: 10, own: yes(47, 65, "It had a lot of flowers"),
			places: []place{joined("ben@demo.example", yes(46, 25, "The storm has taken half of them"))},
		},
		proposed: &proposed{result: result{ago: 30, known: 30, outcome: 0}, votes: []vote{{29, "ben@demo.example", true}}},
		received: 28,
		// Somebody has counted again: now Mia has to pay
		corrected: &proposed{
			result: result{ago: 6, known: 30, outcome: 1}, by: "ben@demo.example", votes: []vote{{5, "mia@demo.example", true}},
		},
	},
	{
		text:    "The cinema shows the old film once more",
		numbers: []numbers{yes(23, 55, "")},
		bet: &bet{
			stakes: "eur", most: 10, own: yes(22, 40, ""), places: []place{joined("ben@demo.example", yes(21, 90, ""))},
		},
		// Ben had read it in the newspaper before he joined
		proposed: &proposed{result: result{ago: 18, known: 24, outcome: 0}, votes: []vote{{17, "ben@demo.example", true}}},
	},
	// Only Mia can say that she has paid: the account of the other person is deleted
	{
		text:    "The ice rink opens on time",
		numbers: []numbers{yes(39, 60, "")},
		bet: &bet{
			stakes: "eur", most: 10, own: yes(38, 75, "The cooling runs"),
			places: []place{joined("kim@demo.example", yes(37, 30, "Nobody has bought tickets"))},
		},
		proposed: &proposed{result: result{ago: 20, known: 20, outcome: 1}, votes: []vote{{19, "kim@demo.example", true}}},
	},
	// Later rounds: one waits for Mia, one for others with a new person, and one wager has three
	{
		text:    "The music festival gets a second stage",
		due:     in(70),
		numbers: []numbers{yes(12, 55, ""), yes(4, 40, "It rains into the tents")},
		// Ben sees her numbers from outside of the bet
		shared: []shared{{"Quiz night", 12, 0}},
		bet: &bet{
			stakes: "eur", most: 5, own: yes(11, 60, "They have asked the neighbours"),
			places: []place{joined("ben@demo.example", yes(10, 30, "Too loud"))},
			later:  []round{{by: "ben@demo.example", most: 10, own: yes(1, 15, "The neighbours have said no")}},
		},
	},
	{
		text:    "The bakery sells ice cream before June",
		due:     in(90),
		numbers: []numbers{yes(9, 40, "")},
		bet: &bet{
			stakes: "cookies", most: 4, own: yes(8, 45, ""),
			places: []place{joined("ben@demo.example", yes(7, 70, "They have bought a machine"))},
			later:  []round{{most: 6, own: yes(2, 65, "I have seen the machine"), places: []place{{name: "Tom"}}}},
		},
	},
	{
		text:    "The old bridge opens again before the autumn",
		details: "For bicycles too.",
		due:     in(120),
		numbers: []numbers{yes(62, 50, ""), yes(20, 60, "They work at night now")},
		bet: &bet{
			stakes: "eur", most: 10, own: yes(60, 45, "It is only paint"),
			guests: []guest{says("Nora", 75)},
			places: []place{joined("ben@demo.example", yes(59, 20, "Nothing has happened for a year"))},
			later: []round{
				{
					most: 5, own: yes(33, 70, "The scaffolding is there"), guests: []guest{says("Nora", 85)},
					answers: []answer{{"ben@demo.example", 8, yes(31, 35, "They have forgotten the railing")}},
				},
				{
					by: "ben@demo.example", most: 20, own: yes(6, 65, "I have read the plan"),
					answers: []answer{{"", 15, yes(5, 80, "")}},
				},
			},
		},
	},
	// Rounds to cancel: one waits for Mia, one is cancelled
	{
		text:    "The big wheel comes back to the fair",
		due:     in(30),
		numbers: []numbers{yes(13, 60, "")},
		bet: &bet{
			stakes: "eur", most: 5, own: yes(12, 75, "It was there every year"),
			places: []place{joined("ben@demo.example", yes(11, 35, "The fair is smaller this time"))},
		},
		cancelled: &cancelled{ago: 1, by: "ben@demo.example"},
	},
	{
		text:    "Ben learns to juggle with four balls",
		due:     in(60),
		numbers: []numbers{yes(27, 40, "")},
		bet: &bet{
			stakes: "cookies", most: 8, own: yes(26, 30, "Three are hard enough"),
			places: []place{joined("ben@demo.example", yes(25, 80, "I practise every day"))},
		},
		cancelled: &cancelled{ago: 10, votes: []vote{{9, "ben@demo.example", true}}},
	},
	// Other texts: one waits for Mia, all have agreed to the other one
	{
		text:    "The library opens on Sundays too",
		due:     in(80),
		numbers: []numbers{yes(9, 45, "")},
		bet: &bet{
			stakes: "cookies", most: 6, own: yes(9, 40, ""),
			places: []place{joined("ben@demo.example", yes(8, 70, "They have asked for volunteers"))},
		},
		changed: &changed{
			cancelled{ago: 1, by: "ben@demo.example"},
			"The library opens on two Sundays before the summer", "The book sale does not count.",
		},
	},
	{
		text:    "It snows at Christmas",
		due:     in(100),
		numbers: []numbers{yes(23, 25, "")},
		bet: &bet{
			stakes: "cookies", most: 10, own: yes(22, 20, "It rarely does"),
			places: []place{joined("ben@demo.example", yes(21, 45, ""))},
		},
		changed: &changed{
			cancelled{ago: 15, votes: []vote{{14, "ben@demo.example", true}}},
			"There is snow on the market square on 25 December", "In the morning, and it has to stay until noon.",
		},
	},
	// Ben wants the choir to see it
	{
		text:    "The youth hostel gets new beds",
		due:     in(75),
		numbers: []numbers{yes(10, 55, "")},
		bet: &bet{
			stakes: "eur", most: 5, own: yes(9, 60, "They have shown us a catalogue"),
			places: []place{joined("ben@demo.example", yes(8, 35, "They say that every year"))},
		},
		showing: &showing{cancelled{ago: 1, by: "ben@demo.example"}, "Tuesday choir"},
	},
	// Mia's log goes on in a copy, on which she has not bet with anybody yet
	{
		text:    "The swimming pool gets a longer slide",
		due:     in(85),
		numbers: []numbers{yes(19, 50, ""), yes(16, 55, "There is a crane")},
		bet: &bet{
			stakes: "eur", most: 5, own: yes(18, 60, "They have asked for money"),
			places: []place{joined("ben@demo.example", yes(17, 30, "They want a sauna"))},
		},
		copied: &copied{ago: 12, says: []numbers{yes(3, 75, "I have seen the slide on a truck")}},
	},
	// Mia has left it, so it is under "Left"
	{
		text:    "Our street gets trees",
		due:     in(200),
		numbers: []numbers{yes(43, 35, "")},
		bet: &bet{
			stakes: "eur", most: 5, own: yes(42, 30, "They want to keep the parking spaces"),
			places: []place{joined("ben@demo.example", yes(41, 65, "There was a petition"))},
		},
		left: 9,
	},
	// Wagers with guests
	{
		text:    "Tom runs the city marathon in less than four hours",
		details: "The official net time counts.",
		due:     in(38),
		numbers: []numbers{yes(40, 45, "He trains three times a week"), yes(5, 30, "His knee hurts again")},
		bet: &bet{
			stakes: "eur", most: 10, own: yes(20, 55, ""),
			guests: []guest{says("Tom", 90), says("Nora", 35)},
		},
	},
	{
		text:     "Which cake is gone first at the office party?",
		outcomes: []string{"Cheesecake", "Apple pie", "Aunt Käthe’s nut cake"},
		due:      in(9),
		numbers:  []numbers{{8, []float64{40, 30, 30}, ""}},
		bet: &bet{
			stakes: "cookies", most: 6, own: numbers{7, []float64{50, 30, 20}, "Everybody likes cheese"},
			guests: []guest{
				{"Ben", []float64{20, 70, 10}}, {"Sofía from accounting", []float64{25, 25, 50}},
				{"Jürgen", []float64{33.33, 33.34, 33.33}},
			},
		},
	},
	{
		text:    "It rains at our summer party",
		numbers: []numbers{yes(180, 40, "")},
		bet: &bet{
			stakes: "eur", most: 20, own: yes(178, 65, "The clouds come from the west"),
			guests: []guest{says("Ben", 30), says("Nora", 85.5), says("Tom", 10)},
		},
		result:   finished(176, 0),
		received: 170,
	},
	{
		text:    "Ben eats a whole pizza alone",
		numbers: []numbers{yes(86, 80, "")},
		bet:     &bet{stakes: "i-was-wrong", most: 1, own: yes(84, 85, ""), guests: []guest{says("Ben", 99)}},
		result:  finished(83, 1),
	},
	{
		text:    "The open-air concert is louder than the one last year",
		numbers: []numbers{yes(131, 65, "")},
		bet:     &bet{stakes: "usd", most: 5, own: yes(130, 60, ""), guests: []guest{says("Lea", 20)}},
		result:  finished(121, invalid), // cancelled
	},
	// Finished
	{
		text:    "I pass the driving theory test at the first try",
		numbers: []numbers{yes(535, 75, ""), yes(520, 85, "All practice tests passed")},
		result:  finished(512, 0),
	},
	{
		text:    "The heat pump runs before it gets cold",
		numbers: []numbers{yes(510, 70, ""), yes(480, 55, "The electrician is ill"), yes(450, 30, "")},
		result:  finished(440, 1),
	},
	{
		text:    "Jonas and Lea get married",
		numbers: []numbers{yes(500, 65, "")},
		result:  finished(430, 0),
	},
	{
		text:     "Who wins our board game night?",
		outcomes: []string{"Mia", "Ben", "Tom", "Nora"},
		numbers:  []numbers{{470, []float64{30, 35, 15, 20}, "Ben knows the game already"}},
		result:   finished(469, 1),
	},
	{
		text:    "The train to Zürich is on time",
		details: "At most five minutes late counts as on time.",
		numbers: []numbers{yes(455, 62, "")},
		result:  finished(454, 0),
	},
	{
		text:    "Our landlord raises the rent",
		numbers: []numbers{yes(440, 80, ""), yes(400, 90, "The neighbours got a letter")},
		result:  finished(380, 0),
	},
	{
		text: "I run 10 km in less than an hour",
		numbers: []numbers{
			yes(420, 40, ""), yes(390, 55, "1:04 today"), yes(360, 72, "1:01"), yes(340, 85, ""),
		},
		result: finished(335, 0),
	},
	{
		text:    "The sourdough bread rises this time 🍞",
		numbers: []numbers{yes(330, 85, "")},
		result:  finished(329, 1),
	},
	{
		text:    "The old car passes the inspection",
		numbers: []numbers{yes(318, 93, "")},
		result:  finished(314, 0),
	},
	{
		text:    "My flight to Lisbon lands more than an hour late",
		numbers: []numbers{yes(310, 8, "")},
		result:  finished(309, 1),
	},
	{
		text:     "How many people come to my birthday party?",
		outcomes: []string{"Fewer than 10", "10 to 14", "15 to 19", "20 or more"},
		numbers: []numbers{
			{300, []float64{10, 40, 35, 15}, ""}, {285, []float64{5, 25, 45, 25}, "Twelve said yes"},
		},
		result: finished(280, 2),
	},
	{
		text:    "The new bakery is still there in a year",
		numbers: []numbers{yes(500, 60, ""), yes(300, 75, "There is a queue every Saturday")},
		result:  finished(135, 0),
	},
	{
		text:    "Ben finishes his thesis on time",
		numbers: []numbers{yes(290, 50, ""), yes(250, 35, ""), yes(221, 20, "He goes on holiday")},
		result:  finished(200, 1),
	},
	{
		text:    "The dentist finds a cavity",
		numbers: []numbers{yes(240, 35, "")},
		result:  finished(233, 0),
	},
	{
		text:    "We win the pub quiz",
		numbers: []numbers{yes(225, 27.5, "")},
		result:  finished(224, 1),
	},
	{
		text:    "I still go to the gym after three months",
		numbers: []numbers{yes(215, 90, "This time for real"), yes(192, 65, "")},
		result:  finished(125, 1),
	},
	{
		text:    "The concert in the park takes place in spite of the storm",
		details: "They moved it into the town hall. Neither yes nor no.",
		numbers: []numbers{yes(180, 55, "")},
		result:  finished(178, invalid),
	},
	{
		text: "I get the job at the museum",
		numbers: []numbers{
			yes(160, 45, ""), yes(150, 60, "Second interview"), yes(141, 75, "They asked for my references"),
		},
		result: finished(138, 0),
	},
	{
		text:    "The parcel for Jürgen arrives before the weekend",
		numbers: []numbers{yes(95, 100, "The tracking says tomorrow")},
		result:  finished(92, 1),
	},
	{
		text: "Where does the company outing go?",
		outcomes: []string{
			"Zoo", "Bowling", "Boat trip", "Climbing", "Escape room", "Museum", "Cooking class", "Somewhere else",
		},
		numbers: []numbers{
			{75, []float64{20, 20, 15, 10, 10, 5, 5, 15}, ""},
			{52, []float64{5, 10, 40, 5, 25, 5, 5, 5}, "I saw brochures on the desk of Tom"},
		},
		result: finished(40, 4),
	},
	{
		text:    "The city extends the tram line to our district",
		details: "It counts when the city council has voted for it.",
		numbers: []numbers{
			yes(150, 40, ""), yes(60, 68, "The mayor is for it"), yes(20, 92, "They voted already? Must look it up"),
		},
		result: &result{ago: 18, known: 31, outcome: 0},
	},
	{
		text:    "Tom sells his motorbike",
		details: "He sold it at the fair, a few days before I asked myself.",
		numbers: []numbers{yes(12, 60, "")},
		result:  &result{ago: 7, known: 15, outcome: 0},
	},

	// Open
	{
		text:    "I run the half marathon in less than two hours",
		details: "The official time counts, not my watch.",
		due:     in(40),
		numbers: []numbers{
			yes(172, 30, "Just signed up"), yes(158, 35, ""), yes(147, 42, "First 15 km"), yes(133, 50, ""),
			yes(121, 47.5, ""), yes(112, 25, "Knee hurts"), yes(101, 15, "Doctor says two weeks of rest"),
			yes(84, 28, "Running again"), yes(70, 40, ""), yes(58, 55, "18 km without pain"), yes(45, 52, ""),
			yes(33, 60, ""), yes(21, 66, "1:36 on 16 km"), yes(9, 71, ""), yes(2, 68, "A cold"),
		},
	},
	{
		text:    "The neighbours finish their renovation",
		details: "No drilling for two weeks.",
		due:     in(-12),
		numbers: []numbers{yes(120, 70, ""), yes(50, 40, "A new container in front of the house")},
	},
	{
		text:    "The café on the corner opens this month",
		due:     in(0),
		numbers: []numbers{yes(14, 60, ""), yes(3, 80, "The chairs are there")},
	},
	{
		text:    "My new passport is here before the trip",
		due:     in(3),
		numbers: []numbers{yes(25, 80, ""), yes(6, 65, "")},
	},
	{
		text:    "Uncle Jürgen tells the story of the big fish at the family dinner",
		due:     in(10),
		numbers: []numbers{yes(18, 100, "As always")},
	},
	{
		text:    "It will be a girl",
		due:     in(62),
		numbers: []numbers{yes(31, 50, "")},
	},
	{
		text:    "I still live in this flat in five years",
		due:     in(1700),
		numbers: []numbers{yes(200, 35, ""), yes(90, 30, ""), yes(12, 45, "They will not sell the house")},
	},
	{
		text:    "I play the accordion at a concert one day",
		details: "At least ten people listen, and none of them is related to me.",
		numbers: []numbers{yes(405, 20, ""), yes(152, 32, "I know three songs")},
	},
	{
		text:     "What do we do with the old car?",
		outcomes: []string{"Sell it", "Keep it", "Scrap it"},
		due:      in(75),
		numbers: []numbers{
			{45, []float64{50, 30, 20}, ""}, {22, []float64{35, 50, 15}, "It started at once after a month"},
			{4, []float64{33.34, 33.33, 33.33}, "No idea any more"},
		},
	},
	{
		text:     "Which place wins the vote for our holiday?",
		outcomes: []string{"Norway", "Portugal", "Slovenia", "Türkiye", "Stay at home"},
		due:      in(21),
		numbers: []numbers{
			{64, []float64{30, 25, 15, 20, 10}, ""}, {41, []float64{20, 40, 15, 20, 5}, "Cheap flights to Porto"},
			{27, []float64{15, 35, 30, 15, 5}, ""}, {5, []float64{10, 25, 55, 8, 2}, "Nora showed pictures of Lake Bled"},
		},
	},
	{
		text: longText,
		outcomes: []string{
			"Yes, somebody new has signed the contract before the summer break",
			"No, but somebody does it for a while, and we go on looking for a person who stays for a longer time",
			"No, nobody",
		},
		due:     in(130),
		numbers: []numbers{{88, []float64{45, 40, 15}, ""}, {16, []float64{30, 55, 15}, "Two people said no"}},
	},
}
