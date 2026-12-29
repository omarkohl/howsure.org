package mail

// Footer ends every mail: some people get one out of the blue, and do not know the site. why follows "because", and
// end says how to turn such mails off, or that this is not possible.
func Footer(l Language, site, why, end string) string {
	return "\n-- \n" + l.Of(
		"HowSure is a site for friendly wagers and predictions: "+site+"\n"+
			"You get this mail because "+why+".\n"+
			"Privacy: "+site+"/privacy\n"+
			"Contact: "+site+"/contact\n\n",
		"HowSure ist eine Seite für freundschaftliche Wetten und Vorhersagen: "+site+"\n"+
			"Du bekommst diese Mail, weil "+why+".\n"+
			"Datenschutz: "+site+"/privacy\n"+
			"Kontakt: "+site+"/contact\n\n",
	) + end + "\n"
}

// TurnedOffWith is an end for Footer. what is a kind of mails, and page the one that turns them off.
func TurnedOffWith(l Language, what, page string) string {
	return l.Of("To get no more "+what+", open this link:\n", "Um keine "+what+" mehr zu bekommen, öffne diesen Link:\n") + page
}

// SafeToIgnore is an end for Footer, for codes that do nothing as long as nobody types them.
func SafeToIgnore(l Language) string {
	return l.Of("Mails with a code cannot be turned off, but it is safe to ignore them.",
		"Mails mit einem Code lassen sich nicht abbestellen, aber du kannst sie einfach ignorieren.")
}

// AboutSecurity is an end for Footer, for mails that nobody should ignore.
func AboutSecurity(l Language) string {
	return l.Of("Mails about the security of your account cannot be turned off.",
		"Mails über die Sicherheit deines Kontos lassen sich nicht abbestellen.")
}

// HasAccount is a reason for Footer.
func HasAccount(l Language) string {
	return l.Of("you have an account there", "du dort ein Konto hast")
}
