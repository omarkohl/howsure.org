/** Account, groups, statistics, payments, login, and saving a wager of the calculator */
const account = {
  // Account
  'Your name is {name} now.': 'Dein Name ist jetzt {name}.',
  'You have no name now, only your username.':
    'Du hast jetzt keinen Namen mehr, nur deinen Benutzernamen.',
  'Site admin': 'Website-Admin',
  'You cannot change something here without it.': 'Ohne sie kannst du hier nichts ändern.',
  'New accounts': 'Neue Konten',
  'In total': 'Insgesamt',
  'How much the site is used': 'Wie viel die Website benutzt wird',
  '{active} of {accounts} accounts were here in the last 30 days and are still logged in.':
    '{active} von {accounts} Konten waren in den letzten 30 Tagen hier und sind noch angemeldet.',
  'Accepted invitations to wagers: {count}': 'Angenommene Einladungen zu Wetten: {count}',
  'Accounts in two or more wagers: {count}': 'Konten mit zwei oder mehr Wetten: {count}',
  'What was made in each month': 'Was in jedem Monat dazugekommen ist',
  Month: 'Monat',
  'What was deleted does not count any more, also not in earlier months.':
    'Was gelöscht wurde, zählt nicht mehr, auch nicht in früheren Monaten.',
  '{username} logs in with {email} now, and is logged out on all devices.':
    '{username} meldet sich jetzt mit {email} an und ist auf allen Geräten abgemeldet.',
  'The notice to the old address has not gone out yet.':
    'Die Nachricht an die alte Adresse ist noch nicht verschickt.',
  'Somebody has lost their mailbox': 'Jemand hat das Postfach verloren',
  '{username} gets the address {email}.': '{username} bekommt die Adresse {email}.',
  'Whoever has the new address gets the whole account, with all private predictions. First make sure who is asking, and that the address is right: let them write to you from it, and call them.':
    'Wer die neue Adresse hat, bekommt das ganze Konto, mit allen privaten Vorhersagen. Prüfe zuerst, wer fragt und ob die Adresse stimmt: Lass dir von dort schreiben, und ruf die Person an.',
  'We send a code to your own address. After the change, the old address gets a notice, if it still works.':
    'Wir schicken einen Code an deine eigene Adresse. Nach der Änderung bekommt die alte Adresse eine Nachricht, falls sie noch funktioniert.',
  '{username} is an admin of this group now.': '{username} ist jetzt Admin dieser Gruppe.',
  'The admins of a group do not answer': 'Die Admins einer Gruppe antworten nicht',
  'Make another member an admin. Ask them for the address of the page of the group.':
    'Mach ein anderes Mitglied zum Admin. Frag es nach der Adresse der Seite der Gruppe.',
  'Address of the group': 'Adresse der Gruppe',
  'Username of the member': 'Benutzername des Mitglieds',
  'Your username is {username} now.': 'Dein Benutzername ist jetzt {username}.',
  'Your address is changed. From now on, the mails to log in go to {address}. Your other devices are logged out.':
    'Deine Adresse ist geändert. Ab jetzt gehen die Mails zum Anmelden an {address}. Deine anderen Geräte sind abgemeldet.',
  'Delete account': 'Konto löschen',
  'You cannot delete the account without it.': 'Ohne sie kannst du das Konto nicht löschen.',
  'You cannot change something here, or log out, without it.':
    'Ohne sie kannst du hier nichts ändern und dich nicht abmelden.',
  'Name, shown instead of your username': 'Name, steht statt deines Benutzernamens da',
  'None yet': 'Noch keiner',
  'None yet.': 'Noch keiner.',
  'Change name': 'Namen ändern',
  Change: 'Ändern',
  'Add name': 'Namen hinzufügen',
  Add: 'Hinzufügen',
  'Username, nobody else has the same one': 'Benutzername, den hat sonst niemand',
  'Change username': 'Benutzernamen ändern',
  'Choose one': 'Auswählen',
  'Email address, only you see it': 'E-Mail-Adresse, die siehst nur du',
  'Change email address': 'E-Mail-Adresse ändern',
  Mails: 'Mails',
  'Logging out deletes this.': 'Beim Abmelden wird das gelöscht.',
  'Your data': 'Deine Daten',
  'One file with everything that this site has stored about you.':
    'Eine Datei mit allem, was diese Website über dich gespeichert hat.',
  'Send me a mail when the day has come on which I expect a result, one for each prediction or wager':
    'Schick mir eine Mail an dem Tag, an dem ich ein Ergebnis erwarte, eine je Vorhersage oder Wette',
  'You get a mail when a result is expected.':
    'Du bekommst eine Mail, wenn ein Ergebnis erwartet wird.',
  'You get no mails about expected results any more.':
    'Du bekommst keine Mails über erwartete Ergebnisse mehr.',
  'Send me a mail when somebody invites me to a wager':
    'Schick mir eine Mail, wenn mich jemand zu einer Wette einlädt',
  'You get a mail when somebody invites you.': 'Du bekommst eine Mail, wenn dich jemand einlädt.',
  'You get no mails about invitations any more. Your start page still shows them.':
    'Du bekommst keine Mails über Einladungen mehr. Deine Startseite zeigt sie weiterhin.',
  'Send me a mail when somebody proposes the result of a wager in which I take part, another text for it or who sees it, and a reminder if I do not answer':
    'Schick mir eine Mail, wenn jemand für eine meiner Wetten ein Ergebnis, einen anderen Text oder andere Gruppen vorschlägt, und eine Erinnerung, wenn ich nicht antworte',
  'You get a mail when somebody proposes a result or asks something else about a wager.':
    'Du bekommst eine Mail, wenn jemand ein Ergebnis vorschlägt oder etwas anderes zu einer Wette fragt.',
  'You get no mails about results and other questions any more. Your start page still shows them. If you do not answer for 7 days, that can count as a yes.':
    'Du bekommst keine Mails über Ergebnisse und andere Fragen mehr. Deine Startseite zeigt sie weiterhin. Wenn du 7 Tage lang nicht antwortest, kann das als Ja zählen.',

  // Blocked people
  'Say whom you want to block.': 'Sag, wen du blockieren möchtest.',
  '{username} is blocked.': '{username} ist blockiert.',
  '{username} is not blocked any more.': '{username} ist nicht mehr blockiert.',
  'Blocked people': 'Blockierte Leute',
  'Their invitations do not appear on your start page, and you get no mails about them. They do not notice. Wagers that you have together go on as before, also with mails and notifications, and a link that they send you still works.':
    'Ihre Einladungen stehen nicht auf deiner Startseite, und du bekommst keine Mails darüber. Sie merken das nicht. Gemeinsame Wetten laufen weiter wie bisher, auch mit Mails und Benachrichtigungen, und ein Link, den sie dir schicken, gilt noch.',
  'You have blocked nobody.': 'Du hast niemanden blockiert.',
  Blocked: 'Blockiert',
  'Unblock {username}': '{username} nicht mehr blockieren',
  Unblock: 'Nicht mehr blockieren',
  'Username to block': 'Benutzername zum Blockieren',

  // Statistics
  'Do things happen as often as you say?': 'Passiert es so oft, wie du sagst?',
  'Do things happen as often as {name} says?': 'Passiert es so oft, wie {name} sagt?',
  'Does {name} get better?': 'Wird {name} besser?',
  'The numbers are spread out too much to tell yet. This needs at least three results with similar numbers.':
    'Die Zahlen liegen noch zu weit auseinander. Dafür braucht es mindestens drei Ergebnisse mit ähnlichen Zahlen.',
  'On the line, things called 70% likely happened 70% of the time. Below it, they happened less often than that, above it more often.':
    'Auf der Linie ist das, was mit 70 % bewertet wurde, in 70 % der Fälle passiert. Darunter ist es seltener passiert, darüber öfter.',
  'What was said against what happened. The table below has the same numbers.':
    'Was gesagt wurde und was passiert ist. Die Tabelle darunter hat dieselben Zahlen.',
  Said: 'Gesagt',
  'It happened': 'Es ist passiert',
  'What was said against what happened': 'Was gesagt wurde und was passiert ist',
  'On average': 'Im Schnitt',
  Happened: 'Passiert',
  'With two outcomes, “Yes 8%” counts as “No 92%”.':
    'Bei zwei Antworten zählt „Ja 8 %“ als „Nein 92 %“.',
  'If you changed your mind, each number counts for as long as you kept it.':
    'Wenn du deine Meinung geändert hast, zählt jede Zahl so lange, wie du bei ihr geblieben bist.',
  'Groups with fewer than 3 results are left out.':
    'Bereiche mit weniger als 3 Ergebnissen fehlen.',
  'Do you get better?': 'Wirst du besser?',
  'The higher, the better: 0 is perfect. The results are in the order in which they were known.':
    'Je höher, desto besser: 0 ist perfekt. Die Ergebnisse stehen in der Reihenfolge, in der sie bekannt wurden.',
  'The scores, one result after the other. The table with the same wagers and predictions has the numbers.':
    'Die Punkte, ein Ergebnis nach dem anderen. Die Tabelle mit denselben Wetten und Vorhersagen hat die Zahlen.',
  '{claim}{day} · average {value}': '{claim}{day} · Durchschnitt {value}',
  'one result': 'ein Ergebnis',
  'average of the last {WINDOW}': 'Durchschnitt der letzten {WINDOW}',
  'blind guess: {value}': 'blind geraten: {value}',
  'Nothing is finished yet. As soon as one of your predictions has a result, you see here how good it was.':
    'Noch ist nichts beendet. Sobald eine deiner Vorhersagen ein Ergebnis hat, siehst du hier, wie gut sie war.',
  'With fewer than {n}, the numbers still say more about luck than about skill.':
    'Bei weniger als {n} sagen die Zahlen noch mehr über Glück als über Können.',
  'There is no score: these results were known before your first number, or your numbers count in your own copy.':
    'Es gibt keine Punkte: Diese Ergebnisse waren vor deiner ersten Zahl bekannt, oder deine Zahlen zählen in deiner eigenen Kopie.',
  'Average score': 'Punkte im Schnitt',
  'Lead over a blind guess': 'Vorsprung vor blindem Raten',
  '100% is perfect, 0% is as good as guessing.': '100 % ist perfekt, 0 % ist so gut wie geraten.',
  'Your favorite happened': 'Dein Favorit ist eingetreten',
  'The favorite happened': 'Der Favorit ist eingetreten',
  '{right} of {claims} times. It got {percent} on average.':
    '{right} von {claims} Mal. Im Schnitt bekam er {percent}.',
  '{right} of {claims} times. You gave it {percent} on average.':
    '{right} von {claims} Mal. Du hast ihm im Schnitt {percent} gegeben.',
  'There never was one: the most likely outcomes were equally likely.':
    'Es gab nie einen: Die wahrscheinlichsten Antworten waren gleich wahrscheinlich.',
  'Changing your mind': 'Wenn du deine Meinung änderst',
  'The scores of your first and of your last numbers, for the {n} claims that you updated.': {
    one: 'Die Punkte deiner ersten und deiner letzten Zahlen, für die eine Aussage, bei der du sie geändert hast.',
    other:
      'Die Punkte deiner ersten und deiner letzten Zahlen, für die {n} Aussagen, bei denen du sie geändert hast.',
  },
  'Update your numbers when you learn something new. Then you see here whether that helps.':
    'Ändere deine Zahlen, wenn du etwas Neues erfährst. Dann siehst du hier, ob das hilft.',
  'The score is the Brier score: 0 is perfect, 2 is the worst.':
    'Die Punkte sind der Brier-Score: 0 ist perfekt, 2 ist am schlechtesten.',
  'In each claim, a number counts for as long as you kept it.':
    'In jeder Aussage zählt eine Zahl so lange, wie du bei ihr geblieben bist.',
  'A blind guess gives every outcome the same probability.':
    'Blind raten heißt, allen Antworten dieselbe Wahrscheinlichkeit zu geben.',
  'You are a bit too sure.': 'Du bist dir etwas zu sicher.',
  '{name} is a bit too sure.': '{name} ist sich etwas zu sicher.',
  '{name} could be more sure.': '{name} könnte sich sicherer sein.',
  'You could be more sure.': 'Du könntest dir sicherer sein.',
  'That fits well.': 'Das passt gut.',
  'It made no difference.': 'Es machte keinen Unterschied.',
  'It helped.': 'Es hat geholfen.',
  'It did not help.': 'Es hat nicht geholfen.',
  'Your best calls': 'Deine besten Vorhersagen',
  'The best calls': 'Die besten Vorhersagen',
  'The biggest surprises': 'Die größten Überraschungen',
  'Your biggest surprises': 'Deine größten Überraschungen',
  'What the wagers brought': 'Was die Wetten gebracht haben',
  'Wins, losses and the balance': 'Gewinne, Verluste und der Saldo',
  Balance: 'Saldo',
  Won: 'Gewonnen',
  Lost: 'Verloren',
  'The same as a blind guess.': 'So gut wie blind geraten.',
  'Better than a blind guess, which gets {guess}.': 'Besser als blind geraten, das ergibt {guess}.',
  'Worse than a blind guess, which gets {guess}.':
    'Schlechter als blind geraten, das ergibt {guess}.',

  // Mail address, login and deletion
  'You cannot change the address without it.': 'Ohne sie kannst du die Adresse nicht ändern.',
  'Checking…': 'Wird geprüft…',
  'Change address': 'Adresse ändern',
  'Send again or change the address': 'Noch einmal senden oder die Adresse ändern',
  'We send a code to your present address, then one to the new address. Nothing changes until you have entered both here.':
    'Wir schicken einen Code an deine jetzige Adresse und danach einen an die neue. Bis du beide hier eingegeben hast, ändert sich nichts.',
  'First the code from your present address. Then we send one to the new address.':
    'Zuerst der Code von deiner jetzigen Adresse. Danach schicken wir einen an die neue.',
  'Now the code from your new address.': 'Jetzt der Code von deiner neuen Adresse.',
  'New email address': 'Neue E-Mail-Adresse',
  'Send code': 'Code senden',
  'You cannot change the name without it.': 'Ohne sie kannst du den Namen nicht ändern.',
  Code: 'Code',
  'We sent a mail to {address}.': 'Wir haben eine Mail an {address} geschickt.',
  'Enter the 6 digits, or open the link in it.': 'Gib die 6 Ziffern ein oder öffne den Link darin.',
  'Enter the 6 digits.': 'Gib die 6 Ziffern ein.',
  'Enter the 6 digits from the mail.': 'Gib die 6 Ziffern aus der Mail ein.',
  'It can take a minute; look in the spam folder too.':
    'Es kann eine Minute dauern; schau auch im Spam-Ordner nach.',
  'This deletes your username, your email address, and all your predictions and wagers, also those with guests. It happens at once, and nobody can bring them back. A wager that others with an account take part in stays for them, without your name and notes. Your numbers stay in it if it has started. Backups of this site can hold them for some time longer. So can your other devices, until you log out there.':
    'Das löscht deinen Benutzernamen, deine E-Mail-Adresse und alle deine Vorhersagen und Wetten, auch die mit Gästen. Es geschieht sofort, und niemand kann sie zurückholen. Eine Wette, an der andere mit Konto beteiligt sind, bleibt für sie bestehen, ohne deinen Namen und deine Notizen. Deine Zahlen bleiben darin, wenn sie begonnen hat. In Sicherungskopien dieser Website kann alles noch einige Zeit stehen, ebenso auf deinen anderen Geräten, bis du dich dort abmeldest.',
  'Your groups go on without you. If you are the only admin of one, whoever has been in it for the longest time becomes admin. A group with nobody else is deleted.':
    'Deine Gruppen bestehen ohne dich weiter. Wenn nur du eine verwaltest, übernimmt das, wer am längsten dabei ist. Eine Gruppe ohne andere Mitglieder wird gelöscht.',
  'You can make a new account with the same address. But nobody can take your username again, not even you, so that nobody is mistaken for you.':
    'Mit derselben Adresse kannst du ein neues Konto anlegen. Aber deinen Benutzernamen kann niemand mehr nehmen, auch du nicht, damit niemand mit dir verwechselt wird.',
  'This goes too.': 'Das geht auch verloren.',
  'Do you want to keep a copy? Download it first.':
    'Möchtest du eine Kopie behalten? Lade sie vorher herunter.',
  'To go on, you need a code that we send to your address.':
    'Dafür brauchst du einen Code, den wir an deine Adresse schicken.',
  'Deleting…': 'Wird gelöscht…',
  'Delete my account': 'Mein Konto löschen',
  'Send again': 'Noch einmal senden',
  'Send me a code': 'Schick mir einen Code',
  'Preparing…': 'Wird vorbereitet…',
  'Download everything': 'Alles herunterladen',
  'Log out on all devices': 'Auf allen Geräten abmelden',
  'You cannot log in without it.': 'Ohne sie kannst du dich nicht anmelden.',
  'We send you a mail with a code. You need no password. If you have no account yet, this creates one: see what it stores and {link}.':
    'Wir schicken dir eine Mail mit einem Code. Du brauchst kein Passwort. Wenn du noch kein Konto hast, entsteht damit eins: Sieh nach, was es speichert und {link}.',
  'who can read it': 'wer es lesen kann',
  'Send mail': 'Mail senden',
  'Enter the code of the last mail': 'Code der letzten Mail eingeben',
  'Look into your mail': 'Schau in deine Mails',
  'Your wager is only in this browser: to save it, log in here, not on another device.':
    'Deine Wette ist nur in diesem Browser: Um sie zu speichern, melde dich hier an, nicht auf einem anderen Gerät.',
  'Your prediction is only in this browser: to save it, log in here, not on another device.':
    'Deine Vorhersage ist nur in diesem Browser: Um sie zu speichern, melde dich hier an, nicht auf einem anderen Gerät.',
  'Your result is only in this browser: to save it, log in here, not on another device.':
    'Dein Ergebnis ist nur in diesem Browser: Um es zu speichern, melde dich hier an, nicht auf einem anderen Gerät.',
  'You opened the link from your mail.': 'Du hast den Link aus deiner Mail geöffnet.',
  'Checking the link…': 'Der Link wird geprüft…',
  'You are logged in as {username} now.': 'Du bist jetzt als {username} angemeldet.',
  'Log in as {email}': 'Als {email} anmelden',
  'You are logged in as {email}. You do not want an account? {link}':
    'Du bist als {email} angemeldet. Du möchtest kein Konto? {link}',
  'Log out or delete the account': 'Abmelden oder das Konto löschen',
  '3 to 20 characters: a-z, 0-9, - and _. Nobody else has the same one. Other people never see your email address.':
    '3 bis 20 Zeichen: a-z, 0-9, - und _. Sonst hat niemand denselben. Andere sehen nie deine E-Mail-Adresse.',
  'Nobody can take “{replaces}” again after a change, not even you. So nobody is mistaken for you.':
    'Nach einer Änderung kann niemand „{replaces}“ noch einmal nehmen, auch du nicht. So wird niemand mit dir verwechselt.',
  'You can change it later.': 'Du kannst ihn später ändern.',
  'Your name': 'Dein Name',
  'What your friends call you, such as Bob. It shows instead of your username, and others can have the same one.':
    'Wie deine Freunde dich nennen, zum Beispiel Bob. Er steht statt deines Benutzernamens da, und andere können denselben haben.',
  'The account has changed in the meantime.': 'Das Konto hat inzwischen gewechselt.',

  // Links in mails that turn them off
  'Turn off reminders?': 'Erinnerungen ausschalten?',
  'You get a mail when the day has come on which you expect a result. Without these mails, your start page still shows what waits for you.':
    'Du bekommst eine Mail an dem Tag, an dem du ein Ergebnis erwartest. Auch ohne diese Mails zeigt deine Startseite, was auf dich wartet.',
  'Reminders are off': 'Erinnerungen sind aus',
  'You get no more mails about expected results.':
    'Du bekommst keine Mails über erwartete Ergebnisse mehr.',
  'Turn off mails about invitations?': 'Mails über Einladungen ausschalten?',
  'You get a mail when somebody invites you to a wager or a group. Without these mails, your start page still shows them.':
    'Du bekommst eine Mail, wenn dich jemand zu einer Wette oder in eine Gruppe einlädt. Auch ohne diese Mails zeigt deine Startseite die Einladungen.',
  'Mails about invitations are off': 'Mails über Einladungen sind aus',
  'You get no more mails about invitations. Your start page still shows them.':
    'Du bekommst keine Mails über Einladungen mehr. Deine Startseite zeigt sie weiterhin.',
  'Turn off mails about results and other questions?':
    'Mails über Ergebnisse und andere Fragen ausschalten?',
  'You get a mail when somebody proposes the result of a wager in which you take part, another text for it or who sees it, and a reminder if you do not answer. Without these mails, your start page still shows them. If you do not answer for 7 days, that can count as a yes.':
    'Du bekommst eine Mail, wenn jemand für eine deiner Wetten ein Ergebnis, einen anderen Text oder andere Gruppen vorschlägt, und eine Erinnerung, wenn du nicht antwortest. Auch ohne diese Mails zeigt deine Startseite die Fragen. Wenn du 7 Tage lang nicht antwortest, kann das als Ja zählen.',
  'Mails about results and other questions are off':
    'Mails über Ergebnisse und andere Fragen sind aus',
  'You get no more mails about results and other questions. Look at your start page from time to time: if you do not answer for 7 days, that can count as a yes.':
    'Du bekommst keine Mails über Ergebnisse und andere Fragen mehr. Schau ab und zu auf deine Startseite: Wenn du 7 Tage lang nicht antwortest, kann das als Ja zählen.',
  'You can turn the mails on again on your {accountPage}.':
    'Du kannst die Mails auf deiner {accountPage} wieder einschalten.',
  'Turning off…': 'Wird ausgeschaltet…',
  'Turn off': 'Ausschalten',
  'A part of the link is missing.': 'Ein Teil des Links fehlt.',
  'You can also turn them off on your {accountPage}.':
    'Du kannst sie auch auf deiner {accountPage} ausschalten.',
  'account page': 'Kontoseite',

  // Shortcuts and lists
  'Next in the list': 'Nächste in der Liste',
  'Previous in the list': 'Vorige in der Liste',
  'Resolve the chosen one': 'Die ausgewählte auflösen',
  'Open ones': 'Offene',
  'Those whose result is due': 'Die mit fälligem Ergebnis',
  'Finished ones': 'Beendete',
  'Only predictions': 'Nur Vorhersagen',
  'Only wagers': 'Nur Wetten',
  'Next field': 'Nächstes Feld',
  Ctrl: 'Strg',
  'Save, from any field': 'Speichern, aus jedem Feld',
  'Change the number': 'Zahl ändern',
  Esc: 'Esc',
  'Leave the field, for the other shortcuts': 'Feld verlassen, für die anderen Tasten',
  'New wager or prediction': 'Neue Wette oder Vorhersage',
  'Go to Home': 'Zur Startseite',
  'Go to the table with everything': 'Zur Tabelle mit allem',
  'Go to my groups': 'Zu meinen Gruppen',
  'Go to my statistics': 'Zu meiner Statistik',
  'Go to open payments': 'Zu den offenen Zahlungen',
  'Go to my account': 'Zu meinem Konto',
  'Show this help': 'Diese Hilfe zeigen',
  'On this page': 'Auf dieser Seite',
  'In forms': 'In Formularen',
  Everywhere: 'Überall',
  'Single keys do nothing while you type in a field.':
    'Einzelne Tasten tun nichts, während du in ein Feld schreibst.',
  'You can turn them off under “Account”.': 'Du kannst sie unter „Konto“ ausschalten.',
  'They are off: turn them on under “Account”.': 'Sie sind aus: Schalte sie unter „Konto“ ein.',
  'Open or close the form': 'Formular öffnen oder schließen',

  // People in the forms
  'People of earlier wagers': 'Leute aus früheren Wetten',
  'How sure is {name}?': 'Wie sicher ist {name}?',
  '{name} does not take part.': '{name} macht nicht mit.',
  '{name}: does not take part': '{name}: macht nicht mit',
  '{name}: takes part': '{name}: macht mit',
  'Does not take part': 'Macht nicht mit',
  'Takes part': 'Macht mit',
  '{name} bets at most': '{name} setzt höchstens',
  'New people': 'Neue Leute',
  'Person {value}': 'Person {value}',
  'Name of the new person': 'Name der neuen Person',
  'How sure are they?': 'Wie sicher ist sich die Person?',
  '+ Another person': '+ Noch eine Person',

  // Groups
  'The group is there. Now you can invite people.':
    'Die Gruppe ist da. Jetzt kannst du Leute einladen.',
  'You are in the group now.': 'Du bist jetzt in der Gruppe.',
  'You are in this group already.': 'Du bist schon in dieser Gruppe.',
  'You have left the group.': 'Du hast die Gruppe verlassen.',
  'The group is deleted.': 'Die Gruppe ist gelöscht.',
  'The link of a group works for 7 days, and one that is for you alone works once. This one is too old or was used, or an admin has ended it, or a part of it is missing.':
    'Der Link einer Gruppe gilt 7 Tage, und einer nur für dich gilt einmal. Dieser ist zu alt, wurde benutzt oder beendet, oder ein Teil davon fehlt.',
  'Ask an admin of the group for a new one if you want to join.':
    'Bitte jemanden, der die Gruppe verwaltet, um einen neuen, wenn du dabei sein möchtest.',
  'You are invited to a group': 'Du bist in eine Gruppe eingeladen',
  'On this site, people write down how likely they think something is, and bet on it with their friends.':
    'Auf dieser Website schreibt man auf, für wie wahrscheinlich man etwas hält, und wettet mit Freunden darauf.',
  'You see which group it is, and who is in it, after you have logged in.':
    'Welche Gruppe es ist und wer dabei ist, siehst du nach dem Anmelden.',
  'You are invited to the group “{name}”': 'Du bist in die Gruppe „{name}“ eingeladen',
  'You can only join with one.': 'Beitreten kannst du nur mit Verbindung.',
  'Who is in it': 'Wer dabei ist',
  Members: 'Mitglieder',
  'Everybody in the group, now and later, can see your name and username: {name}. You can leave at any time.':
    'Alle in der Gruppe, jetzt und später, können deinen Namen und Benutzernamen sehen: {name}. Du kannst sie jederzeit verlassen.',
  'Joining…': 'Beitritt läuft…',
  'Join the group': 'Der Gruppe beitreten',
  'If you do not want to join, there is nothing to do.':
    'Wenn du nicht beitreten möchtest, musst du nichts tun.',
  'Name of the group': 'Name der Gruppe',
  'There is no such group, or you are not in it. {link}.':
    'Diese Gruppe gibt es nicht, oder du bist nicht dabei. {link}.',
  'Go to your groups': 'Zu deinen Gruppen',
  'The group has a new name.': 'Die Gruppe hat einen neuen Namen.',
  'You cannot change the group without it.': 'Ohne sie kannst du die Gruppe nicht ändern.',
  'Parts of the group': 'Teile der Gruppe',
  Shared: 'Geteilt',
  Rankings: 'Ranglisten',
  'Rename the group': 'Gruppe umbenennen',
  'Only an admin can invite people to this group.':
    'Nur wer die Gruppe verwaltet, kann Leute einladen.',
  'There is a new link. Send it to the people whom you want in the group.':
    'Es gibt einen neuen Link. Schick ihn allen, die in die Gruppe sollen.',
  'Invite with a link': 'Mit einem Link einladen',
  'Invite friends': 'Freunde einladen',
  'Whom do you want in the group?': 'Wen möchtest du in der Gruppe haben?',
  'With a username, they see the invitation in the app. For everybody else there is a link: it is for one person and works once.':
    'Mit einem Benutzernamen sehen sie die Einladung in der App. Für alle anderen gibt es einen Link: Er ist für eine Person und funktioniert einmal.',
  'The link for {name} is below. Send it to them.':
    'Der Link für {name} steht unten. Schick ihn dieser Person.',
  '{name} is not invited any more.': '{name} ist nicht mehr eingeladen.',
  Invited: 'Eingeladen',
  'Invited until {time}': 'Eingeladen bis {time}',
  'Has not joined': 'Nicht beigetreten',
  'You have answered it, or it was withdrawn or is older than 7 days, or you have blocked whoever has sent it. Perhaps the group is gone.':
    'Du hast sie schon beantwortet, sie wurde zurückgezogen oder ist älter als 7 Tage, oder du hast die Person blockiert, von der sie kommt. Vielleicht gibt es auch die Gruppe nicht mehr.',
  'Do not join': 'Nicht beitreten',
  'Do not join?': 'Nicht beitreten?',
  'The admins of the group see that you have not joined. The invitation ends.':
    'Wer die Gruppe verwaltet, sieht, dass du nicht beigetreten bist. Die Einladung gilt dann nicht mehr.',
  'You have not joined the group': 'Du bist der Gruppe nicht beigetreten',
  'If you change your mind, ask for a new invitation. {link}':
    'Wenn du es dir anders überlegst, bitte um eine neue Einladung. {link}',
  'The link works for several people until {time}. Whoever has it can join.':
    'Der Link gilt für mehrere Leute bis {time}. Wer ihn hat, kann beitreten.',
  'Replacing…': 'Wird ersetzt…',
  'Replace the link': 'Link ersetzen',
  'Everybody with the link can join, for 7 days. There is none at the moment.':
    'Wer den Link hat, kann 7 Tage lang beitreten. Im Moment gibt es keinen.',
  'Replace the link?': 'Link ersetzen?',
  'You get a new one for 7 days. The present link does not work any more.':
    'Du bekommst einen neuen für 7 Tage. Der jetzige Link gilt dann nicht mehr.',
  Replace: 'Ersetzen',
  '{fullName} is an admin now.': '{fullName} verwaltet die Gruppe jetzt mit.',
  '{fullName} is not in the group any more.': '{fullName} ist nicht mehr in der Gruppe.',
  Admin: 'Verwaltet',
  'Make {fullName} an admin': '{fullName} mitverwalten lassen',
  'Make admin': 'Mitverwalten lassen',
  'Remove {fullName}': '{fullName} entfernen',
  Remove: 'Entfernen',
  'Make {name} an admin?': '{name} mitverwalten lassen?',
  'Admins rename the group, invite and remove people, also you, and make others admin. You cannot take this back, only remove the person.':
    'Wer mitverwaltet, kann die Gruppe umbenennen, Leute einladen und entfernen, auch dich, und andere mitverwalten lassen. Du kannst das nicht zurücknehmen, nur die Person entfernen.',
  'Remove {name}?': '{name} entfernen?',
  'They do not see the group any more, and find out when they look for it. The group does not see any more what they have shared.':
    'Die Person sieht die Gruppe nicht mehr und merkt es, wenn sie danach sucht. Die Gruppe sieht nicht mehr, was diese Person geteilt hat.',
  'The link ends too, or they could come back with it. For others, make a new one.':
    'Auch der Link gilt nicht mehr, sonst könnte man damit zurückkommen. Mach für andere einen neuen.',
  'Leaving…': 'Wird verlassen…',
  'Leave the group': 'Gruppe verlassen',
  'Leave {name}?': '{name} verlassen?',
  'Leave and delete': 'Verlassen und löschen',
  'You cannot make a group without it.': 'Ohne sie kannst du keine Gruppe anlegen.',
  'You are in no group yet.': 'Du bist noch in keiner Gruppe.',
  'You are an admin.': 'Du verwaltest sie.',
  'Then you invite friends in the app, and others with a link. To join a group of somebody else, ask them for an invitation.':
    'Danach lädst du Freunde in der App ein und andere mit einem Link. Für eine Gruppe von jemand anderem bitte um eine Einladung.',
  'Create group': 'Gruppe anlegen',
  'The group needs a name.': 'Die Gruppe braucht einen Namen.',
  'In a group, people show each other their predictions and wagers, and compare how good they are. The others see only what is shared with the group.':
    'In einer Gruppe zeigt man sich Vorhersagen und Wetten und vergleicht, wie gut man ist. Die anderen sehen nur, was mit der Gruppe geteilt ist.',
  'Nobody else is in it. The group is deleted, and nobody can bring it back.':
    'Sonst ist niemand dabei. Die Gruppe wird gelöscht, und niemand kann sie zurückholen.',
  'The others do not see any more what you have shared.':
    'Die anderen sehen nicht mehr, was du geteilt hast.',
  '{name}, who has been in it for the longest time, becomes admin.':
    '{name} ist am längsten dabei und verwaltet sie dann.',
  '{name} becomes admin.': '{name} verwaltet sie dann.',
  'You do not see the group any more, and need a link or an invitation to come back.':
    'Du siehst die Gruppe nicht mehr und brauchst einen Link oder eine Einladung, um zurückzukommen.',
  'The rankings need a connection.': 'Die Ranglisten brauchen eine Verbindung.',
  'This year ({year})': 'Dieses Jahr ({year})',
  'How much better somebody’s Brier score is than the average of the others in the same wager. More is better, and 0 is as good as the others. Guests do not count.':
    'Wie viel besser jemandes Brier-Score ist als der Durchschnitt der anderen in derselben Wette. Mehr ist besser, und 0 ist so gut wie die anderen. Gäste zählen nicht.',
  'The average Brier score: 0 is perfect, 2 is the worst, so less is better. People set most of these results alone. Numbers that somebody shares from a wager count too.':
    'Der durchschnittliche Brier-Score: 0 ist perfekt, 2 ist am schlechtesten, weniger ist also besser. Die meisten dieser Ergebnisse legt jemand allein fest. Zahlen, die jemand aus einer Wette teilt, zählen auch.',
  'A wager or prediction counts if it was shared with the group before its result was known.':
    'Eine Wette oder Vorhersage zählt, wenn sie mit der Gruppe geteilt war, bevor ihr Ergebnis bekannt war.',
  '{children} A place needs at least {minimum} {things}, as fewer say more about luck.':
    '{children} Für einen Platz braucht es mindestens {minimum} {things}, denn weniger sagen mehr über das Glück.',
  wagers: 'Wetten',
  predictions: 'Vorhersagen',
  Place: 'Platz',
  Score: 'Punkte',
  '{count} of {minimum}': '{count} von {minimum}',

  // Invitations
  'This invitation does not work any more': 'Diese Einladung gilt nicht mehr',
  'You have answered it, or it was withdrawn or is older than 7 days, or you have blocked whoever has sent it. Perhaps the wager has started already.':
    'Du hast sie beantwortet, sie wurde zurückgezogen oder ist älter als 7 Tage, oder du hast blockiert, wer sie geschickt hat. Vielleicht hat die Wette schon begonnen.',
  'Each link is for one person, works once and for 7 days. This one was used, is too old, or was withdrawn. Perhaps the wager has started already, or a part of the link is missing.':
    'Jeder Link ist für eine Person und gilt einmal, 7 Tage lang. Dieser wurde benutzt, ist zu alt oder wurde zurückgezogen. Vielleicht hat die Wette schon begonnen, oder ein Teil des Links fehlt.',
  'Ask for a new link if you want to take part.':
    'Bitte um einen neuen Link, wenn du mitmachen möchtest.',
  'Your numbers are not saved. You had typed:':
    'Deine Zahlen sind nicht gespeichert. Du hattest eingegeben:',
  'You do not take part': 'Du machst nicht mit',
  'If you change your mind, ask for a new link. {link}':
    'Falls du es dir anders überlegst, bitte um einen neuen Link. {link}',
  '{username} is blocked': '{username} ist blockiert',
  'You do not take part. {username} does not notice that you have blocked them. You can undo it on your {link}. {link2}':
    'Du machst nicht mit. {username} merkt nicht, dass du das Konto blockiert hast. Du kannst das auf deiner {link} rückgängig machen. {link2}',
  'This link is for somebody else': 'Dieser Link ist für jemand anderen',
  'You take part already': 'Du bist schon dabei',
  'You have made this invitation. Send the link to the person whom you want to invite.':
    'Diese Einladung ist von dir. Schick den Link der Person, die du einladen möchtest.',
  'Each person needs a link of their own.': 'Jede Person braucht einen eigenen Link.',
  'This is what you typed here last. Compare it with your numbers in the wager:':
    'Das hast du hier zuletzt eingegeben. Vergleiche es mit deinen Zahlen in der Wette:',
  'Up to {amount}': 'Höchstens {amount}',
  'Waiting for {names}': 'Es fehlt noch: {names}',
  'Nobody is missing': 'Es fehlt niemand mehr',
  'All numbers stay hidden until everybody is ready.':
    'Alle Zahlen bleiben verborgen, bis alle bereit sind.',
  'Nobody sees the numbers, amounts and notes of the others before the start.':
    'Vor dem Beginn sieht niemand die Zahlen, Beträge und Notizen der anderen.',
  'You can change your own numbers until then. New private numbers are possible again after the start, so that nobody takes them for the answer.':
    'Bis dahin kannst du deine eigenen Zahlen ändern. Neue private Zahlen gehen erst nach dem Beginn wieder, damit niemand sie für die Antwort hält.',
  'Your last numbers are not sent yet. Until they are, you cannot start the wager or withdraw an invitation, as it would start with the old ones.':
    'Deine letzten Zahlen sind noch nicht gesendet. Bis dahin kannst du die Wette nicht starten und keine Einladung zurückziehen, sonst würde sie mit den alten beginnen.',
  'Withdraw the wager': 'Wette zurückziehen',
  'Ready, numbers hidden': 'Bereit, Zahlen verborgen',
  'Bets up to {amount}': 'Setzt höchstens {amount}',
  'Ready. Only you see this.': 'Bereit. Das siehst nur du.',
  'Ready. Only you see this, as you have typed it.':
    'Bereit. Das siehst nur du, denn du hast es eingegeben.',
  'No numbers yet': 'Noch keine Zahlen',
  'Not taking part': 'Macht nicht mit',
  'The link works until {time}.': 'Der Link gilt bis {time}.',
  'You see the link when there is a connection.':
    'Den Link siehst du, sobald es eine Verbindung gibt.',
  'New invitation link for {label}': 'Neuer Einladungslink für {label}',
  'New invitation link': 'Neuer Einladungslink',
  'Withdraw the invitation of {label}': 'Einladung von {label} zurückziehen',
  'Start a new one': 'Neue Wette beginnen',

  // Payments
  'It may be marked as received.': 'Vielleicht ist sie schon als erhalten vermerkt.',
  'It may still be marked as received.': 'Vielleicht ist sie noch als erhalten vermerkt.',
  '1 of {length} payments may be marked as received.':
    'Vielleicht ist 1 von {length} Zahlungen schon als erhalten vermerkt.',
  'Marked: at least {done} of {all} payments.': 'Vermerkt: mindestens {done} von {all} Zahlungen.',
  'Marked: {done} of {all} payments.': 'Vermerkt: {done} von {all} Zahlungen.',
  'Still marked: at most {done} of {all} payments.':
    'Noch vermerkt: höchstens {done} von {all} Zahlungen.',
  'Still marked: {done} of {all} payments.': 'Noch vermerkt: {done} von {all} Zahlungen.',
  'What wagers with a result have left to pay. You pay each other outside of this site.':
    'Was nach dem Ergebnis von Wetten noch zu zahlen ist. Ihr bezahlt euch außerhalb dieser Website.',
  'You need a connection to mark a payment.':
    'Um eine Zahlung zu vermerken, brauchst du eine Verbindung.',
  'Undone: not marked as received any more.':
    'Rückgängig gemacht: nicht mehr als erhalten vermerkt.',
  Undo: 'Rückgängig',
  'No payment is open. After the result of a wager, you see here who pays whom.':
    'Es ist keine Zahlung offen. Nach dem Ergebnis einer Wette siehst du hier, wer wem etwas zahlt.',
  'You owe': 'Du schuldest',
  'Have you paid? Then you are done: whoever gets it confirms it here. For somebody without an account, whoever has made the wager does it.':
    'Hast du bezahlt? Dann bist du fertig: Wer es bekommt, bestätigt es hier. Für jemanden ohne Konto macht das, wer die Wette angelegt hat.',
  'Have you paid? Then you are done: whoever gets it confirms it here.':
    'Hast du bezahlt? Dann bist du fertig: Wer es bekommt, bestätigt es hier.',
  'You get': 'Du bekommst',
  'Mark what you have received. The others see that they have paid.':
    'Vermerke, was du erhalten hast. Die anderen sehen dann, dass sie bezahlt haben.',
  'Between others': 'Zwischen anderen',
  'Whoever gets these has no account. You have made the wager, so you mark what has arrived.':
    'Wer das bekommt, hat kein Konto. Du hast die Wette angelegt, also vermerkst du, was angekommen ist.',
  'Marked: {paysInWords} {amount}.': 'Vermerkt: {paysInWords} {amount}.',
  'Marked: {paysInWords} {total}.': 'Vermerkt: {paysInWords} {total}.',
  'All {value}: {transferInWords}': 'Alles {value}: {transferInWords}',
  'All {value}': 'Alles {value}',
  '{amount} from {name}': '{amount} von {name}',
  '{amount} to {name}': '{amount} an {name}',
  '{amount} from {name} to {name2}': '{amount} von {name} an {name2}',
  Paid: 'Bezahlt',
  Received: 'Erhalten',
  '{name} (without an account)': '{name} (ohne Konto)',

  // Saving a wager of the calculator
  'Not saved, only in this link': 'Nicht gespeichert, nur in diesem Link',
  'Log in to save it': 'Zum Speichern anmelden',
  'There is no wager in this link. {link}': 'In diesem Link ist keine Wette. {link}',
  'Nothing can be saved now. The address of this page holds the whole wager: you can come back later.':
    'Im Moment lässt sich nichts speichern. Die Adresse dieser Seite enthält die ganze Wette: Du kannst später wiederkommen.',
  'This wager cannot be saved yet:': 'Diese Wette lässt sich noch nicht speichern:',
  'Change it in the calculator': 'Im Rechner ändern',
  'Which one are you?': 'Wer davon bist du?',
  'The others become guests: they need no account, and you say what happened.':
    'Die anderen werden Gäste: Sie brauchen kein Konto, und du sagst, was passiert ist.',
  'None of them': 'Niemand davon',
  'I only write down a wager of others. It does not count in my statistics.':
    'Ich schreibe nur eine Wette von anderen auf. Sie zählt nicht in meiner Statistik.',
  'The guests': 'Die Gäste',
  'The result {name} is saved too.': 'Das Ergebnis {name} wird auch gespeichert.',
  'The others': 'Die anderen',
  'Who is {name}?': 'Wer ist {name}?',
  'A new guest': 'Ein neuer Gast',
  'Your guests': 'Deine Gäste',
  'Your last wager with them: {text}': 'Eure letzte Wette: {text}',
  'Name of the new guest': 'Name des neuen Gasts',
  'You have a guest called {name} already. Choose them in the list, or type another name.':
    'Du hast schon einen Gast namens {name}. Wähle ihn in der Liste oder gib einen anderen Namen ein.',
  'Known since {day}, entered {day2}': 'Bekannt seit {day}, eingetragen am {day2}',
  Rounding: 'Rundung',
  'Your account keeps two decimals. This is rounded for {names}, as you see above.':
    'Dein Konto speichert zwei Nachkommastellen. Das ist für {names} gerundet, wie du oben siehst.',
  'It changes no payout.': 'Das ändert keine Auszahlung.',
  'It changes payouts by up to {value}.': 'Das ändert Auszahlungen um bis zu {value}.',
  'The result {name} is saved too. It counts for the wager, but not for your own score, as it was known before your numbers.':
    'Das Ergebnis {name} wird auch gespeichert. Es zählt für die Wette, aber nicht für deine eigenen Punkte, weil es vor deinen Zahlen bekannt war.',
  'The result {name} is saved too. It counts for the wager and for your own score.':
    'Das Ergebnis {name} wird auch gespeichert. Es zählt für die Wette und für deine eigenen Punkte.',
  'Choose which one you are.': 'Wähle, wer du bist.',
  'Back to the calculator': 'Zurück zum Rechner',
  '{inWords} · up to {amount}': '{inWords} · höchstens {amount}',
  '{children} {link}, or save again to have both.':
    '{children} {link}, oder speichere noch einmal, um beide zu haben.',

  // What is not saved or sent yet, in words
  'Not saved yet': 'Noch nicht gespeichert',
  'Discard “{titleOf}”': '„{titleOf}“ verwerfen',
  '5 less': '5 weniger',
  '1 less': '1 weniger',
  '1 more': '1 mehr',
  '5 more': '5 mehr',
  'Clear form': 'Formular leeren',
  'Clear the form?': 'Formular leeren?',
  'Everything that you have entered here goes. You cannot undo this.':
    'Alles, was du hier eingegeben hast, ist dann weg. Das lässt sich nicht rückgängig machen.',
  'Discard this prediction?': 'Diese Vorhersage verwerfen?',
  '“{titleOf}” was never saved. You cannot undo this.':
    '„{titleOf}“ wurde nie gespeichert. Das lässt sich nicht rückgängig machen.',
  'A prediction without a text': 'Eine Vorhersage ohne Text',
  Why: 'Warum',
  'New numbers': 'Neue Zahlen',
  'What has changed': 'Was sich geändert hat',
  Numbers: 'Zahlen',
  'Nothing is different': 'Es ist nichts anders',
  '{bet}; invited: {invited}': '{bet}; eingeladen: {invited}',
  'Groups that see it': 'Gruppen, die es sehen',
  'Numbers for the wager': 'Zahlen für die Wette',
  '{label}, known since {day}': '{label}, bekannt seit {day}',
  'The server cannot be reached. Check your connection.':
    'Der Server ist nicht erreichbar. Prüfe deine Verbindung.',
  'The wager has started or ended in the meantime.':
    'Die Wette hat inzwischen begonnen oder ist beendet.',
  'The wager has not started: you are not in one of its groups any more, or the prediction is gone.':
    'Die Wette hat nicht begonnen: Du bist nicht mehr in einer ihrer Gruppen, oder die Vorhersage gibt es nicht mehr.',
  '{message} This is not on this device yet: without a connection you can read what is open, and what you have opened before.':
    '{message} Das ist noch nicht auf diesem Gerät: Ohne Verbindung kannst du lesen, was offen ist und was du schon einmal geöffnet hast.',
  None: 'Keine',
  'Does not count: the result was known already.': 'Zählt nicht: Das Ergebnis war schon bekannt.',
  'Counts for the wager, but not for your own score: the result was known already.':
    'Zählt für die Wette, aber nicht für deine eigenen Punkte: Das Ergebnis war schon bekannt.',

  // What is wrong in a form
  '{what} has {length} characters. At most {most} are possible.':
    '{what} hat {length} Zeichen. Höchstens {most} sind möglich.',
  'The claim is empty.': 'Die Aussage ist leer.',
  'The claim': 'Die Aussage',
  'The text in “Details”': 'Der Text unter „Details“',
  'Choose the stakes: the present ones are not known.':
    'Wähle den Einsatz: Der jetzige ist nicht bekannt.',
  'A wager needs 2 to 8 participants.': 'Eine Wette braucht 2 bis 8 Beteiligte.',
  '{name} needs a max bet of at least 0.01.':
    '{name} braucht einen Höchsteinsatz von mindestens 0,01.',
  'The max bet of {name} is more than 99,999,999.99.':
    'Der Höchsteinsatz von {name} ist größer als 99.999.999,99.',
  'The predictions of {name} must be between 0% and 100%.':
    'Die Vorhersagen von {name} müssen zwischen 0 % und 100 % liegen.',
  'The predictions of {name} add up to {value}%, not to 100%.':
    'Die Vorhersagen von {name} ergeben zusammen {value} %, nicht 100 %.',
  'A wager needs 2 to 8 outcomes.': 'Eine Wette braucht 2 bis 8 Antworten.',
  'Outcome {value} has no name.': 'Antwort {value} hat keinen Namen.',
  'The name of outcome {value}': 'Der Name von Antwort {value}',
  'Two outcomes are called “{twin}”.': 'Zwei Antworten heißen „{twin}“.',
  '{name} would be a guest, but that is what you are called.':
    '{name} wäre ein Gast, aber so heißt du.',
  '{nameOf} has no name.': '{nameOf} hat keinen Namen.',
  'The name {name} has {length} characters. At most 50 are possible.':
    'Der Name {name} hat {length} Zeichen. Höchstens 50 sind möglich.',
  'Two guests are called {value}. Nobody could tell who has to pay.':
    'Zwei Gäste heißen {value}. Niemand wüsste, wer zahlen muss.',
  'Say whom you want to invite.': 'Sag, wen du einladen möchtest.',
  'You cannot invite yourself.': 'Du kannst dich nicht selbst einladen.',
  '{typed} is not a username. If you do not know it, use the email address, or add them as a guest.':
    '{typed} ist kein Benutzername. Wenn du ihn nicht kennst, nimm die E-Mail-Adresse oder füge die Person als Gast hinzu.',
  '{typed} is not an email address.': '{typed} ist keine E-Mail-Adresse.',
  'A name is longer than 50 characters.': 'Ein Name ist länger als 50 Zeichen.',
  'The amount must be between 0.01 and 99,999,999.99.':
    'Der Betrag muss zwischen 0,01 und 99.999.999,99 liegen.',
  'The other person needs a name.': 'Die andere Person braucht einen Namen.',
  'Each of the others needs a name.': 'Alle anderen brauchen einen Namen.',
  'Two people have the same name. Nobody could tell who has to pay.':
    'Zwei Leute haben denselben Namen. Niemand wüsste, wer zahlen muss.',
  'Another person cannot have your name.': 'Niemand anders kann deinen Namen haben.',
  'You have the same person twice.': 'Dieselbe Person ist zweimal dabei.',
  'The claim is longer than 500 characters.': 'Die Aussage ist länger als 500 Zeichen.',
  'The details are longer than 5000 characters.': 'Die Details sind länger als 5000 Zeichen.',
  'An outcome has no name.': 'Eine Antwort hat keinen Namen.',
  'The name of an outcome is longer than 100 characters.':
    'Der Name einer Antwort ist länger als 100 Zeichen.',
  'Two outcomes have the same name.': 'Zwei Antworten haben denselben Namen.',
  'The numbers must add up to 100%.': 'Die Zahlen müssen zusammen 100 % ergeben.',
  'The note is longer than 2000 characters.': 'Die Notiz ist länger als 2000 Zeichen.',
  '{title} – HowSure Tools': '{title} – HowSure Tools',
  'HowSure Tools': 'HowSure Tools',
  // Notifications
  Notifications: 'Benachrichtigungen',
  'new notifications': 'neue Benachrichtigungen',
  'Reminder: your answer is missing': 'Erinnerung: Deine Antwort fehlt',
  '{name} proposes to change who sees the wager':
    '{name} schlägt vor zu ändern, wer die Wette sieht',
  'This device gets no notifications any more.':
    'Dieses Gerät bekommt keine Benachrichtigungen mehr.',
  'This device gets notifications now.': 'Dieses Gerät bekommt jetzt Benachrichtigungen.',
  'Notifications on this device, also while the site is closed':
    'Benachrichtigungen auf diesem Gerät, auch wenn die Website geschlossen ist',
  'They say who it is from and what waits for you, not the claim. Logging out ends them on this device.':
    'Sie sagen, von wem etwas kommt und was auf dich wartet, nicht die Aussage. Wenn du dich abmeldest, enden sie auf diesem Gerät.',
  'Your browser blocks notifications from this site. You can change that in its settings.':
    'Dein Browser blockiert Benachrichtigungen dieser Website. Das kannst du in seinen Einstellungen ändern.',
  'This browser cannot get notifications from here. On an iPhone or iPad, first add the site to the home screen.':
    'Dieser Browser kann von hier keine Benachrichtigungen bekommen. Auf dem iPhone oder iPad füge die Website zuerst zum Home-Bildschirm hinzu.',
} as const

export default account
