package auth

import (
	"context"
	"errors"
	"log/slog"
	"slices"
	"strings"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// StartEmailChange sends a code to the present address and returns the id that the code belongs to. Without it,
// somebody with a device that is logged in could take over the account.
func (a *Auth) StartEmailChange(ctx context.Context, user store.User, address, client string, language mail.Language) (id string, err error) {
	if _, err := otherAddress(user, address); err != nil {
		return "", err // before the user has read a mail for nothing
	}
	c := store.Confirmation{Purpose: purposeEmail, Email: user.Email, UserID: user.ID}
	return a.sendCode(ctx, client, c, func(code string) mail.Message {
		return presentAddressMail(user.Email, code, a.baseURL, language)
	})
}

func otherAddress(user store.User, address string) (string, error) {
	address, ok := NormalizeAddress(address)
	if !ok {
		return "", ErrInvalidAddress
	}
	if address == user.Email {
		return "", ErrSameAddress
	}
	return address, nil
}

// AskNewAddress takes the code from the present address, sends one to the new address and returns the id that this
// one belongs to. The answer does not tell whether the address has an account: only its owner learns that, from
// the mail. The first code goes on working, as the second mail can fail.
func (a *Auth) AskNewAddress(ctx context.Context, user store.User, address, id, code, client string, language mail.Language) (next string, err error) {
	address, err = otherAddress(user, address)
	if err != nil {
		return "", err
	}
	var taken bool
	err = a.withCode(ctx, purposeEmail, user.ID, id, code, func(tx *store.Tx, c store.Confirmation) error {
		present, err := tx.User(user.ID)
		if err != nil {
			return err
		}
		if c.Email != present.Email { // the code of a new address
			return ErrOver
		}
		taken, err = tx.EmailTaken(address)
		return err
	})
	if err != nil {
		return "", err
	}
	c := store.Confirmation{Purpose: purposeEmail, Email: address, UserID: user.ID}
	return a.sendCode(ctx, client, c, func(code string) mail.Message {
		if taken {
			return takenMail(address, a.baseURL, language)
		}
		return newAddressMail(address, code, a.baseURL, language)
	})
}

func presentAddressMail(address, code, baseURL string, language mail.Language) mail.Message {
	return mail.Message{
		To: address,
		Subject: code + language.Of(" is your code to change the address of your HowSure account",
			" ist dein Code, um die Adresse deines Kontos bei HowSure zu ändern",
			" es tu código para cambiar la dirección de tu cuenta de HowSure",
			" est ton code pour changer l'adresse de ton compte HowSure",
			" é o teu código para mudar o endereço da tua conta HowSure"),
		Body: language.Of(
			"Your code to change the address of your HowSure account: "+code+"\n\n"+
				"Enter it where you asked for it, within 15 minutes. Then the new address gets a code too.\n\n"+
				"If you did not ask for this mail, give the code to nobody: somebody is using a device on which "+
				"you are logged in. Log out on all devices:\n"+baseURL+"/account\n",
			"Dein Code, um die Adresse deines Kontos bei HowSure zu ändern: "+code+"\n\n"+
				"Gib ihn innerhalb von 15 Minuten dort ein, wo du ihn angefordert hast. Danach bekommt auch die neue "+
				"Adresse einen Code.\n\n"+
				"Wenn du diese Mail nicht angefordert hast, gib den Code niemandem: Jemand benutzt ein Gerät, auf "+
				"dem du angemeldet bist. Melde dich auf allen Geräten ab:\n"+baseURL+"/account\n",
			"Tu código para cambiar la dirección de tu cuenta de HowSure: "+code+"\n\n"+
				"Escríbelo donde lo pediste, en menos de 15 minutos. Después, la dirección nueva también recibe un código.\n\n"+
				"Si no has pedido este correo, no des el código a nadie: alguien está usando un dispositivo en el que "+
				"tienes la sesión iniciada. "+"Cierra la sesión en todos los dispositivos:\n"+baseURL+"/account\n",
			"Ton code pour changer l'adresse de ton compte HowSure : "+code+"\n\n"+
				"Saisis-le là où tu l'as demandé, dans les 15 minutes. Ensuite, la nouvelle adresse reçoit aussi un code.\n\n"+
				"Si tu n'as pas demandé cet e-mail, ne donne le code à personne : quelqu'un utilise un appareil où ton "+
				"compte est connecté. "+"Déconnecte-toi sur tous les appareils :\n"+baseURL+"/account\n",
			"O teu código para mudar o endereço da tua conta HowSure: "+code+"\n\n"+
				"Escreve-o onde o pediste, no prazo de 15 minutos. Depois o novo endereço também recebe um código.\n\n"+
				"Se não pediste este email, não dês o código a ninguém: alguém está a usar um dispositivo em que "+
				"tens a sessão iniciada. Termina a sessão em todos os dispositivos:\n"+baseURL+"/account\n",
		) + mail.Footer(language, baseURL, mail.HasAccount(language), mail.AboutSecurity(language)),
	}
}

func newAddressMail(address, code, baseURL string, language mail.Language) mail.Message {
	return mail.Message{
		To:      address,
		Subject: codeSubject(code, language),
		Body: language.Of(
			"Your code to use this address for your HowSure account: "+code+"\n\n"+
				"Enter it where you asked for it, within 15 minutes. It works once.\n\n"+
				"If you did not ask for this mail, ignore it. Nothing changes without the code.\n",
			"Dein Code, um diese Adresse für dein Konto bei HowSure zu verwenden: "+code+"\n\n"+
				"Gib ihn innerhalb von 15 Minuten dort ein, wo du ihn angefordert hast. Er funktioniert einmal.\n\n"+
				"Wenn du diese Mail nicht angefordert hast, ignoriere sie. Ohne den Code ändert sich nichts.\n",
			"Tu código para usar esta dirección con tu cuenta de HowSure: "+code+"\n\n"+
				"Escríbelo donde lo pediste, en menos de 15 minutos. Funciona una vez.\n\n"+
				"Si no has pedido este correo, ignóralo. Sin el código no cambia nada.\n",
			"Ton code pour utiliser cette adresse avec ton compte HowSure : "+code+"\n\n"+
				"Saisis-le là où tu l'as demandé, dans les 15 minutes. Il fonctionne une fois.\n\n"+
				"Si tu n'as pas demandé cet e-mail, ignore-le. Sans le code, rien ne change.\n",
			"O teu código para usar este endereço na tua conta HowSure: "+code+"\n\n"+
				"Escreve-o onde o pediste, no prazo de 15 minutos. Funciona uma vez.\n\n"+
				"Se não pediste este email, ignora-o. Nada muda sem o código.\n",
		) + mail.Footer(language, baseURL, typedThere(language), mail.SafeToIgnore(language)),
	}
}

func takenMail(address, baseURL string, language mail.Language) mail.Message {
	return mail.Message{
		To: address,
		Subject: language.Of("This address has a HowSure account already", "Diese Adresse hat schon ein Konto bei HowSure",
			"Esta dirección ya tiene una cuenta de HowSure", "Cette adresse a déjà un compte HowSure",
			"Este endereço já tem uma conta HowSure"),
		Body: language.Of(
			"Somebody, probably you, wants to use this address for another HowSure account. That is not "+
				"possible, as it has an account already.\n\n"+
				"To use the address there, log in with it here first, and delete this account or give it another "+
				"address:\n"+baseURL+"/account\n\n"+
				"If that was not you, ignore this mail. Nothing has changed.\n",
			"Jemand, wahrscheinlich du, will diese Adresse für ein anderes Konto bei HowSure verwenden. Das geht "+
				"nicht, weil sie schon ein Konto hat.\n\n"+
				"Um die Adresse dort zu verwenden, melde dich zuerst hier mit ihr an, und lösche dieses Konto oder "+
				"gib ihm eine andere Adresse:\n"+baseURL+"/account\n\n"+
				"Wenn du das nicht warst, ignoriere diese Mail. Es hat sich nichts geändert.\n",
			"Alguien, probablemente tú, quiere usar esta dirección para otra cuenta de HowSure. No es posible, "+
				"porque ya tiene una cuenta.\n\n"+
				"Para usar la dirección allí, inicia sesión primero aquí con ella, y borra esta cuenta o ponle otra "+
				"dirección:\n"+baseURL+"/account\n\n"+
				"Si no has sido tú, ignora este correo. No ha cambiado nada.\n",
			"Quelqu'un, probablement toi, veut utiliser cette adresse pour un autre compte HowSure. Ce n'est pas "+
				"possible, car elle a déjà un compte.\n\n"+
				"Pour utiliser l'adresse là-bas, connecte-toi d'abord ici avec elle, et supprime ce compte ou "+
				"donne-lui une autre adresse :\n"+baseURL+"/account\n\n"+
				"Si ce n'était pas toi, ignore cet e-mail. Rien n'a changé.\n",
			"Alguém, provavelmente tu, quer usar este endereço noutra conta HowSure. Não é "+
				"possível, pois ele já tem uma conta.\n\n"+
				"Para usares o endereço lá, inicia primeiro sessão aqui com ele, e elimina esta conta ou dá-lhe outro "+
				"endereço:\n"+baseURL+"/account\n\n"+
				"Se não foste tu, ignora este email. Nada mudou.\n",
		) + mail.Footer(language, baseURL, mail.HasAccount(language), mail.AboutSecurity(language)),
	}
}

// ConfirmEmailChange takes the code from the mail to the new address and tells the old one. Only the given session goes
// on: whoever changes the address, perhaps because of a lost device, does not think of the others.
func (a *Auth) ConfirmEmailChange(ctx context.Context, user store.User, session, id, code string, language mail.Language) (updated store.User, err error) {
	var old string
	err = a.withCode(ctx, purposeEmail, user.ID, id, code, func(tx *store.Tx, c store.Confirmation) error {
		before, err := tx.User(user.ID) // the address may have changed since the session was read
		if err != nil {
			return err
		}
		if c.Email == before.Email { // the code of the present address
			return ErrOver
		}
		if taken, err := tx.EmailTaken(c.Email); err != nil {
			return err
		} else if taken {
			return ErrAddressTaken
		}
		old = before.Email
		if err := tx.DeleteOtherSessions(user.ID, hash(session)); err != nil {
			return err
		}
		if updated, err = a.moveTo(tx, before, c.Email); err != nil {
			return err
		}
		now := a.now()
		_, err = tx.AddOutgoing(outgoing(store.NoticeMail, changedMail(old, a.baseURL, language), now.Add(noticeLife)), now)
		return err
	})
	if err != nil {
		return updated, err
	}
	a.wake(ctx)
	return updated, nil
}

// moveTo gives an account another address that is free. Whoever reads the old mailbox must not get in, or change
// anything, with a mail from before.
func (a *Auth) moveTo(tx *store.Tx, user store.User, address string) (updated store.User, err error) {
	if err := errors.Join(
		tx.EndConfirmations(user, a.now()), tx.EndReminderLinks(user.ID), tx.EndSentMailLinks(user.ID),
		tx.SetEmail(user.ID, address),
	); err != nil {
		return updated, err
	}
	return tx.User(user.ID)
}

// ChangeEmailByOperator is for somebody who has lost the mailbox, and needs no code. It ends all sessions, as
// somebody else may have one. notice says why the old address was not told, which is no failure.
func (a *Auth) ChangeEmailByOperator(ctx context.Context, username, address string) (updated store.User, notice, err error) {
	var before store.User
	err = a.store.Write(ctx, func(tx *store.Tx) error {
		before, updated, err = a.moveFor(tx, username, address)
		return err
	})
	if err != nil {
		return updated, nil, err
	}
	return updated, a.mail.Send(ctx, operatorMail(before.Email, a.baseURL, mail.Language(before.Language))), nil
}

func (a *Auth) moveFor(tx *store.Tx, username, address string) (before, updated store.User, err error) {
	if before, address, err = findFor(tx, username, address); err != nil {
		return before, updated, err
	}
	if err := tx.DeleteSessionsOf(before.ID); err != nil {
		return before, updated, err
	}
	updated, err = a.moveTo(tx, before, address)
	return before, updated, err
}

// findFor returns the account that gets another address, and that address if it is possible.
func findFor(tx *store.Tx, username, address string) (user store.User, free string, err error) {
	username = strings.TrimSpace(username)
	if username == "" {
		return user, "", ErrNoUser
	}
	id, err := tx.FindUser(username, "")
	if err != nil {
		return user, "", err
	}
	if id == 0 {
		return user, "", ErrNoUser
	}
	if user, err = tx.User(id); err != nil {
		return user, "", err
	}
	if free, err = otherAddress(user, address); errors.Is(err, ErrSameAddress) {
		return user, "", ErrTheirAddress
	} else if err != nil {
		return user, "", err
	}
	if taken, err := tx.EmailTaken(free); err != nil {
		return user, "", err
	} else if taken {
		return user, "", ErrTheirAddressTaken
	}
	return user, free, nil
}

// StartEmailChangeByAdmin sends a code to the address of the admin and returns the id that the code belongs to.
// Without it, somebody with a device on which the admin is logged in could take over every account.
func (a *Auth) StartEmailChangeByAdmin(ctx context.Context, admin store.User, username, address, client string, language mail.Language) (id string, err error) {
	var user store.User
	if err := a.store.Read(ctx, func(tx *store.Tx) error {
		user, _, err = findFor(tx, username, address)
		return err
	}); err != nil {
		return "", err
	}
	c := store.Confirmation{Purpose: purposeAdmin, Email: admin.Email, UserID: admin.ID}
	return a.sendCode(ctx, client, c, func(code string) mail.Message {
		return adminMail(admin.Email, code, user.Username, a.baseURL, language)
	})
}

// ChangeEmailByAdmin does the same as ChangeEmailByOperator, with the code that the admin has got.
func (a *Auth) ChangeEmailByAdmin(ctx context.Context, admin store.User, username, address, id, code string) (updated store.User, notice, err error) {
	var mailID int64
	var result chan sent
	err = a.withCode(ctx, purposeAdmin, admin.ID, id, code, func(tx *store.Tx, c store.Confirmation) error {
		var before store.User
		if before, updated, err = a.moveFor(tx, username, address); err != nil {
			return err
		}
		now := a.now()
		m := operatorMail(before.Email, a.baseURL, mail.Language(before.Language))
		if mailID, err = tx.AddOutgoing(outgoing(store.NoticeMail, m, now.Add(noticeLife)), now); err != nil {
			return err
		}
		result = a.expect(mailID)
		return tx.UseConfirmation(c.ID, now)
	})
	if err != nil {
		a.waiter(mailID)
		return updated, nil, err
	}
	a.wake(ctx)
	// The change stands without it. If it takes long or fails, the admin is told that it has not gone out yet
	return updated, a.await(mailID, result), nil
}

func adminMail(address, code, username, baseURL string, language mail.Language) mail.Message {
	return mail.Message{
		To:      address,
		Subject: codeSubject(code, language),
		Body: language.Of(
			"Your code to change the email address of the account "+username+", as an admin of HowSure: "+code+"\n\n"+
				"Enter it where you asked for it, within 15 minutes. Whoever has the new address gets the whole account.\n\n"+
				"If you did not ask for this mail, somebody is using a device on which you are logged in. Log "+
				"out on all devices:\n"+baseURL+"/account\n",
			"Dein Code, um als Admin von HowSure die E-Mail-Adresse des Kontos "+username+" zu ändern: "+code+"\n\n"+
				"Gib ihn innerhalb von 15 Minuten dort ein, wo du ihn angefordert hast. Wer die neue Adresse hat, "+
				"bekommt das ganze Konto.\n\n"+
				"Wenn du diese Mail nicht angefordert hast, benutzt jemand ein Gerät, auf dem du angemeldet bist. "+
				"Melde dich auf allen Geräten ab:\n"+baseURL+"/account\n",
			"Tu código para cambiar, como admin de HowSure, el correo electrónico de la cuenta "+username+": "+code+"\n\n"+
				"Escríbelo donde lo pediste, en menos de 15 minutos. Quien tenga la dirección nueva recibe toda la cuenta.\n\n"+
				"Si no has pedido este correo, alguien está usando un dispositivo en el que tienes la sesión iniciada. "+
				"Cierra la sesión en todos los dispositivos:\n"+baseURL+"/account\n",
			"Ton code pour changer, comme admin de HowSure, l'adresse e-mail du compte "+username+" : "+code+"\n\n"+
				"Saisis-le là où tu l'as demandé, dans les 15 minutes. La personne qui a la nouvelle adresse reçoit tout le compte.\n\n"+
				"Si tu n'as pas demandé cet e-mail, quelqu'un utilise un appareil où ton compte est connecté. "+
				"Déconnecte-toi sur tous les appareils :\n"+baseURL+"/account\n",
			"O teu código para mudar o endereço de email da conta "+username+", como admin do HowSure: "+code+"\n\n"+
				"Escreve-o onde o pediste, no prazo de 15 minutos. Quem tiver o novo endereço fica com a conta toda.\n\n"+
				"Se não pediste este email, alguém está a usar um dispositivo em que tens a sessão iniciada. Termina "+
				"a sessão em todos os dispositivos:\n"+baseURL+"/account\n",
		) + mail.Footer(language, baseURL, mail.HasAccount(language), mail.AboutSecurity(language)),
	}
}

func operatorMail(address, baseURL string, language mail.Language) mail.Message {
	return mail.Message{
		To:      address,
		Subject: changedSubject(language),
		Body: language.Of(
			"Whoever runs "+baseURL+" has changed the email address of your account there, as somebody has asked "+
				"for it. This address does not log in to it any more, and all devices are logged out.\n\n"+
				"If that was not you, say so at once:\n"+baseURL+"/contact\n",
			"Wer "+baseURL+" betreibt, hat die E-Mail-Adresse deines Kontos dort geändert, weil jemand darum gebeten "+
				"hat. Mit dieser Adresse kannst du dich dort nicht mehr anmelden, und alle Geräte sind abgemeldet.\n\n"+
				"Wenn du das nicht warst, melde dich sofort:\n"+baseURL+"/contact\n",
			"Quien gestiona "+baseURL+" ha cambiado el correo electrónico de tu cuenta allí, porque alguien lo ha "+
				"pedido. Con esta dirección ya no se puede iniciar sesión, y se ha cerrado en todos los dispositivos.\n\n"+
				"Si no has sido tú, dilo enseguida:\n"+baseURL+"/contact\n",
			"La personne qui gère "+baseURL+" y a changé l'adresse e-mail de ton compte, car quelqu'un l'a demandé. "+
				"Cette adresse ne permet plus de s'y connecter, et tous les appareils sont déconnectés.\n\n"+
				"Si ce n'était pas toi, dis-le tout de suite :\n"+baseURL+"/contact\n",
			"Quem gere "+baseURL+" mudou o endereço de email da tua conta lá, porque alguém o pediu. "+
				"Este endereço já não serve para iniciar sessão nela, e a sessão terminou em todos os dispositivos.\n\n"+
				"Se não foste tu, diz já:\n"+baseURL+"/contact\n",
		) + mail.Footer(language, baseURL, mail.HasAccount(language), mail.AboutSecurity(language)),
	}
}

func changedSubject(language mail.Language) string {
	return language.Of("The address of your HowSure account was changed", "Die Adresse deines Kontos bei HowSure wurde geändert",
		"Se ha cambiado la dirección de tu cuenta de HowSure", "L'adresse de ton compte HowSure a été changée",
		"O endereço da tua conta HowSure foi mudado")
}

// changedMail does not name the new address: somebody else may read the old mailbox by now.
func changedMail(address, baseURL string, language mail.Language) mail.Message {
	return mail.Message{
		To:      address,
		Subject: changedSubject(language),
		Body: language.Of(
			"The email address of your account at "+baseURL+" was changed. This address does not log "+
				"in to it any more.\n\n"+
				"If you did not do this, somebody has used a device on which you are logged in, and a code from "+
				"this mailbox. Change the password of the mailbox, and ask whoever runs the site for help:\n"+
				baseURL+"/contact\n",
			"Die E-Mail-Adresse deines Kontos bei "+baseURL+" wurde geändert. Mit dieser Adresse kannst du dich "+
				"dort nicht mehr anmelden.\n\n"+
				"Wenn du das nicht warst, hat jemand ein Gerät benutzt, auf dem du angemeldet bist, und einen Code "+
				"aus diesem Postfach. Ändere das Passwort des Postfachs, und bitte die Person um Hilfe, die diese "+
				"Seite betreibt:\n"+baseURL+"/contact\n",
			"Se ha cambiado el correo electrónico de tu cuenta en "+baseURL+". Con esta dirección ya no se puede "+
				"iniciar sesión allí.\n\n"+
				"Si no has sido tú, alguien ha usado un dispositivo en el que tienes la sesión iniciada, y un código "+
				"de este buzón. Cambia la contraseña del buzón, y pide ayuda a quien gestiona el sitio:\n"+
				baseURL+"/contact\n",
			"L'adresse e-mail de ton compte sur "+baseURL+" a été changée. Cette adresse ne permet plus de s'y "+
				"connecter.\n\n"+
				"Si ce n'était pas toi, quelqu'un a utilisé un appareil où ton compte est connecté, et un code de "+
				"cette boîte mail. Change le mot de passe de la boîte mail, et demande de l'aide à la personne qui "+
				"gère le site :\n"+baseURL+"/contact\n",
			"O endereço de email da tua conta em "+baseURL+" foi mudado. Este endereço já não serve para "+
				"iniciar sessão nela.\n\n"+
				"Se não foste tu a fazê-lo, alguém usou um dispositivo em que tens a sessão iniciada, e um código "+
				"desta caixa de correio. Muda a palavra-passe da caixa de correio e pede ajuda a quem gere o site:\n"+
				baseURL+"/contact\n",
		) + mail.Footer(language, baseURL, mail.HasAccount(language), mail.AboutSecurity(language)),
	}
}

// StartDeletion sends the code to delete an account and returns the id that the code belongs to.
func (a *Auth) StartDeletion(ctx context.Context, user store.User, client string, language mail.Language) (id string, err error) {
	c := store.Confirmation{Purpose: purposeDelete, Email: user.Email, UserID: user.ID}
	return a.sendCode(ctx, client, c, func(code string) mail.Message {
		return deletionMail(user.Email, code, a.baseURL, language)
	})
}

func deletionMail(address, code, baseURL string, language mail.Language) mail.Message {
	return mail.Message{
		To: address,
		Subject: code + language.Of(" is your code to delete your HowSure account", " ist dein Code, um dein Konto bei HowSure zu löschen",
			" es tu código para borrar tu cuenta de HowSure", " est ton code pour supprimer ton compte HowSure",
			" é o teu código para eliminar a tua conta HowSure"),
		Body: language.Of(
			"Your code to delete your HowSure account: "+code+"\n\n"+
				"Enter it where you asked for it, within 15 minutes. Everything in the account is deleted at "+
				"once, and nobody can bring it back.\n\n"+
				"If you did not ask for this mail, somebody is using a device on which you are logged in. Log "+
				"out on all devices:\n"+baseURL+"/account\n",
			"Dein Code, um dein Konto bei HowSure zu löschen: "+code+"\n\n"+
				"Gib ihn innerhalb von 15 Minuten dort ein, wo du ihn angefordert hast. Alles im Konto wird sofort "+
				"gelöscht, und niemand kann es zurückholen.\n\n"+
				"Wenn du diese Mail nicht angefordert hast, benutzt jemand ein Gerät, auf dem du angemeldet bist. "+
				"Melde dich auf allen Geräten ab:\n"+baseURL+"/account\n",
			"Tu código para borrar tu cuenta de HowSure: "+code+"\n\n"+
				"Escríbelo donde lo pediste, en menos de 15 minutos. Todo lo que hay en la cuenta se borra al "+
				"instante, y nadie puede recuperarlo.\n\n"+
				"Si no has pedido este correo, alguien está usando un dispositivo en el que tienes la sesión iniciada. "+
				"Cierra la sesión en todos los dispositivos:\n"+baseURL+"/account\n",
			"Ton code pour supprimer ton compte HowSure : "+code+"\n\n"+
				"Saisis-le là où tu l'as demandé, dans les 15 minutes. Tout ce que contient le compte est supprimé tout "+
				"de suite, et personne ne peut le récupérer.\n\n"+
				"Si tu n'as pas demandé cet e-mail, quelqu'un utilise un appareil où ton compte est connecté. "+
				"Déconnecte-toi sur tous les appareils :\n"+baseURL+"/account\n",
			"O teu código para eliminar a tua conta HowSure: "+code+"\n\n"+
				"Escreve-o onde o pediste, no prazo de 15 minutos. Tudo o que está na conta é apagado de imediato, "+
				"e ninguém o pode recuperar.\n\n"+
				"Se não pediste este email, alguém está a usar um dispositivo em que tens a sessão iniciada. Termina "+
				"a sessão em todos os dispositivos:\n"+baseURL+"/account\n",
		) + mail.Footer(language, baseURL, mail.HasAccount(language), mail.AboutSecurity(language)),
	}
}

// Delete takes the code from the mail and deletes the account with everything in it. leave runs before that, in
// the same transaction: it takes the user out of what others have a part in.
func (a *Auth) Delete(ctx context.Context, user store.User, id, code string, leave func(*store.Tx, int64) error) error {
	err := a.withCode(ctx, purposeDelete, user.ID, id, code, func(tx *store.Tx, _ store.Confirmation) error {
		present, err := tx.User(user.ID)
		if err != nil {
			return err
		}
		if err := leave(tx, user.ID); err != nil {
			return err
		}
		return tx.DeleteUser(present)
	})
	if err != nil {
		return err
	}
	// Not a reason to report a failure: the account is deleted
	if err := a.store.EmptyLog(context.WithoutCancel(ctx)); err != nil {
		slog.Error("database log not emptied", "error", err)
	}
	return nil
}

// Settings are what a user can change besides the names. Nil changes nothing.
// maxAmount is more than anybody can have at stake in a wager.
const maxAmount = 100_000_000_000

type Settings struct {
	RemindResult, MailInvitation, MailResult *bool
	// Language and Stakes are what they have chosen last, for all their devices.
	Language, Stakes *string
	// Amount is what they had at stake last, in hundredths
	Amount *int64
	// How they like to use the app
	Shortcuts, StartsWithTable *bool
	// DateFormat is one of dateFormats
	DateFormat *string
}

var dateFormats = []string{"auto", "DD.MM.YYYY", "DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"}

func (a *Auth) SetSettings(ctx context.Context, user store.User, s Settings) (updated store.User, err error) {
	if s.Language != nil && !mail.Language(*s.Language).Known() {
		return updated, ErrInvalidLanguage
	}
	if s.Stakes != nil && !stakesID.MatchString(*s.Stakes) {
		return updated, ErrInvalidStakes
	}
	if s.Amount != nil && (*s.Amount < 1 || *s.Amount > maxAmount) {
		return updated, ErrInvalidAmount
	}
	if s.DateFormat != nil && !slices.Contains(dateFormats, *s.DateFormat) {
		return updated, ErrInvalidDateFormat
	}
	err = a.store.Write(ctx, func(tx *store.Tx) error {
		if err := errors.Join(
			set(tx.SetRemindResult, user.ID, s.RemindResult),
			set(tx.SetMailInvitation, user.ID, s.MailInvitation),
			set(tx.SetMailResult, user.ID, s.MailResult),
			set(tx.SetLanguage, user.ID, s.Language),
			set(tx.SetUserStakes, user.ID, s.Stakes),
			set(tx.SetUserAmount, user.ID, s.Amount),
			set(tx.SetShortcuts, user.ID, s.Shortcuts),
			set(tx.SetStartsWithTable, user.ID, s.StartsWithTable),
			set(tx.SetDateFormat, user.ID, s.DateFormat),
		); err != nil {
			return err
		}
		updated, err = tx.User(user.ID)
		return err
	})
	if errors.Is(err, store.ErrNotFound) {
		err = ErrNoSession // the account was deleted in the meantime
	}
	return updated, err
}

func set[T any](fn func(int64, T) error, user int64, value *T) error {
	if value == nil {
		return nil
	}
	return fn(user, *value)
}

// Records returns what is written down about a user besides the claims.
func (a *Auth) Records(ctx context.Context, user store.User) (r store.Records, err error) {
	err = a.store.Read(ctx, func(tx *store.Tx) error {
		r, err = tx.RecordsOf(user)
		return err
	})
	return r, err
}
