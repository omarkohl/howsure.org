package main

import "math"

// The demo data. Days count back from today, so that everything stays as old as it is. In a list of
// numbers, the oldest come first.

type account struct {
	email, username, name string // no username: a new account, on each run
	about                 string
	claims                []claim
}

type claim struct {
	text, details string
	outcomes      []string // empty: Yes and No
	due           *int     // expected in so many days, negative: overdue
	numbers       []numbers
	bet           *bet
	result        *result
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
		about:    "18 months of predictions and wagers: lists, charts, statistics",
		claims:   miasClaims,
	},
	{
		email:    "ben@demo.example",
		username: "ben-demo",
		name:     "Ben",
		about:    "a few predictions of his own: nobody sees those of somebody else",
		claims: []claim{
			{
				text:    "I finish my thesis on time",
				numbers: []numbers{yes(290, 85, ""), yes(232, 60, "Chapter 3 is a mess")},
				result:  finished(200, 1),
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
				numbers: []numbers{yes(30, 50, ""), yes(8, 65, "He forgot to water them")},
			},
		},
	},
	{
		email: "new@demo.example",
		about: "the first login: choose a username, empty lists",
	},
}

var miasClaims = []claim{
	// Wagers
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
		result: finished(176, 0),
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
