/**
 * What the server says when it refuses something. It only speaks English, and `translated` looks here. A value that the
 * server has put into the text is `{_a}`, `{_b}` and so on.
 */
const server = {
  // Who, and from where
  'This is the address of this account already.': 'Das ist schon die Adresse dieses Kontos.',
  'This address has an account of its own. Use another one, or let its owner delete that account first.':
    'Diese Adresse hat ein eigenes Konto. Nimm eine andere, oder lass dieses Konto zuerst löschen.',
  'Only an admin of this site can do this.': 'Das können nur Admins dieser Website.',
  'There is no such group.': 'Diese Gruppe gibt es nicht.',
  'Choose a username first.': 'Wähle zuerst einen Benutzernamen.',
  'This is not an email address.': 'Das ist keine E-Mail-Adresse.',
  'This is the address of your account already.': 'Das ist schon die Adresse deines Kontos.',
  'This address has got an account of its own in the meantime. Log in with it to delete that one, or use another address.':
    'Diese Adresse hat inzwischen ein eigenes Konto. Melde dich damit an, um es zu löschen, oder nimm eine andere Adresse.',
  'There were 3 mails to this address within an hour. Use the last one, or try again later.':
    'An diese Adresse gingen 3 Mails in einer Stunde. Nimm die letzte, oder versuche es später noch einmal.',
  'Too many mails were asked for from your connection. Try again in an hour.':
    'Von deinem Anschluss wurden zu viele Mails angefordert. Versuche es in einer Stunde noch einmal.',
  'This site cannot send more mails today. Try again tomorrow.':
    'Diese Seite kann heute keine Mails mehr senden. Versuche es morgen noch einmal.',
  'The mail could not be sent. Check the address, or try again later.':
    'Die Mail konnte nicht gesendet werden. Prüfe die Adresse, oder versuche es später noch einmal.',
  'This mail is too old, was used already, or the code was wrong too often. Ask for a new one.':
    'Diese Mail ist zu alt, wurde schon verwendet, oder der Code war zu oft falsch. Fordere eine neue an.',
  'The code is not right. That was the last try: ask for a new mail.':
    'Der Code stimmt nicht. Das war der letzte Versuch: Fordere eine neue Mail an.',
  'The code is not right. You have one more try.':
    'Der Code stimmt nicht. Du hast noch einen Versuch.',
  'The code is not right. You have {_a} more tries.':
    'Der Code stimmt nicht. Du hast noch {_a} Versuche.',
  'This link does not work any more.': 'Dieser Link funktioniert nicht mehr.',
  'This link does not work any more. Ask for a new one.':
    'Dieser Link funktioniert nicht mehr. Bitte um einen neuen.',
  'This browser is logged in to another account now. Nothing was changed.':
    'Dieser Browser ist jetzt bei einem anderen Konto angemeldet. Es wurde nichts geändert.',
  'This page is older than the server. Load it again: what you have typed stays.':
    'Diese Seite ist älter als der Server. Lade sie neu: Was du geschrieben hast, bleibt.',
  'Use 3 to 20 characters: a-z, 0-9, - and _.': 'Verwende 3 bis 20 Zeichen: a-z, 0-9, - und _.',
  'The name must have 1 to 50 visible characters.':
    'Der Name muss 1 bis 50 sichtbare Zeichen haben.',
  'This name is taken.': 'Dieser Name ist vergeben.',
  'You have changed your username 3 times within a day. Try again tomorrow.':
    'Du hast deinen Benutzernamen an einem Tag 3 Mal geändert. Versuche es morgen noch einmal.',
  'There is no such language.': 'Diese Sprache gibt es nicht.',
  'There is no such unit.': 'Diese Einheit gibt es nicht.',
  'There is no such amount.': 'Diesen Betrag gibt es nicht.',
  'There is no such date format.': 'Dieses Datumsformat gibt es nicht.',
  'This picture cannot be used. Choose another one.': 'Dieses Bild geht nicht. Wähle ein anderes.',
  'You cannot block yourself.': 'Du kannst dich nicht selbst blockieren.',

  // Requests
  'The body must be application/json.': 'Die Anfrage hat das falsche Format.',
  'This is too much text. Make it shorter.': 'Das ist zu viel Text. Kürze ihn.',
  'The app and the server do not have the same version. Load the page again.':
    'App und Server haben nicht die gleiche Version. Lade die Seite neu.',
  'This request comes from another site.': 'Diese Anfrage kommt von einer anderen Seite.',
  'The database does not answer.': 'Die Datenbank antwortet nicht.',
  'Something went wrong on the server.': 'Auf dem Server ist etwas schiefgegangen.',
  'This does not exist, or it is not shared with you.':
    'Das gibt es nicht, oder es ist nicht mit dir geteilt.',
  'You are not allowed to do this.': 'Das darfst du nicht.',
  'This was changed in the meantime. Nothing was saved.':
    'Das wurde inzwischen geändert. Es wurde nichts gespeichert.',
  'This was made in the future.': 'Das wurde in der Zukunft gemacht.',
  'This was made before 1970.': 'Das wurde vor 1970 gemacht.',
  'The kind of the list is not known.': 'Diese Art von Liste gibt es nicht.',

  // Claims
  'The claim is longer than {_a} characters.': 'Die Aussage ist länger als {_a} Zeichen.',
  'The details are longer than {_a} characters.': 'Die Details sind länger als {_a} Zeichen.',
  'The note is longer than {_a} characters.': 'Die Notiz ist länger als {_a} Zeichen.',
  'The expected date is not a date.': 'Das erwartete Datum ist kein Datum.',
  'A claim has {_a} to {_b} outcomes.': 'Eine Aussage hat {_a} bis {_b} Antworten.',
  'The name of an outcome is longer than {_a} characters.':
    'Der Name einer Antwort ist länger als {_a} Zeichen.',
  'Each outcome needs a number.': 'Jede Antwort braucht eine Zahl.',
  'Each number must be between 0% and 100%.': 'Jede Zahl muss zwischen 0 % und 100 % liegen.',
  'This outcome does not belong to the claim.': 'Diese Antwort gehört nicht zur Aussage.',
  'New numbers belong into a new entry.': 'Neue Zahlen gehören in einen neuen Eintrag.',
  'Other outcomes need new numbers.': 'Andere Antworten brauchen neue Zahlen.',
  'Outcomes that stay keep their order, new ones come after them.':
    'Antworten, die bleiben, behalten ihre Reihenfolge; neue kommen danach.',
  'Outcomes can only be added or removed before there is a second entry or a wager.':
    'Antworten lassen sich nur hinzufügen oder entfernen, bevor es einen zweiten Eintrag oder eine Wette gibt.',
  'This is the only entry. Delete the whole prediction instead.':
    'Das ist der einzige Eintrag. Lösche stattdessen die ganze Vorhersage.',
  'You have made a copy of this. Private numbers belong there now.':
    'Du hast eine Kopie davon gemacht. Private Zahlen gehören jetzt dorthin.',
  'The version of the claim is missing.': 'Die Version der Aussage fehlt.',

  // Wagers
  'The unit of the wager is not known.': 'Die Einheit der Wette ist nicht bekannt.',
  'A wager needs {_a} to {_b} people.': 'Eine Wette braucht {_a} bis {_b} Personen.',
  'A wager needs {_a} to {_b} people, open invitations included.':
    'Eine Wette braucht {_a} bis {_b} Personen, offene Einladungen mitgezählt.',
  'Only one of the people is you.': 'Nur eine der Personen bist du.',
  'Each person needs a name.': 'Jede Person braucht einen Namen.',
  'Each guest needs a name.': 'Jeder Gast braucht einen Namen.',
  'The name of a person is longer than {_a} characters.':
    'Der Name einer Person ist länger als {_a} Zeichen.',
  'The name of a guest is longer than {_a} characters.':
    'Der Name eines Gastes ist länger als {_a} Zeichen.',
  'A guest cannot have the name {_a}, as that is you.':
    'Ein Gast kann nicht {_a} heißen, denn das bist du.',
  'Somebody else has the name {_a}. Nobody could tell who has to pay.':
    'Jemand anderes heißt schon {_a}. Dann wüsste niemand, wer bezahlen muss.',
  'You can only enter numbers for yourself and your guests.':
    'Du kannst nur für dich und deine Gäste Zahlen eingeben.',
  'You have no wager with a guest of this name.':
    'Du hast keine Wette mit einem Gast, der so heißt.',
  'This is a wager already.': 'Das ist schon eine Wette.',
  'This is not a wager.': 'Das ist keine Wette.',
  'This is part of the wager. It cannot be deleted.':
    'Das gehört zur Wette. Es lässt sich nicht löschen.',
  'Others with an account take part, so you cannot decide this alone.':
    'Andere mit einem Konto machen mit, deshalb kannst du das nicht allein entscheiden.',
  'This waits for people. It has to start or end first.':
    'Hier fehlen noch Leute. Zuerst muss die Wette beginnen oder enden.',
  'This has started or ended in the meantime. Nothing was saved.':
    'Das hat inzwischen begonnen oder ist beendet. Es wurde nichts gespeichert.',
  'At least two people have to be ready.': 'Mindestens zwei Personen müssen bereit sein.',
  'This round cannot be cancelled.': 'Diese Wette lässt sich nicht abbrechen.',
  'There is no such round.': 'Diese Wette gibt es nicht.',
  'The payments of this wager have changed in the meantime. This change was not saved.':
    'Die Zahlungen dieser Wette haben sich inzwischen geändert. Diese Änderung wurde nicht gespeichert.',

  // Invitations
  'This person answers for themselves.': 'Diese Person antwortet selbst.',
  'It is not known how to invite this person.':
    'Es fehlt, wie diese Person eingeladen werden soll.',
  'It is not known what you expect.': 'Deine Zahlen fehlen.',
  'This invitation does not work any more.': 'Diese Einladung funktioniert nicht mehr.',
  'You can give 20 invitations a day, renewed ones included. Try again tomorrow.':
    'Du kannst 20 Einladungen am Tag verschicken, erneuerte mitgezählt. Versuche es morgen noch einmal.',
  'Nobody has this username.': 'Diesen Benutzernamen hat niemand.',
  'Nobody has the username {_a}.': 'Den Benutzernamen {_a} hat niemand.',
  'You have typed 20 usernames today that nobody has. Try again tomorrow, or invite with a link.':
    'Du hast heute 20 Benutzernamen eingegeben, die niemand hat. Versuche es morgen noch einmal, oder lade mit einem Link ein.',
  'You take part already.': 'Du machst schon mit.',
  'This link is for your guest. Send it to them.':
    'Dieser Link ist für deinen Gast. Schick ihn weiter.',

  // The result
  'There is a result already. Remove it first.': 'Es gibt schon ein Ergebnis. Entferne es zuerst.',
  'The day of the result is not a date.': 'Der Tag des Ergebnisses ist kein Datum.',
  'The day of the result is in the future.': 'Der Tag des Ergebnisses liegt in der Zukunft.',
  'The day of the result is over, but its end is missing.':
    'Der Tag des Ergebnisses ist vorbei, aber sein Ende fehlt.',
  'The day of the result and its end do not fit together.':
    'Der Tag des Ergebnisses und sein Ende passen nicht zusammen.',

  // Questions to all
  'It is not known what you propose.': 'Es fehlt, was du vorschlägst.',
  'This is the result already.': 'Das ist schon das Ergebnis.',
  'Say whether you agree.': 'Sag, ob du zustimmst.',
  'You can change the text without asking anybody.':
    'Du kannst den Text ändern, ohne jemanden zu fragen.',
  'It is not known what you have seen.': 'Es fehlt, welchen Stand du gesehen hast.',
  'The outcomes stay the same, only their names can change.':
    'Die Antworten bleiben gleich, nur ihre Namen können sich ändern.',
  'This is the text already.': 'Das ist schon der Text.',
  'Somebody has said what happened. First all have to agree about that.':
    'Jemand hat gesagt, was passiert ist. Zuerst müssen sich alle darüber einig sein.',
  'It is proposed to cancel a round. First that has to be decided.':
    'Es ist vorgeschlagen, die Wette abzubrechen. Zuerst muss das entschieden werden.',
  'It is proposed to change the text. First that has to be decided.':
    'Es ist vorgeschlagen, den Text zu ändern. Zuerst muss das entschieden werden.',
  'There is a public link already.': 'Es gibt schon einen öffentlichen Link.',
  'The notes of others cannot be public.': 'Die Notizen von anderen können nicht öffentlich sein.',
  'It is proposed who sees the wager. First that has to be decided.':
    'Es ist vorgeschlagen, wer die Wette sieht. Zuerst muss das entschieden werden.',
  'This was decided, withdrawn or replaced in the meantime. Nothing was changed.':
    'Das wurde inzwischen entschieden, zurückgezogen oder ersetzt. Es wurde nichts geändert.',

  // Groups
  '{_a} is in the group already.': '{_a} ist schon in der Gruppe.',
  '{_a} is invited already.': '{_a} ist schon eingeladen.',
  'The name is longer than {_a} characters.': 'Der Name ist länger als {_a} Zeichen.',
  'The group does not see this wager.': 'Die Gruppe sieht diese Wette nicht.',
  'The group sees this wager already.': 'Die Gruppe sieht diese Wette schon.',
  'This group does not exist, or you are not in it.':
    'Diese Gruppe gibt es nicht, oder du bist nicht darin.',
  'The others have not agreed that this group sees the wager. Make a copy to share your own numbers.':
    'Die anderen haben nicht zugestimmt, dass diese Gruppe die Wette sieht. Mach eine Kopie, um deine eigenen Zahlen zu teilen.',
  'Only an admin of the group can do this.': 'Das kann nur, wer die Gruppe verwaltet.',
  'This person is not in the group.': 'Diese Person ist nicht in der Gruppe.',
  'This group has 100 members already. That is the most.':
    'Diese Gruppe hat schon 100 Mitglieder. Mehr geht nicht.',
  'You are in 50 groups already. That is the most.':
    'Du bist schon in 50 Gruppen. Mehr geht nicht.',
  'There were 12 mails to this address within a day. Use the last one, or try again tomorrow.':
    'An diese Adresse gingen innerhalb eines Tages 12 Mails. Nimm die letzte oder versuche es morgen wieder.',
  'You have sent enough mails for today. Send the link yourself, for example in a chat.':
    'Du hast für heute genug Mails verschickt. Schick den Link selbst, zum Beispiel in einem Chat.',
  'This address has got enough mails for today. Send the link yourself, for example in a chat.':
    'Diese Adresse hat für heute genug Mails bekommen. Schick den Link selbst, zum Beispiel in einem Chat.',
  'This person wants no mails from here. Send them the link yourself.':
    'Diese Person möchte keine Mails von hier. Schick ihr den Link selbst.',
  'This browser cannot get notifications from here.':
    'Dieser Browser kann von hier keine Benachrichtigungen bekommen.',
} as const

export default server
