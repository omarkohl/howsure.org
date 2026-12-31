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
		"HowSure es un sitio para apuestas y predicciones entre amistades: "+site+"\n"+
			"Recibes este correo porque "+why+".\n"+
			"Privacidad: "+site+"/privacy\n"+
			"Contacto: "+site+"/contact\n\n",
		"HowSure est un site de paris et de prédictions entre amis : "+site+"\n"+
			"Tu reçois cet e-mail parce que "+why+".\n"+
			"Confidentialité : "+site+"/privacy\n"+
			"Contact : "+site+"/contact\n\n",
		"O HowSure é um site de apostas e previsões entre amigos: "+site+"\n"+
			"Recebes este email porque "+why+".\n"+
			"Privacidade: "+site+"/privacy\n"+
			"Contacto: "+site+"/contact\n\n",
	) + end + "\n"
}

// TurnedOffWith is an end for Footer. what is a kind of mails, and page the one that turns them off.
func TurnedOffWith(l Language, what, page string) string {
	return l.Of("To get no more "+what+", open this link:\n", "Um keine "+what+" mehr zu bekommen, öffne diesen Link:\n",
		"Para no recibir más "+what+", abre este enlace:\n", "Pour ne plus recevoir "+what+", ouvre ce lien :\n",
		"Para não receberes mais "+what+", abre esta ligação:\n") + page
}

// SafeToIgnore is an end for Footer, for codes that do nothing as long as nobody types them.
func SafeToIgnore(l Language) string {
	return l.Of("Mails with a code cannot be turned off, but it is safe to ignore them.",
		"Mails mit einem Code lassen sich nicht abbestellen, aber du kannst sie einfach ignorieren.",
		"Los correos con un código no se pueden desactivar, pero puedes ignorarlos sin problema.",
		"Les e-mails avec un code ne peuvent pas être désactivés, mais tu peux les ignorer sans risque.",
		"Os emails com código não se podem desligar, mas podes ignorá-los sem problema.")
}

// AboutSecurity is an end for Footer, for mails that nobody should ignore.
func AboutSecurity(l Language) string {
	return l.Of("Mails about the security of your account cannot be turned off.",
		"Mails über die Sicherheit deines Kontos lassen sich nicht abbestellen.",
		"Los correos sobre la seguridad de tu cuenta no se pueden desactivar.",
		"Les e-mails sur la sécurité de ton compte ne peuvent pas être désactivés.",
		"Os emails sobre a segurança da tua conta não se podem desligar.")
}

// HasAccount is a reason for Footer.
func HasAccount(l Language) string {
	return l.Of("you have an account there", "du dort ein Konto hast", "tienes una cuenta allí", "tu y as un compte",
		"tens lá uma conta")
}
