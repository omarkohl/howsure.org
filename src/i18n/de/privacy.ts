/** What the server stores, and who can read it */
const privacy = {
  'Do I need an account?': 'Brauche ich ein Konto?',
  'No. The wager calculator and “How sure are you?” work without one. What you enter there stays in your browser, and a link that you share holds everything itself.':
    'Nein. Der Wettrechner und „Wie sicher bist du?“ gehen ohne. Was du dort eingibst, bleibt in deinem Browser, und ein Link, den du teilst, enthält selbst alles.',
  'What is an account for?': 'Wofür ist ein Konto gut?',
  'It keeps your predictions and wagers, for all your devices. You can change your mind as often as you like, and see later how good your predictions were. You can also bet with others who have an account: everybody enters their own numbers.':
    'Es speichert deine Vorhersagen und Wetten für alle deine Geräte. Du kannst deine Meinung ändern, so oft du willst, und später sehen, wie gut deine Vorhersagen waren. Du kannst auch mit anderen wetten, die ein Konto haben: Alle geben ihre eigenen Zahlen ein.',
  'What does it cost?': 'Was kostet es?',
  'Nothing. There are no ads either.': 'Nichts. Es gibt auch keine Werbung.',
  'Who can read what I save?': 'Wer kann lesen, was ich speichere?',
  'Predictions: only you. Wagers with people who have an account: they too, as the next answer says. Being in a group with somebody shows them none of it, unless it is shared with the group. And whoever runs this site can read all of it. So do not write down what they must not know.':
    'Vorhersagen: nur du. Wetten mit Leuten, die ein Konto haben: sie auch, wie die nächste Antwort sagt. Wer mit dir in einer Gruppe ist, sieht nichts davon, außer es ist mit der Gruppe geteilt. Und wer diese Website betreibt, kann alles lesen. Schreib also nichts auf, was dort niemand wissen darf.',
  'What do the others in a wager see?': 'Was sehen die anderen in einer Wette?',
  'Somebody whose name you only type gets no mail and sees nothing.':
    'Wessen Namen du nur eintippst, bekommt keine Mail und sieht nichts.',
  'Whoever opens the link of an invitation sees your name and username. After a login they see what the wager is about, who takes part and who else is invited, but no numbers and amounts.':
    'Wer den Link einer Einladung öffnet, sieht deinen Namen und Benutzernamen. Nach dem Anmelden steht dort, worum es bei der Wette geht, wer mitmacht und wer noch eingeladen ist, aber keine Zahlen und Beträge.',
  'Whoever opens the link of a guest and logs in sees all wagers of yours with that guest: what they are about, when they were made, who takes part, and the numbers and amounts that you have typed for the guest.':
    'Wer den Link eines Gasts öffnet und sich anmeldet, sieht alle deine Wetten mit diesem Gast: worum es geht, wann sie abgeschlossen wurden, wer mitmacht, und die Zahlen und Beträge, die du für den Gast eingetippt hast.',
  'All who take part see whom you have invited, by the username or name that you have typed, and who does not want to take part.':
    'Alle Beteiligten sehen, wen du eingeladen hast, mit dem Benutzernamen oder Namen, den du eingetippt hast, und wer nicht mitmachen möchte.',
  'Until a wager starts, the others see only whether you have answered. After that, all who take part see the numbers, the amount and the note of your answer, and that stays so.':
    'Bis eine Wette beginnt, sehen die anderen nur, ob du geantwortet hast. Danach sehen alle Beteiligten die Zahlen, den Betrag und die Notiz deiner Antwort, und das bleibt so.',
  'If somebody proposes a result, to cancel the wager, to change the text of a wager, or which groups see it, all who take part see who does it, what they propose, and who agrees, does not agree or has not answered. Whoever does not answer for 7 days agrees, except to cancel the wager.':
    'Wenn jemand ein Ergebnis, einen Abbruch, einen anderen Text oder andere Gruppen für eine Wette vorschlägt, sehen alle Beteiligten, wer das ist, was der Vorschlag ist und wer zustimmt, nicht zustimmt oder noch nicht geantwortet hat. Wer 7 Tage lang nicht antwortet, stimmt zu, außer beim Abbruch.',
  'When all have agreed to another text, everybody in the wager goes on seeing the earlier ones, also those who join later. What you changed before somebody else had joined, nobody sees.':
    'Wenn alle einem anderen Text zugestimmt haben, sehen alle in der Wette weiterhin die früheren, auch wer später dazukommt. Was du geändert hast, bevor jemand anders dabei war, sieht niemand.',
  'Nobody sees the numbers and notes that you saved for yourself, before or after it, unless you share them with a group. If you make your own copy of a wager, the others in it do not see that, or what is in it. Only the groups with which you share your numbers do, also what you add there. If you leave a wager, the others in it see that you have left.':
    'Niemand sieht die Zahlen und Notizen, die du davor oder danach für dich gespeichert hast, außer du teilst sie mit einer Gruppe. Wenn du eine eigene Kopie einer Wette machst, sehen die anderen darin weder das noch den Inhalt. Das sehen nur die Gruppen, mit denen du deine Zahlen teilst, auch was du dort hinzufügst. Wenn du eine Wette verlässt, sehen die anderen darin das.',
  'Nobody sees your email address.': 'Niemand sieht deine E-Mail-Adresse.',
  'Your name and your picture are only for people who are in a group with you, or were in a wager with you that has started. Everybody else sees your username, for example in an invitation.':
    'Deinen Namen und dein Bild sehen nur Leute, die mit dir in einer Gruppe sind oder mit dir in einer Wette waren, die begonnen hat. Alle anderen sehen deinen Benutzernamen, zum Beispiel in einer Einladung.',
  'If you invite somebody by email address or username, the site does not tell you whether they have an account. Nor does it tell people that you have blocked them.':
    'Wenn du jemanden mit E-Mail-Adresse oder Benutzernamen einlädst, sagt dir die Website nicht, ob die Person ein Konto hat. Sie sagt auch niemandem, dass du ihn blockiert hast.',
  'What do the others in a group see?': 'Was sehen die anderen in einer Gruppe?',
  'Your name and username, whether you are an admin, and the order in which people have joined. Whoever has the link of the group, or is invited by an admin, sees its name and who is in it after a login. The admins see who is invited and has not joined. Nothing of your predictions and wagers, unless it is shared with the group. All who are in the group, now or later, see what is shared:':
    'Deinen Namen und Benutzernamen, ob du die Gruppe verwaltest und in welcher Reihenfolge alle beigetreten sind. Wer den Link der Gruppe hat oder eingeladen ist, sieht nach dem Anmelden ihren Namen und wer dabei ist. Wer die Gruppe verwaltet, sieht, wer eingeladen und nicht beigetreten ist. Von deinen Vorhersagen und Wetten nichts, außer es ist mit der Gruppe geteilt. Alle, die jetzt oder später in der Gruppe sind, sehen, was geteilt ist:',
  'A prediction, if you share it: the question, all your numbers with their notes and times, also those that you add later, those of a wager, and those of a wager that never started, and the result. If it is part of a wager, they see nothing of the wager and of the others in it.':
    'Eine Vorhersage, wenn du sie teilst: die Frage, alle deine Zahlen mit ihren Notizen und Zeiten, auch die, die du später hinzufügst, die einer Wette und die einer Wette, die nie begonnen hat, und das Ergebnis. Wenn sie Teil einer Wette ist, sehen sie nichts von der Wette und den anderen darin.',
  'If you delete one of these numbers, they see that there was one and from when, but not what it was. If you take the prediction back or delete it, they see that you have withdrawn one and when, but not which one.':
    'Wenn du eine dieser Zahlen löschst, sehen sie, dass es eine gab und von wann, aber nicht welche. Wenn du die Vorhersage zurückziehst oder löschst, sehen sie, dass du eine zurückgezogen hast und wann, aber nicht welche.',
  'The device of somebody who has opened it before keeps a copy, until they use this app there again with a connection. The same is true after you leave the group.':
    'Auf dem Gerät von jemandem, der sie vorher geöffnet hat, bleibt eine Kopie, bis die App dort wieder mit Verbindung benutzt wird. Dasselbe gilt, nachdem du die Gruppe verlassen hast.',
  'A wager, if everybody in it agrees: all who take part and guests with their numbers, amounts and notes, the result, who does not agree to it, and who has paid. If its text changes after that, they go on seeing the earlier one. You see its groups, their names and how many people are in them, before you join. Before the start, they see what it is about and who has made it, but no numbers. The groups of a wager change only if everybody in it agrees.':
    'Eine Wette, wenn alle darin zustimmen: alle Beteiligten und Gäste mit ihren Zahlen, Beträgen und Notizen, das Ergebnis, wer ihm nicht zustimmt und wer bezahlt hat. Wenn sich ihr Text danach ändert, sehen sie weiterhin auch den früheren. Bevor du mitmachst, siehst du ihre Gruppen, deren Namen und wie viele Leute darin sind. Vor dem Beginn sehen sie, worum es geht und wer die Wette angelegt hat, aber keine Zahlen. Die Gruppen einer Wette ändern sich nur, wenn alle darin zustimmen.',
  'Your average scores in the rankings, and how many results they are made of. They use only what is shared with the group, so you are in them without a score if you share nothing.':
    'Deine durchschnittlichen Punkte in den Ranglisten und auf wie vielen Ergebnissen sie beruhen. Sie benutzen nur, was mit der Gruppe geteilt ist; wenn du nichts teilst, stehst du dort ohne Punkte.',
  'If you leave the group, your predictions are gone from it. A wager stays there if somebody else in it is in the group.':
    'Wenn du die Gruppe verlässt, verschwinden deine Vorhersagen daraus. Eine Wette bleibt dort, wenn jemand anders darin in der Gruppe ist.',
  'Somebody whom you have blocked can be in the same group. You see each other there.':
    'Wen du blockiert hast, kann in derselben Gruppe sein. Dort seht ihr einander.',
  'What does the server store?': 'Was speichert der Server?',
  'Your email address, your username, your name and your picture if you give them, your language, your last stakes and how you like to use the app, and what you save: predictions with all their numbers and notes, wagers with names and stakes, and the results, with the time of each. If it had to wait for a connection, that is also when you made it, as your device says. That time counts, and both are shown. It stays until you delete it. A wager that others with an account have joined can only go with all of the accounts.':
    'Deine E-Mail-Adresse, deinen Benutzernamen, deinen Namen und dein Bild, wenn du sie angibst, deine Sprache, deinen letzten Einsatz und wie du die App gern benutzt, und was du speicherst: Vorhersagen mit allen Zahlen und Notizen, Wetten mit Namen und Einsatz, und die Ergebnisse, jeweils mit der Zeit. Wenn etwas auf eine Verbindung warten musste, auch, wann du es laut deinem Gerät gemacht hast. Diese Zeit zählt, und beide werden angezeigt. Es bleibt, bis du es löschst. Eine Wette, an der andere mit Konto beteiligt sind, verschwindet erst mit allen Konten.',
  'If you change your username, a code that is made from the old one, so that nobody can take it. It does not say whose it was, and stays for good.':
    'Wenn du deinen Benutzernamen änderst, einen Code, der aus dem alten gebildet ist, damit niemand ihn nehmen kann. Er sagt nicht, wem der Name gehörte, und bleibt für immer.',
  'Whom you invite: the username or the name that you type, with the link, and which account it was if there is one. An email address that you type there is not stored: only a code that is made from it, for 90 days, as there are limits for such mails. This goes with the wager. If somebody does not take part, or has not answered in time, that name stays with the claim until you close the message about it.':
    'Wen du einlädst: den Benutzernamen oder Namen, den du eintippst, mit dem Link, und welches Konto es war, falls es eins gibt. Eine E-Mail-Adresse, die du dort eintippst, wird nicht gespeichert: nur ein Code, der daraus gebildet ist, 90 Tage lang, denn für solche Mails gibt es Grenzen. Das verschwindet mit der Wette. Wenn jemand nicht mitmacht oder nicht rechtzeitig geantwortet hat, bleibt dieser Name bei der Aussage, bis du die Nachricht darüber schließt.',
  'Whether you agree to a proposed result, to cancel the wager, to another text or to a group that sees the wager, until that is decided or withdrawn. After that, only the result stays, when the wager was cancelled, the earlier texts, the groups that see the wager, and that you once did not agree to a result.':
    'Ob du einem vorgeschlagenen Ergebnis, einem Abbruch, einem anderen Text oder einer Gruppe, die die Wette sieht, zustimmst, bis das entschieden oder zurückgezogen ist. Danach bleiben nur das Ergebnis, wann die Wette abgebrochen wurde, die früheren Texte, die Gruppen, die die Wette sehen, und dass du einmal einem Ergebnis nicht zugestimmt hast.',
  'Who has to pay whom after a wager, and when somebody has marked it as received. The others in the wager see that. The site moves no money, and knows nothing about how you pay.':
    'Wer nach einer Wette wem etwas zahlen muss und wann es als erhalten vermerkt wurde. Die anderen in der Wette sehen das. Die Website bewegt kein Geld und weiß nicht, wie ihr bezahlt.',
  'Whom you have blocked, until you undo it or one of the two accounts is deleted.':
    'Wen du blockiert hast, bis du es rückgängig machst oder eines der beiden Konten gelöscht wird.',
  'Your groups: their names, who is in them and since when, who is an admin, the link to join, who is invited, what is shared with them since when, and when you have deleted or taken back something that was shared. When you leave, or an admin removes you, only wagers stay in which others of the group take part. With the last person the group is deleted.':
    'Deine Gruppen: ihre Namen, wer seit wann dabei ist, wer sie verwaltet, den Link zum Beitreten, wer eingeladen ist, was seit wann mit ihnen geteilt ist, und wann du etwas Geteiltes gelöscht oder zurückgezogen hast. Wenn du gehst oder entfernt wirst, bleiben nur Wetten, an denen andere aus der Gruppe beteiligt sind. Mit der letzten Person wird die Gruppe gelöscht.',
  'When each device that is logged in was last here. After 90 days without a visit it is logged out, and this is deleted.':
    'Wann jedes angemeldete Gerät zuletzt hier war. Nach 90 Tagen ohne Besuch wird es abgemeldet und das gelöscht.',
  'That it sent you a mail, and when: for a day if the mail had a code, for 90 days if it was a reminder, about an invitation, a proposed result or another question. If that is not decided by then, until it is. Whose invitation or proposal it was, and how many people you have invited, for a day.':
    'Dass er dir eine Mail geschickt hat und wann: einen Tag lang bei einer Mail mit Code, 90 Tage lang bei einer Erinnerung, einer Einladung, einem vorgeschlagenen Ergebnis oder einer anderen Frage. Wenn das bis dahin nicht entschieden ist, bis zur Entscheidung. Von wem die Einladung oder der Vorschlag war und wie viele Leute du eingeladen hast, einen Tag lang.',
  'If you ask for a mail but never log in, your address is deleted after a day.':
    'Wenn du eine Mail anforderst, dich aber nie anmeldest, wird deine Adresse nach einem Tag gelöscht.',
  'To limit the number of mails, the server also counts by IP address, but never stores that. What else is logged about visits is up to whoever runs this site.':
    'Um die Zahl der Mails zu begrenzen, zählt der Server auch nach IP-Adresse, speichert sie aber nie. Was sonst über Besuche aufgezeichnet wird, entscheidet, wer diese Website betreibt.',
  'Which mails do I get?': 'Welche Mails bekomme ich?',
  'A code when you log in, change your address or delete your account, and a notice to the old address after a change.':
    'Einen Code, wenn du dich anmeldest, deine Adresse änderst oder dein Konto löschst, und nach einer Änderung einen Hinweis an die alte Adresse.',
  'A reminder on the day on which you expect a result. It says the day, but not what you predicted.':
    'Eine Erinnerung an dem Tag, an dem du ein Ergebnis erwartest. Sie nennt den Tag, aber nicht, was du vorhergesagt hast.',
  'When somebody invites you to a wager or a group. It has their username, but not what it is about.':
    'Wenn dich jemand zu einer Wette oder in eine Gruppe einlädt. Darin steht der Benutzername der Person, aber nicht, worum es geht.',
  'When somebody proposes the result of a wager in which you take part, another text for it or who sees it, and a reminder after 5 days if you have not answered. They say who it was and whether 7 days without an answer count as a yes, but not what the wager is about.':
    'Wenn jemand für eine deiner Wetten ein Ergebnis, einen anderen Text oder andere Gruppen vorschlägt, und nach 5 Tagen eine Erinnerung, wenn du nicht geantwortet hast. Darin steht, wer es war und ob 7 Tage ohne Antwort als Ja zählen, aber nicht, worum es bei der Wette geht.',
  'If somebody else types your address, perhaps by mistake: their code, or a notice that your address has an account already. Nothing happens without the code from your mailbox.':
    'Wenn jemand anders deine Adresse eintippt, vielleicht aus Versehen: dessen Code oder einen Hinweis, dass es zu deiner Adresse schon ein Konto gibt. Ohne den Code aus deinem Postfach passiert nichts.',
  'Nothing else. You can turn reminders, mails about invitations, and mails about results and other questions off, each on their own, under “Account” or with the link in each of them, which works for 90 days. Mail providers can read these mails.':
    'Sonst nichts. Erinnerungen, Mails über Einladungen und Mails über Ergebnisse und andere Fragen kannst du einzeln ausschalten, unter „Konto“ oder mit dem Link in jeder davon, der 90 Tage gilt. Mail-Anbieter können diese Mails lesen.',
  'What stays on my device?': 'Was bleibt auf meinem Gerät?',
  'While you are logged in, the browser keeps your names, a copy of what is open and of everything that you have opened, to use it without a connection, and what you have typed but not saved, or saved without a connection. That includes what others share with your groups, until your browser hears that they do not any more. Whoever can use this browser can read it, also long after your last visit.':
    'Solange du angemeldet bist, behält der Browser deine Namen, eine Kopie von allem, was offen ist oder was du geöffnet hast, damit es ohne Verbindung geht, und was du eingetippt, aber nicht gespeichert oder ohne Verbindung gespeichert hast. Dazu gehört, was andere mit deinen Gruppen teilen, bis dein Browser erfährt, dass sie es nicht mehr tun. Wer diesen Browser benutzen kann, kann es lesen, auch lange nach deinem letzten Besuch.',
  '{logOut} deletes all of that. Only settings stay, such as the language and the last stakes.':
    '{logOut} löscht das alles. Nur Einstellungen bleiben, zum Beispiel die Sprache und der letzte Einsatz.',
  '{logOut} does the same here. The other devices delete their copies as soon as somebody opens the site there with a connection. Your names and what was typed there but has not reached the server stay, the text hidden, until you log out there.':
    '{logOut} macht hier dasselbe. Die anderen Geräte löschen ihre Kopien, sobald jemand die Website dort mit Verbindung öffnet. Deine Namen und was dort eingetippt, aber nicht beim Server angekommen ist, bleiben, der Text verborgen, bis du dich dort abmeldest.',
  'The only cookie keeps you logged in.': 'Das einzige Cookie hält dich angemeldet.',
  'What if I lose my mailbox?': 'Was, wenn ich mein Postfach verliere?',
  'Change your address under “Account” before you lose it: that needs a code from the present mailbox and one from the new one, so that nobody can take over your account with a device of yours. Without the mailbox, only whoever runs this site can help.':
    'Ändere deine Adresse unter „Konto“, bevor du es verlierst: Dafür brauchst du einen Code aus dem jetzigen Postfach und einen aus dem neuen, damit niemand mit einem deiner Geräte dein Konto übernehmen kann. Ohne das Postfach kann nur helfen, wer diese Website betreibt.',
  'Can I take my data with me, or delete it?': 'Kann ich meine Daten mitnehmen oder löschen?',
  'Both, under “Account”. You can download one file with everything. If you delete the account, the server deletes everything in it at once, and nobody can bring it back. Only this stays for longer:':
    'Beides, unter „Konto“. Du kannst eine Datei mit allem herunterladen. Wenn du das Konto löschst, löscht der Server sofort alles darin, und niemand kann es zurückholen. Nur das bleibt länger:',
  'A group goes on without you. If you were its only admin, whoever has been in it for the longest time becomes admin.':
    'Eine Gruppe besteht ohne dich weiter. Wenn nur du sie verwaltet hast, übernimmt das, wer am längsten dabei ist.',
  'A wager that others with an account take part in belongs to them too. They keep it with your numbers and amount, but without your name and notes. If it has not started, your numbers go.':
    'Eine Wette, an der andere mit Konto beteiligt sind, gehört auch ihnen. Sie behalten sie mit deinen Zahlen und deinem Betrag, aber ohne deinen Namen und deine Notizen. Wenn sie noch nicht begonnen hat, verschwinden deine Zahlen.',
  'If somebody has typed your username to invite you, and you have not joined, they see what they have typed until the wager starts or ends.':
    'Wenn jemand deinen Benutzernamen eingetippt hat, um dich einzuladen, und du nicht beigetreten bist, sieht die Person das Eingetippte, bis die Wette beginnt oder endet.',
  'Nobody can take your username again, nor an earlier one of yours, so that nobody is mistaken for you. For that, the server keeps a code that is made from each name, for good, but not whose it was. The name cannot be read from it. Somebody who has the data can only try out names, and see whether somebody has had one.':
    'Niemand kann deinen Benutzernamen oder einen früheren von dir noch einmal nehmen, damit niemand mit dir verwechselt wird. Dafür behält der Server für immer einen Code, der aus jedem Namen gebildet ist, aber nicht, wem er gehörte. Der Name lässt sich daraus nicht lesen. Wer die Daten hat, kann nur Namen ausprobieren und sehen, ob jemand sie hatte.',
  'For a day, a code that is made from your address. With it the server counts the mails that you have got or caused, and the people you have invited, as there are limits. Your address cannot be read from it. If you have refused invitations by mail for an address, such a code of it stays, or nobody would know. Whoever runs this site could find out with that code whether an address is one of these, but not read the address.':
    'Einen Tag lang ein Code, der aus deiner Adresse gebildet ist. Damit zählt der Server die Mails, die du bekommen oder ausgelöst hast, und die Leute, die du eingeladen hast, denn dafür gibt es Grenzen. Deine Adresse lässt sich daraus nicht lesen. Wenn du für eine Adresse Einladungen per Mail abgelehnt hast, bleibt ein solcher Code davon, sonst wüsste es niemand mehr. Wer diese Website betreibt, könnte damit herausfinden, ob eine bestimmte Adresse dabei ist, sie aber nicht ablesen.',
  'The backups of this site, until whoever runs it deletes them.':
    'Die Sicherungskopien dieser Website, bis sie gelöscht werden.',
  'The devices of others can hold copies with your name, numbers and notes. These are brought up to date, or deleted, when they use this app there again with a connection. A logout deletes all of them.':
    'Auf Geräten von anderen können Kopien mit deinem Namen, deinen Zahlen und Notizen liegen. Sie werden aktualisiert oder gelöscht, wenn die App dort wieder mit Verbindung benutzt wird. Beim Abmelden werden alle gelöscht.',
  'What is on your other devices, as after “Log out on all devices”. To delete it there too, log out on each of them.':
    'Was auf deinen anderen Geräten ist, wie nach „Auf allen Geräten abmelden“. Um es auch dort zu löschen, melde dich auf jedem ab.',
  'Who else hears of my visit?': 'Wer erfährt noch von meinem Besuch?',
  'This site counts its visits with {counter}. It learns which kind of page you open, but never which prediction. It also learns which site you come from, how wide your screen is, your browser and your country.':
    'Diese Website zählt ihre Besuche mit {counter}. Dort kommt an, welche Art von Seite du öffnest, aber nie welche Vorhersage, außerdem, von welcher Website du kommst, wie breit dein Bildschirm ist, dein Browser und dein Land.',
  'This site does not count its visits.': 'Diese Website zählt ihre Besuche nicht.',
} as const

export default privacy
