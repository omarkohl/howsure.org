import account from './de/account'
import calculator from './de/calculator'
import elicit from './de/elicit'
import help from './de/help'
import privacy from './de/privacy'
import server from './de/server'
import wager from './de/wager'

/**
 * One entry for each English text. Where the number matters, there is one text for each form of the language, as
 * `Intl.PluralRules` names them.
 */
const de = {
  ...account,
  ...calculator,
  ...elicit,
  ...help,
  ...privacy,
  ...server,
  ...wager,
  Language: 'Sprache',

  // Used in many places
  '(optional)': '(optional)',
  Back: 'Zurück',
  Claim: 'Aussage',
  'Back to overview': 'Zurück zur Übersicht',
  Close: 'Schließen',
  Invite: 'Einladen',
  More: 'Mehr',
  Save: 'Speichern',
  Edit: 'Bearbeiten',
  'What do the others think?': 'Was denken die anderen?',
  'Tap whoever bets with you.': 'Tippe an, wer mit dir wettet.',
  'You say {numbers}.': 'Du sagst {numbers}.',
  'Change my number, or say why': 'Meine Zahl ändern oder begründen',
  'Who takes part': 'Wer dabei ist',
  You: 'Du',
  Your: 'Deine',
  chosen: 'gewählt',
  guest: 'Gast',
  'Loading…': 'Wird geladen…',
  'My statistics': 'Meine Statistik',
  'Saving…': 'Wird gespeichert…',
  'Try again': 'Noch einmal versuchen',
  'Why?': 'Warum?',
  'What do you think will happen?': 'Was, glaubst du, wird passieren?',
  'These are only on this device. Open them to save them.':
    'Diese gibt es nur auf diesem Gerät. Öffne sie, um sie zu speichern.',

  // The start page
  'Hello, {name}': 'Hallo, {name}',
  'The table': 'Der Tisch',
  'New wager': 'Neue Wette',
  'Your friends': 'Deine Freunde',
  '{n} open': '{n} offen',
  'open with {names}': 'offen mit {names}',
  'questions wait for you': { one: 'Frage wartet auf dich', other: 'Fragen warten auf dich' },
  Open: 'Offen',
  'For you to do': 'Für dich zu tun',
  'News of your invitations': 'Neues zu deinen Einladungen',
  '{name} does not take part in “{claim}”.': '{name} macht bei „{claim}“ nicht mit.',
  '{name} has not answered in time: “{claim}”.':
    '{name} hat nicht rechtzeitig geantwortet: „{claim}“.',
  'It is a prediction of yours again.': 'Das ist wieder eine Vorhersage von dir.',
  'Look at the wager': 'Wette ansehen',
  'Invite {name} again': '{name} noch einmal einladen',
  'Without you': 'Ohne dich',
  'This counts all people.': 'Das zählt alle Personen.',
  '{n} more are hidden, as they are not with {names}.': {
    one: '{n} weiterer Eintrag ist ausgeblendet, weil er nicht mit {names} ist.',
    other: '{n} weitere Einträge sind ausgeblendet, weil sie nicht mit {names} sind.',
  },
  '{n} more are hidden, as they have nothing to do with this group.': {
    one: '{n} weiterer Eintrag ist ausgeblendet, weil er nichts mit dieser Gruppe zu tun hat.',
    other:
      '{n} weitere Einträge sind ausgeblendet, weil sie nichts mit dieser Gruppe zu tun haben.',
  },
  'All results, as a table': 'Alle Ergebnisse als Tabelle',
  'With {names}': 'Mit {names}',
  'You were closer to the truth in {won} of {all} wagers between the two of you.':
    'In {won} von {all} Wetten zwischen euch beiden warst du näher an der Wahrheit.',
  'A guest has no account: you type in their numbers.':
    'Ein Gast hat kein Konto: Du tippst die Zahlen ein.',
  Results: 'Ergebnisse',
  'No wagers yet. What do you disagree on?': 'Noch keine Wetten. Worüber seid ihr euch uneinig?',
  'At the table of {groups}, you also see wagers without you.':
    'Am Tisch von {groups} siehst du auch Wetten ohne dich.',
  'Do you know the result?': 'Weißt du, wie es ausging?',
  Latest: 'Neueste',
  '{name} is blocked.': '{name} ist blockiert.',
  Invitations: 'Einladungen',
  '{name} invites you to a wager': '{name} lädt dich zu einer Wette ein',
  '{name} invites you to a group': '{name} lädt dich in eine Gruppe ein',
  'of {name} to a group': 'von {name} in eine Gruppe',
  'Until {time}': 'Bis {time}',
  'Look at the invitation': 'Einladung ansehen',
  'of {name}': 'von {name}',
  'Select all': 'Alle auswählen',
  'Mark as read': 'Als gelesen markieren',
  'Select: {title}': 'Auswählen: {title}',
  'No unread notifications.': 'Keine ungelesenen Benachrichtigungen.',
  'Show read notifications': 'Gelesene Benachrichtigungen anzeigen',
  'Hide read notifications': 'Gelesene Benachrichtigungen ausblenden',
  'Read notifications': 'Gelesene Benachrichtigungen',
  'No read notifications.': 'Keine gelesenen Benachrichtigungen.',
  'They are deleted 30 days after you have read them.':
    'Sie werden 30 Tage nach dem Lesen gelöscht.',
  'Nothing waits for you now.': 'Gerade wartet nichts auf dich.',
  'You expected to know it by now. Say what happened, or choose a later day.':
    'Inzwischen wolltest du es wissen. Sag, was passiert ist, oder wähle einen späteren Tag.',
  'Others with an account have to agree.': 'Andere mit einem Konto müssen zustimmen.',
  'Do you agree?': 'Bist du einverstanden?',
  'Somebody says what happened, or wants to change something. Open it to see what follows.':
    'Jemand sagt, was passiert ist, oder will etwas ändern. Öffne es, um zu sehen, was daraus folgt.',
  'Open payments': 'Offene Zahlungen',
  'You owe {n} payments.': {
    one: 'Du schuldest {n} Zahlung.',
    other: 'Du schuldest {n} Zahlungen.',
  },
  'You get {n} payments.': {
    one: 'Du bekommst {n} Zahlung.',
    other: 'Du bekommst {n} Zahlungen.',
  },
  '{n} payments between others wait until you mark them as received.': {
    one: '{n} Zahlung zwischen anderen wartet, bis du sie als erhalten markierst.',
    other: '{n} Zahlungen zwischen anderen warten, bis du sie als erhalten markierst.',
  },
  'Show all {n}': 'Alle {n} zeigen',
  'See who pays whom': 'Ansehen, wer wen bezahlt',

  // Friends and groups
  '{n} members': { one: '{n} Mitglied', other: '{n} Mitglieder' },
  'Somebody else': 'Jemand anders',
  Done: 'Fertig',
  Everyone: 'Alle',
  'Whose table?': 'Wessen Tisch?',
  'Search groups': 'Gruppen suchen',
  'New group': 'Neue Gruppe',
  'Search, or type a new name': 'Suchen oder neuen Namen eingeben',
  'Add {name} as a guest': '{name} als Gast dazuholen',
  'Without an account. You enter the number together.':
    'Ohne Konto. Ihr gebt die Zahl gemeinsam ein.',
  'For somebody new, type a name, a username or an email address.':
    'Für jemand Neues gib einen Namen, Benutzernamen oder eine E-Mail-Adresse ein.',
  'Invite {name} by mail': '{name} per E-Mail einladen',
  'Invite {name} with a link': '{name} mit einem Link einladen',
  'Invite the user {name}': 'Benutzer {name} einladen',

  '{others} and {last}': '{others} und {last}',
  // A new prediction or wager
  'This has no result any more.': 'Das hat kein Ergebnis mehr.',
  'Where you differ': 'Wo ihr euch unterscheidet',
  'You all see it much the same way.': 'Ihr seht das alle ziemlich gleich.',
  'You and {name} are {points} points apart on “{outcome}”. What does {name} know that you do not?':
    'Du und {name} liegt bei „{outcome}“ {points} Punkte auseinander. Was weiß {name}, das du nicht weißt?',
  'What a wager is good for': 'Wozu eine Wette gut ist',
  'You can also {start}.': 'Du kannst auch {start}.',
  'start with an empty form': 'mit einem leeren Formular anfangen',
  'Say how much is at stake.': 'Sag, um wie viel es geht.',
  'Filled in with the text from a group. Not saved yet.':
    'Ausgefüllt mit dem Text aus einer Gruppe. Noch nicht gespeichert.',
  'Filled in with an earlier wager. Change what is different this time. Not saved yet.':
    'Ausgefüllt mit einer früheren Wette. Ändere, was dieses Mal anders ist. Noch nicht gespeichert.',
  'Filled in with an earlier prediction. Change what is different this time. Not saved yet.':
    'Ausgefüllt mit einer früheren Vorhersage. Ändere, was dieses Mal anders ist. Noch nicht gespeichert.',
  'Not filled in: {names}.': 'Nicht ausgefüllt: {names}.',
  'Filled in with your result from “How sure are you?”. Not saved yet.':
    'Ausgefüllt mit deinem Ergebnis aus „Wie sicher bist du?“. Noch nicht gespeichert.',
  'Save it anyway: it waits on this device and is sent when there is a connection.':
    'Speichere trotzdem: Es wartet auf diesem Gerät und wird gesendet, sobald es eine Verbindung gibt.',
  'This is saved on this device and waits for a connection. If you change something, save it again.':
    'Das ist auf diesem Gerät gespeichert und wartet auf eine Verbindung. Wenn du etwas änderst, speichere es noch einmal.',
  'It will snow on New Year’s Eve': 'An Silvester schneit es',
  'How likely is it?': 'Wie wahrscheinlich ist das?',
  'Can I win more with another number?': 'Gewinne ich mit einer anderen Zahl mehr?',
  'On this day, you are reminded to say what happened.':
    'An diesem Tag wirst du daran erinnert, zu sagen, was passiert ist.',
  'Who bets with you?': 'Wer wettet mit dir?',
  'Tap whoever sees it differently': 'Tippe an, wer es anders sieht',
  'Other outcomes': 'Andere Antworten',
  'Add your name and your number, then share the link with the others.':
    'Trag deinen Namen und deine Zahl ein und teile dann den Link mit den anderen.',
  'After the login, you are back at your invitation.':
    'Nach dem Anmelden bist du wieder bei deiner Einladung.',
  'Other outcomes, details': 'Andere Antworten, Einzelheiten',
  'Your first try was saved, without your last changes.':
    'Dein erster Versuch wurde gespeichert, ohne deine letzten Änderungen.',
  'Wager with {names}': 'Mit {names} wetten',
  'Nobody is chosen, so this is a prediction just for you. You can still bet on it later.':
    'Niemand ist gewählt, also ist das eine Vorhersage nur für dich. Du kannst später noch darauf wetten.',
  'Nobody sees your number before the others have said theirs.':
    'Niemand sieht deine Zahl, bevor die anderen ihre gesagt haben.',
  'A wager has room for 8 people, you included.':
    'In einer Wette ist Platz für 8 Personen, dich eingeschlossen.',
  'What is at stake?': 'Worum geht es?',
  'Why a stake?': 'Warum ein Einsatz?',
  'Usual amounts': 'Übliche Beträge',
  'You bet at most': 'Du setzt höchstens',
  'Whoever is further off pays the others, up to this amount.':
    'Wer weiter daneben liegt, bezahlt die anderen, bis zu diesem Betrag.',
  'The others choose their own amounts. The lowest one counts for everybody.':
    'Die anderen wählen ihren eigenen Betrag. Der niedrigste gilt für alle.',
  'Who else can see it?': 'Wer kann es noch sehen?',
  '{n} more': '{n} weitere',
  'All members of the group see the wager, its numbers and your note, but only after the start.':
    'Alle Mitglieder der Gruppe sehen die Wette, ihre Zahlen und deine Notiz, aber erst nach dem Start.',
  'Only the people in the wager see it.': 'Nur die Beteiligten sehen es.',
  '{name}’s': '{name}:',
  'Next person': 'Nächste Person',

  // The frame of the site
  'Log in': 'Anmelden',
  Home: 'Start',
  Predictions: 'Vorhersagen',
  Wagers: 'Wetten',
  Groups: 'Gruppen',
  Stats: 'Statistik',
  New: 'Neu',
  'Log in again to see this page.': 'Melde dich wieder an, um diese Seite zu sehen.',
  'Logging out deletes what you wrote in this browser and have not saved.':
    'Beim Abmelden wird gelöscht, was du in diesem Browser geschrieben und nicht gespeichert hast.',
  'Load it': 'Laden',
  'Log in again': 'Wieder anmelden',
  'Look at it': 'Ansehen',
  'Accounts and privacy': 'Konten und Datenschutz',
  Contact: 'Kontakt',
  'Who runs this site?': 'Wer betreibt diese Seite?',
  'Whoever runs this site does not say who they are.':
    'Wer diese Seite betreibt, gibt hier keinen Kontakt an.',
  'This site is run by {name}.': 'Diese Seite betreibt {name}.',
  'Write to {email} if you have a question, cannot log in any more, or something is wrong.':
    'Schreib an {email}, wenn du eine Frage hast, nicht mehr hineinkommst oder etwas nicht stimmt.',
  'How sure are you?': 'Wie sicher bist du?',
  'Calculator without an account': 'Rechner ohne Konto',
  'You have no username yet.': 'Du hast noch keinen Benutzernamen.',
  'You are not logged in.': 'Du bist nicht angemeldet.',
  'Choose a username': 'Benutzernamen wählen',
  'There is a new version of this app. What you have typed stays.':
    'Es gibt eine neue Version dieser App. Was du eingegeben hast, bleibt.',
  'This browser is logged in as {name} now, no longer as {before}.':
    'Dieser Browser ist jetzt als {name} angemeldet, nicht mehr als {before}.',
  'Your account is deleted, with everything that was in it.':
    'Dein Konto ist gelöscht, mit allem, was darin war.',
  'Your session has ended.': 'Deine Sitzung ist beendet.',
  'Something could not be saved.': 'Etwas konnte nicht gespeichert werden.',
  'My groups': 'Meine Gruppen',
  Account: 'Konto',
  Menu: 'Menü',
  'All pages': 'Alle Seiten',
  'Logging out…': 'Abmelden…',
  'Log out': 'Abmelden',
  'Keyboard shortcuts': 'Tastenkürzel',
  Version: 'Version',
  'Report a bug': 'Fehler melden',
  'Source code on GitHub': 'Quellcode auf GitHub',
  'Say how sure you are, bet a little with friends, and find out who sees it more clearly.':
    'Sag, wie sicher du bist, wette ein wenig mit Freunden und finde heraus, wer klarer sieht.',
  'Settle a friendly wager fairly, whatever each side believes.':
    'Rechne eine Wette unter Freunden fair ab, egal, was jede Seite glaubt.',
  'Put a number on how likely you think something is, by comparing it with a spinner or a draw of balls.':
    'Finde eine Zahl dafür, für wie wahrscheinlich du etwas hältst: durch den Vergleich mit einem Glücksrad oder dem Ziehen von Kugeln.',
  'Wager Calculator': 'Wettrechner',
  'With a free account, everybody enters a hidden number, and you keep your wagers, rankings and statistics.':
    'Mit einem kostenlosen Konto gibt jede Person ihre Zahl verdeckt ein, und eure Wetten, Ranglisten und Statistiken bleiben erhalten.',
  'Start with friends': 'Mit Freunden starten',
  'See a finished example': 'Ein fertiges Beispiel ansehen',
  'Try it without an account': 'Ohne Konto ausprobieren',
  'Predictions for 2027': 'Vorhersagen für 2027',
  'Pick one, and write down what each of you thinks. Keep the link, and open it again when you know the result.':
    'Wählt eine aus und schreibt auf, was jede Person denkt. Bewahrt den Link auf und öffnet ihn wieder, wenn das Ergebnis feststeht.',
  'It rains on Saturday': 'Am Samstag regnet es',
  'One of us moves house in 2027': 'Jemand von uns zieht 2027 um',
  'One of the people in this wager has a new main address before 1 January 2028.':
    'Eine Person in dieser Wette hat vor dem 1. Januar 2028 einen neuen Hauptwohnsitz.',
  'One of us starts a new job in 2027': 'Jemand von uns fängt 2027 eine neue Stelle an',
  'A new employer, or working for oneself for the first time.':
    'Ein neuer Arbeitgeber oder zum ersten Mal selbstständig.',
  'All of us meet at least once in 2027': 'Wir treffen uns 2027 mindestens einmal alle',
  'Everyone in this wager is in the same room at the same time.':
    'Alle in dieser Wette sind zur selben Zeit im selben Raum.',
  'One of us visits a new country in 2027': 'Jemand von uns besucht 2027 ein neues Land',
  'A country where this person has never been. Changing planes does not count.':
    'Ein Land, in dem diese Person noch nie war. Umsteigen zählt nicht.',
  'One of us keeps a New Year’s resolution all year':
    'Jemand von uns hält einen Neujahrsvorsatz das ganze Jahr durch',
  'The resolution is named now, and kept until 31 December 2027.':
    'Der Vorsatz wird jetzt genannt und bis zum 31. Dezember 2027 eingehalten.',
  'It snows where we live on 24 December 2027': 'Am 24. Dezember 2027 schneit es bei uns',
  'One of us sees snow fall at home, at any time of that day.':
    'Jemand von uns sieht zu Hause Schnee fallen, egal zu welcher Tageszeit.',
  '2027 will be the warmest year on record': '2027 wird das wärmste Jahr seit Beginn der Messungen',
  'As in the annual report of the Copernicus Climate Change Service, early in 2028.':
    'Laut dem Jahresbericht des Copernicus-Klimawandeldienstes Anfang 2028.',
  'A European team wins the 2027 Women’s World Cup':
    'Ein europäisches Team gewinnt die Frauen-WM 2027',
  'The winner of the final of the FIFA tournament in Brazil.':
    'Sieger des Finales beim FIFA-Turnier in Brasilien.',
  'NASA launches the Artemis III crew in 2027':
    'Die NASA startet die Crew von Artemis III im Jahr 2027',
  'The rocket lifts off with astronauts before 1 January 2028.':
    'Die Rakete hebt vor dem 1. Januar 2028 mit Astronauten ab.',
  'One euro is worth more than 1.20 US dollars at the end of 2027':
    'Ein Euro ist Ende 2027 mehr als 1,20 US-Dollar wert',
  'The reference rate of the European Central Bank on its last working day of 2027.':
    'Der Referenzkurs der Europäischen Zentralbank an ihrem letzten Arbeitstag 2027.',
  'Betting is a tax on bullshit': 'Wetten sind eine Steuer auf Blödsinn',
  'Page not found': 'Seite nicht gefunden',
  'There is nothing at this address.': 'Unter dieser Adresse gibt es nichts.',
  'Go to the home page': 'Zur Startseite',
  'New prediction': 'Neue Vorhersage',
  'Save to my account': 'In meinem Konto speichern',
  Reminders: 'Erinnerungen',
  Invitation: 'Einladung',
  Group: 'Gruppe',
  'Copy guest link': 'Gast-Link kopieren',
  'Copy guest link for {name}': 'Gast-Link kopieren für {name}',
  'Share guest link': 'Gast-Link teilen',
  'Share guest link for {name}': 'Gast-Link teilen für {name}',
  'Guest link for {name}': 'Gast-Link für {name}',
  'Copy invitation link': 'Einladungslink kopieren',
  'Copy invitation link for {name}': 'Einladungslink kopieren für {name}',
  'Share invitation link': 'Einladungslink teilen',
  'Share invitation link for {name}': 'Einladungslink teilen für {name}',
  'Invitation link for {name}': 'Einladungslink für {name}',
  'Copy public link': 'Öffentlichen Link kopieren',
  'Share public link': 'Öffentlichen Link teilen',
  'Copy link': 'Link kopieren',
  'Copied.': 'Kopiert.',
  'Could not copy it. Select it here:': 'Das Kopieren ging nicht. Markiere ihn hier:',
  'This invitation could not be loaded': 'Diese Einladung konnte nicht geladen werden',
  'This link does not work any more': 'Dieser Link funktioniert nicht mehr',
  'An account needs only an email address and costs nothing: see {link}.':
    'Für ein Konto brauchst du nur eine E-Mail-Adresse, und es kostet nichts: Sieh nach, {link}.',
  'what is stored, and who can read it': 'was gespeichert wird und wer es lesen kann',
  'Log in or create an account': 'Anmelden oder Konto anlegen',
  'No connection to the server.': 'Keine Verbindung zum Server.',
  'The server has not answered yet.': 'Der Server hat noch nicht geantwortet.',
  'Trying…': 'Neuer Versuch…',
  'This is from {time} and can be out of date.':
    'Das ist der Stand vom {time}, vielleicht ist er veraltet.',

  // A guest gets an account
  'One moment…': 'Einen Moment…',
  '{n} wagers': { one: '{n} Wette', other: '{n} Wetten' },
  'Link {name} to an account': '{name} mit einem Konto verbinden',
  'Send this link to {name} only. Whoever opens it and logs in gets the place of {name} in all your wagers. It works once, until {day}.':
    'Schick diesen Link nur an {name}. Wer ihn öffnet und sich anmeldet, bekommt den Platz von {name} in allen deinen Wetten. Er funktioniert einmal, bis zum {day}.',
  'It works once, for 7 days. Ask your friend for a new one.':
    'Er funktioniert einmal, 7 Tage lang. Bitte um einen neuen.',
  'Your wagers with {name}': 'Deine Wetten mit {name}',
  'You have bet as a guest. With an account, these wagers are yours: you see them at any time, and how good your numbers were.':
    'Du hast als Gast gewettet. Mit einem Konto gehören diese Wetten dir: Du siehst sie jederzeit, und auch, wie gut deine Zahlen waren.',
  'You see the wagers after you have logged in.':
    'Du siehst die Wetten, sobald du angemeldet bist.',
  'These wagers are yours now': 'Diese Wetten gehören jetzt dir',
  '{name} sees your account in place of the guest. The results count in your statistics.':
    '{name} sieht jetzt dein Konto anstelle des Gasts. Die Ergebnisse zählen in deiner Statistik.',
  'Go to the table': 'Zum Tisch',
  'Are you {name}?': 'Bist du {name}?',
  'You can only accept with one.': 'Ohne sie kannst du nicht annehmen.',
  '{name} has bet with you under this name, without an account.':
    '{name} hat unter diesem Namen mit dir gewettet, ohne Konto.',
  'You take part in all of these wagers already.': 'Du bist bei allen diesen Wetten schon dabei.',
  'Your numbers, results and payments in them become part of your account. The people in these wagers see your name. This cannot be undone.':
    'Deine Zahlen, Ergebnisse und Zahlungen darin werden Teil deines Kontos. Die Leute in diesen Wetten sehen deinen Namen. Das lässt sich nicht rückgängig machen.',
  'Yes, these are mine': 'Ja, das sind meine',
  'Since {day}': 'Seit {day}',
  'These are not mine': 'Das sind nicht meine',
  'Are these not yours?': 'Sind das nicht deine?',
  'This link stops working, and {name} hears of it. Nothing changes in the wagers.':
    'Dieser Link geht dann nicht mehr, und {name} erfährt davon. An den Wetten ändert sich nichts.',
  'You have taken over nothing': 'Du hast nichts übernommen',
  'The link does not work any more, and {name} knows that it went to the wrong person. If you have bet with them under another name, ask them for the link of that guest.':
    'Der Link geht nicht mehr, und {name} weiß, dass er bei der falschen Person war. Wenn ihr unter einem anderen Namen gewettet habt, frag nach dem Link für diesen Gast.',
  'Whoever has opened the link for {name} says that these wagers are not theirs.':
    'Wer den Link für {name} geöffnet hat, sagt, dass das nicht die eigenen Wetten sind.',
  'The link does not work any more. Check to whom you have sent it. For a new one, tap {name} at the table.':
    'Der Link geht nicht mehr. Schau nach, wem du ihn geschickt hast. Für einen neuen tippe am Tisch auf {name}.',

  // Settings
  'How you use the app': 'Wie du die App benutzt',
  'Keyboard shortcuts are off. You can turn them on under “Account”.':
    'Tastenkürzel sind aus. Du kannst sie unter „Konto“ einschalten.',
  'How days are written': 'Wie Tage geschrieben werden',
  Automatic: 'Automatisch',
  'Also in the fields in which you enter a day. With “Automatic”, your browser decides how they look.':
    'Auch in den Feldern, in die du einen Tag einträgst. Bei „Automatisch“ entscheidet dein Browser, wie sie aussehen.',
  'DD.MM.YYYY': 'TT.MM.JJJJ',
  'DD/MM/YYYY': 'TT/MM/JJJJ',
  'MM/DD/YYYY': 'MM/TT/JJJJ',
  'YYYY-MM-DD': 'JJJJ-MM-TT',
  'Open the calendar': 'Kalender öffnen',
  'This is no day. Write it like {example}.': 'Das ist kein Tag. Schreib ihn wie {example}.',
  'Turn on now': 'Jetzt einschalten',
  'Start with the table of all wagers and predictions':
    'Mit der Tabelle aller Wetten und Vorhersagen beginnen',
  'The icon at the top left still leads to the main screen.':
    'Das Symbol oben links führt weiterhin zum Hauptbildschirm.',
  'Use keyboard shortcuts': 'Tastenkürzel benutzen',
  'Single keys then do something, for example N for a new wager. They do nothing while you type in a field.':
    'Einzelne Tasten tun dann etwas, zum Beispiel N für eine neue Wette. Während du in ein Feld schreibst, tun sie nichts.',
  'Show all shortcuts': 'Alle Tastenkürzel zeigen',

  // Statistics
  'On average you are {said}% sure, and right {right}% of the time.':
    'Im Durchschnitt bist du dir zu {said} % sicher und hast in {right} % der Fälle recht.',
  'On average {name} is {said}% sure, and right {right}% of the time.':
    'Im Durchschnitt ist sich {name} zu {said} % sicher und hat in {right} % der Fälle recht.',
  'You are a bit too sure. Leave more room for surprises.':
    'Du bist dir etwas zu sicher. Lass mehr Platz für Überraschungen.',
  'You know more than you think: you can be more sure.':
    'Du weißt mehr, als du denkst: Du kannst dir sicherer sein.',
  'That fits well: your numbers mean what they say.':
    'Das passt gut: Deine Zahlen bedeuten, was sie sagen.',
  'You and your friends': 'Du und deine Freunde',
  'Whose number was closer to what happened? The other wagers were a tie.':
    'Wessen Zahl war näher an dem, was passiert ist? Die übrigen Wetten waren unentschieden.',
  Friend: 'Person',
  'You were closer': 'Du warst näher dran',
  'They were closer': 'Die andere Person war näher dran',

  // Page of a claim
  'At the table': 'Am Tisch',
  'Search and filter in the table': 'In der Tabelle suchen und filtern',
  'Who says what': 'Wer was sagt',
  ready: 'bereit',
  'hm…': 'hm…',
  happened: 'eingetreten',
  Log: 'Verlauf',
  Reasons: 'Gründe',
  '{name} says': '{name} sagt',
  'You were closest, with {number} for what happened.':
    'Du warst am nächsten dran, mit {number} für das, was passiert ist.',
  '{names} were closest, with {number} for what happened.':
    '{names} waren am nächsten dran, mit {number} für das, was passiert ist.',
  '{name} was closest, with {number} for what happened.':
    '{name} war am nächsten dran, mit {number} für das, was passiert ist.',
  'You gave it only {given}%. What did you miss? A surprise is a good teacher.':
    'Du hast dem nur {given} % gegeben. Was hast du übersehen? Aus Überraschungen lernt man am meisten.',
  'You gave it {given}%. You were unsure, and that was reasonable.':
    'Du hast dem {given} % gegeben. Du warst unsicher, und das war vernünftig.',
  'You gave it {given}%. You saw it coming.':
    'Du hast dem {given} % gegeben. Du hast es kommen sehen.',
  'What does the score mean?': 'Was bedeutet die Punktzahl?',
  Details: 'Details',
  // The table with everything
  People: 'Personen',
  Day: 'Tag',
  'Result known': 'Ergebnis bekannt',
  'Result expected': 'Ergebnis erwartet',
  Result: 'Ergebnis',
  'Your score': 'Deine Punktzahl',
  Number: 'Zahl',
  'Won or lost': 'Gewonnen oder verloren',
  Columns: 'Spalten',
  'Columns ({n} compared)': 'Spalten ({n} verglichen)',
  'Compare with': 'Vergleichen mit',
  'Nobody yet: this needs a wager that has started.':
    'Noch niemand: Dafür braucht es eine Wette, die begonnen hat.',
  'Up to {n} people, beside your own columns.':
    'Bis zu {n} Personen, neben deinen eigenen Spalten.',
  'For each person': 'Für jede Person',
  'All of these together': 'Alle hier zusammen',
  'average of {n}': 'Durchschnitt von {n}',
  '{won} won, {lost} lost': '{won} gewonnen, {lost} verloren',
  'Columns of somebody else, to compare. Several are possible.':
    'Spalten von jemand anderem, zum Vergleichen. Mehrere sind möglich.',
  'Only these columns for each person': 'Nur diese Spalten für jede Person',
  'See the details': 'Einzelheiten ansehen',
  'Width of the details': 'Breite der Einzelheiten',
  'Close the details': 'Einzelheiten schließen',
  'Details beside the table': 'Einzelheiten neben der Tabelle',
  'Open the page': 'Seite öffnen',
  'Beside others, your score of a wager is that of your number in the wager alone, so that it is fair. Averages are only comparable if they are about the same wagers.':
    'Neben anderen zählt bei einer Wette nur deine Zahl aus der Wette, damit es fair ist. Durchschnitte sind nur vergleichbar, wenn es um die gleichen Wetten geht.',
  'You win or lose': 'Du gewinnst oder verlierst',
  'Wagers and predictions': 'Wetten und Vorhersagen',
  'What only your groups can see is missing here at the moment.':
    'Was nur deine Gruppen sehen, fehlt hier im Moment.',
  'There is nothing yet. What do you think will happen?':
    'Hier ist noch nichts. Was wird deiner Meinung nach passieren?',
  'Nothing matches this search.': 'Nichts passt zu dieser Suche.',
  'Scores: 0 is perfect, 2 is the worst. A blind guess between two outcomes gets 0.50. Your earlier numbers count too, for as long as you kept them.':
    'Punktzahl: 0 ist perfekt, 2 ist am schlechtesten. Blind raten zwischen zwei Möglichkeiten ergibt 0,50. Auch deine früheren Zahlen zählen, so lange du sie behalten hast.',
  'Show everything': 'Alles zeigen',
  Filters: 'Filter',
  State: 'Stand',
  Kind: 'Art',
  'Result due': 'Ergebnis fällig',
  Finished: 'Beendet',
  All: 'Alle',
  Both: 'Beides',
  Search: 'Suchen',
  'Claim, outcome or person': 'Aussage, Möglichkeit oder Person',
  'Sort by': 'Sortieren nach',
  'Last changed': 'Zuletzt geändert',
  'Earliest day first': 'Frühester Tag zuerst',
  'Latest day first': 'Spätester Tag zuerst',
  'Best score first': 'Beste Punktzahl zuerst',
  'Worst score first': 'Schlechteste Punktzahl zuerst',
  'Most won first': 'Höchster Gewinn zuerst',
  'Most lost first': 'Höchster Verlust zuerst',
  'Fewer filters': 'Weniger Filter',
  'More filters': 'Mehr Filter',
  With: 'Mit',
  everybody: 'allen',
  'Seen by': 'Gesehen von',
  'no matter who': 'egal von wem',
  'the public link': 'der öffentliche Link',
  'any group': 'irgendeine Gruppe',
  'With a public link, or seen by a group': 'Mit öffentlichem Link, oder von einer Gruppe gesehen',
  Whose: 'Von wem',
  'mine and those of others': 'von mir und von anderen',
  'only mine': 'nur von mir',
  'only those of others': 'nur von anderen',
  'those that I have left': 'die ich verlassen habe',
  From: 'Ab',
  Before: 'Vor',
  'Nobody: a prediction': 'Niemand: eine Vorhersage',
  'New prediction or wager': 'Neue Vorhersage oder Wette',
  'How likely is it, in percent?': 'Wie wahrscheinlich ist es, in Prozent?',
  'Who bets with you? (optional)': 'Wer wettet mit dir? (freiwillig)',
  'What does {name} say?': 'Was sagt {name}?',
  'How likely is it for {name}, in percent?': 'Wie wahrscheinlich ist es für {name}, in Prozent?',
  'Everyone bets at most': 'Jeder setzt höchstens',
  'Save prediction': 'Vorhersage speichern',
  'More fields': 'Mehr Felder',
  'Not sure how likely? Find out': 'Nicht sicher, wie wahrscheinlich? Finde es heraus',
  'No connection: save it anyway. It is sent when the connection is back.':
    'Keine Verbindung: Speichere trotzdem. Es wird gesendet, sobald die Verbindung wieder da ist.',
  'The state': 'Der Stand',
  'The kind': 'Die Art',
  'With you, or only between others': 'Mit dir, oder nur zwischen anderen',
  'Who takes part. Several are possible.': 'Wer dabei ist. Mehrere sind möglich.',
  'A group that can see it': 'Eine Gruppe, die es sieht',
  'The day of the result, or on which it is expected':
    'Der Tag des Ergebnisses, oder an dem es erwartet wird',
  'The order. With - the other way round.': 'Die Reihenfolge. Mit - andersherum.',
  'What can I search for?': 'Wonach kann ich suchen?',
  'Type any words of the claim, the outcomes or the names. The filters write these parts for you, and you can type them too:':
    'Schreib beliebige Wörter aus der Aussage, den Möglichkeiten oder den Namen. Diese Teile schreiben die Filter für dich, und du kannst sie auch selbst schreiben:',
  'The address of the page has the search in it, so you can keep it as a bookmark.':
    'Die Suche steht in der Adresse der Seite, du kannst sie also als Lesezeichen behalten.',
  '“{text}” is saved on this device. It is sent when there is a connection.':
    '„{text}“ ist auf diesem Gerät gespeichert. Es wird gesendet, sobald es eine Verbindung gibt.',
  '“{text}” is saved.': '„{text}“ ist gespeichert.',
  '“{text}” is saved. Only you see it.': '„{text}“ ist gespeichert. Nur du siehst es.',
  '{open} or {bet}': '{open} oder {bet}',
  'Open it': 'Öffnen',
  'bet on it': 'darauf wetten',
  '{found} of {n} entries': { one: '{found} von {n} Eintrag', other: '{found} von {n} Einträgen' },

  // Predictions and wagers in lists
  'You say {numbers}': 'Du sagst {numbers}',
  'Result: {result}': 'Ergebnis: {result}',
  'Result expected on {day}': 'Ergebnis erwartet am {day}',
  'Your score: {score}': 'Deine Punktzahl: {score}',
  'Nothing is shared at the moment. To share something, open a prediction or wager of yours and look under “More”. For a new wager, you can also choose its groups in the form.':
    'Im Moment ist nichts geteilt. Um etwas zu teilen, öffne eine Vorhersage oder Wette von dir und schau unter „Mehr“. Bei einer neuen Wette kannst du ihre Gruppen auch im Formular wählen.',
  'Shared predictions and wagers': 'Geteilte Vorhersagen und Wetten',
  'Withdrawn predictions': 'Zurückgezogene Vorhersagen',
  '{name} withdrew a prediction on {time}. It was shared since {start}.':
    '{name} hat am {time} eine Vorhersage zurückgezogen. Sie war seit {start} geteilt.',
  '{names}, since {time}': '{names}, seit {time}',
  'With all numbers of {names}': 'Mit allen Zahlen von {names}',
  you: 'dir',
  'It waits for answers': 'Sie wartet auf Antworten',
  Wager: 'Wette',
  Prediction: 'Vorhersage',
  'Result disputed': 'Ergebnis strittig',
  'Your answer is missing': 'Deine Antwort fehlt',
  'Result proposed': 'Ergebnis vorgeschlagen',
  'Cancelling proposed': 'Absage vorgeschlagen',
  'Change proposed': 'Änderung vorgeschlagen',
  'Question about a group': 'Frage zu einer Gruppe',
  Due: 'Fällig',
  'Block {name}': '{name} blockieren',
  'Block {name}?': '{name} blockieren?',
  Block: 'Blockieren',
  'All their open invitations go from your start page, and you get no mails about new ones. They do not notice. Wagers that you have together go on as before, also with mails and notifications, and a link that they send you still works. You can undo this on your account page.':
    'Alle ihre offenen Einladungen verschwinden von deiner Startseite, und du bekommst keine Mails über neue. Sie merken nichts davon. Gemeinsame Wetten gehen weiter wie bisher, auch mit Mails und Benachrichtigungen, und ein Link, den sie dir schicken, funktioniert noch. Du kannst das auf deiner Kontoseite rückgängig machen.',
  'no valid result': 'kein gültiges Ergebnis',
  'Waiting for others to answer': 'Wartet auf die Antwort der anderen',
  'Deleted account': 'Gelöschtes Konto',
  'You win and lose nothing.': 'Du gewinnst und verlierst nichts.',
  'You win {amount}.': 'Du gewinnst {amount}.',
  'You lose {amount}.': 'Du verlierst {amount}.',

  // The page of an invitation
  'You are invited to a wager': 'Du bist zu einer Wette eingeladen',
  'A wager between friends: everybody says how likely something is, and whoever is further off pays the others. This site only does the calculation. No money goes through it.':
    'Eine Wette unter Freunden: Alle sagen, wie wahrscheinlich etwas ist, und wer weiter danebenliegt, zahlt den anderen. Diese Seite rechnet nur. Hier fließt kein Geld.',
  'You see what it is about after you have logged in.':
    'Worum es geht, siehst du nach dem Anmelden.',
  'Invited by email': 'Per E-Mail eingeladen',
  'What do you think?': 'Was denkst du?',
  'Do not take part': 'Nicht mitmachen',
  'Do not take part?': 'Nicht mitmachen?',
  '{name} sees that you do not take part.': '{name} sieht, dass du nicht mitmachst.',
  'Whoever has invited you': 'Wer dich eingeladen hat,',
  'The invitation ends.': 'Die Einladung endet.',
  'This link stops working.': 'Dieser Link funktioniert dann nicht mehr.',
  'Your numbers': 'Deine Zahlen',
  'Sending…': 'Wird gesendet …',
  'Take part': 'Mitmachen',
  'The wager has changed since you have typed your numbers, and nothing was sent. Read it again, and check your numbers before you take part.':
    'Die Wette hat sich geändert, seit du deine Zahlen eingegeben hast, und nichts wurde gesendet. Lies sie noch einmal und prüfe deine Zahlen, bevor du mitmachst.',
  'Known by {day}': 'Bekannt bis {day}',
  'You can only take part with one. What you type stays here until you close this tab.':
    'Nur mit einer Verbindung kannst du mitmachen. Was du eingibst, bleibt hier, bis du diesen Tab schließt.',
  'Nobody sees your numbers, amount and note before the wager starts. Until then you can change them or leave.':
    'Niemand sieht deine Zahlen, deinen Betrag und deine Notiz, bevor die Wette beginnt. Bis dahin kannst du sie ändern oder aussteigen.',
  'When does it start?': 'Wann beginnt sie?',
  'It starts when nobody is missing any more. An invitation that nobody answers stops counting after 7 days, and whoever has invited can start earlier.':
    'Sie beginnt, wenn niemand mehr fehlt. Eine Einladung ohne Antwort zählt nach 7 Tagen nicht mehr, und wer eingeladen hat, kann auch früher beginnen.',
  'After that, all who take part and the groups see them, and the wager counts.':
    'Danach sehen alle, die dabei sind, und die Gruppen sie, und die Wette zählt.',
  'After that, all who take part see them, and the wager counts.':
    'Danach sehen alle, die dabei sind, sie, und die Wette zählt.',
  'You take part as {name}.': 'Du machst als {name} mit.',
  'you are one of them': 'auch du',
  'Everybody there, now or later, sees all numbers, notes and amounts, also yours, after the start, and who has to pay. If you take part, you agree to that.':
    'Alle dort, jetzt oder später, sehen nach dem Beginn alle Zahlen, Notizen und Beträge, auch deine, und wer zahlen muss. Wenn du mitmachst, bist du damit einverstanden.',
  'See the whole wager': 'Die ganze Wette ansehen',
  Agree: 'Zustimmen',
  'I do not agree': 'Ich stimme nicht zu',
  'Next, you enter what {names} say. Until then, your number and your amount stay hidden.':
    'Als Nächstes gibst du ein, was {names} sagen. Bis dahin bleiben deine Zahl und dein Betrag verborgen.',
  'Next, you enter what {names} say, one after the other.':
    'Als Nächstes gibst du nacheinander ein, was {names} sagen.',
  'Ask {name}, and type in the answers.': 'Frag {name} und gib die Antworten ein.',
  'Or hand over the device, so that both of you answer without knowing the number of the other. That is the most honest way.':
    'Oder gib das Gerät weiter, damit ihr beide antwortet, ohne die Zahl des anderen zu kennen. Das ist am ehrlichsten.',
  'Or hand over the device, so that nobody hears the number before all have said theirs.':
    'Oder gib das Gerät weiter, damit niemand die Zahl hört, bevor alle ihre gesagt haben.',
  'Everyone chooses an amount. The lowest one counts for everybody.':
    'Alle wählen einen Betrag. Der niedrigste gilt für alle.',
  'Save wager': 'Wette speichern',
  'All time': 'Gesamte Zeit',
  'Last 12 months': 'Letzte 12 Monate',
  'Last 3 months': 'Letzte 3 Monate',
  'See these in the table': 'Diese in der Tabelle ansehen',
  Table: 'Tabelle',
  Statistics: 'Statistik',
  View: 'Ansicht',
  'Table or statistics': 'Tabelle oder Statistik',
  'Statistics of': 'Statistik von',
  'Statistics of {name}': 'Statistik von {name}',
  '{name} (guest)': '{name} (Gast)',
  'Only numbers in wagers that you can see count here, not the predictions of {name}.':
    'Hier zählen nur Zahlen aus Wetten, die du sehen kannst, nicht die Vorhersagen von {name}.',
  'You have no results here. These people have some:':
    'Du hast hier keine Ergebnisse. Diese Personen haben welche:',
  '{name} has no results here. These people have some:':
    '{name} hat hier keine Ergebnisse. Diese Personen haben welche:',
  '{name} and the others': '{name} und die anderen',
  '{name} was closer': '{name} war näher dran',
  'The other was closer': 'Die andere Person war näher dran',
  'Wagers with a number of somebody. The statistics are about them then.':
    'Wetten mit einer Zahl von jemandem. Die Statistik handelt dann von dieser Person.',
  '{n} results': { one: '{n} Ergebnis', other: '{n} Ergebnisse' },
  '{found} of {n} results': {
    one: '{found} von {n} Ergebnis',
    other: '{found} von {n} Ergebnissen',
  },
  // Inviting somebody to a wager
  'If friends of yours have wagers with {name} as a guest too, they can each send a link of their own, also if they use another name.':
    'Wenn auch Freunde von dir mit {name} als Gast gewettet haben, kann jeder von ihnen einen eigenen Link schicken, auch wenn der Gast dort anders heißt.',
  'Invite someone else': 'Noch jemanden einladen',
  'Make a link': 'Link erstellen',
  'You can only invite somebody with one.': 'Nur mit einer kannst du jemanden einladen.',
  'Who takes part: {people}.': 'Wer mitmacht: {people}.',
  'Your last numbers are not sent yet. After that, you can add a guest.':
    'Deine letzten Zahlen sind noch nicht gesendet. Danach kannst du einen Gast hinzufügen.',
  Guest: 'Gast',
  Username: 'Benutzername',
  'Email address': 'E-Mail-Adresse',
  Name: 'Name',
  'Whoever has an account sees the invitation in the app, so you need not send a link. For everybody else, there is one: it is for one person and works once. With it, they also take over your wagers with a guest of the same name.':
    'Wer ein Konto hat, sieht die Einladung in der App, du musst also keinen Link schicken. Für alle anderen gibt es einen: Er ist für eine Person und funktioniert einmal. Damit übernehmen sie auch deine Wetten mit einem Gast, der gleich heißt.',
  'With the link, {name} also takes over all your wagers with a guest of this name.':
    'Mit dem Link übernimmt {name} auch alle deine Wetten mit einem Gast, der so heißt.',
  'What do you call {email}?': 'Wie nennst du {email}?',
  'The others see this name, and not the address.':
    'Die anderen sehen diesen Namen und nicht die Adresse.',
  'Say what you call this person.': 'Sag, wie du diese Person nennst.',
  'The others would see this address. Say what you call this person.':
    'Die anderen würden diese Adresse sehen. Sag, wie du diese Person nennst.',
  'Enter their numbers myself': 'Die Zahlen selbst eintippen',
  'Enter their numbers myself: {label}': 'Die Zahlen selbst eintippen: {label}',
  'Save and start': 'Speichern und starten',
  '{name} takes part as a guest then. The link goes on working: with it, they can take over the wager later.':
    '{name} macht dann als Gast mit. Der Link funktioniert weiter: Damit lässt sich die Wette später übernehmen.',
  'Nobody is missing any more, so the wager starts, and everybody sees all numbers.':
    'Dann fehlt niemand mehr: Die Wette beginnt, und alle sehen alle Zahlen.',
  '{inviter} has bet with you under this name, without an account. If you take part, these wagers become yours too, and this cannot be undone. If they are not yours, do not take part: the link is for somebody else.':
    '{inviter} hat unter diesem Namen mit dir gewettet, ohne Konto. Wenn du mitmachst, gehören diese Wetten auch dir, und das lässt sich nicht rückgängig machen. Wenn es nicht deine sind, mach nicht mit: Der Link ist für jemand anderen.',
  '{name} sees the invitation in the app.': '{name} sieht die Einladung in der App.',
  'Send a link as well': 'Zusätzlich einen Link schicken',
  // The picture of the user
  'This file is no picture that your browser can read. Choose another one.':
    'Diese Datei ist kein Bild, das dein Browser lesen kann. Wähle eine andere.',
  'Your picture is saved.': 'Dein Bild ist gespeichert.',
  'Your picture is removed.': 'Dein Bild ist entfernt.',
  'Your picture': 'Dein Bild',
  'Your picture is for people in your groups and wagers, and for those whom you invite.':
    'Dein Bild sehen Leute aus deinen Gruppen und Wetten, und alle, die du einlädst.',
  'Change the picture': 'Bild ändern',
  'Choose a picture': 'Bild auswählen',
  'Remove the picture': 'Bild entfernen',
  // Why all this?
  'We are often more sure than we should be. Wagers with friends show that in a friendly way, and with practice one gets better. Here is how.':
    'Wir sind uns oft sicherer, als wir sein sollten. Wetten mit Freunden zeigen das auf nette Art, und mit Übung wird man besser. So geht es.',
  'What is epistemology?': 'Was ist Epistemologie?',
  'The part of philosophy that asks what we know, and how.':
    'Der Teil der Philosophie, der fragt, was wir wissen und woher.',
  'Epistemology asks: what is knowledge, and when is a belief justified? One practical answer is that beliefs are not simply true or false. You hold each one more or less strongly, for example at 70%. Philosophers call this number a credence.':
    'Die Epistemologie oder Erkenntnistheorie fragt: Was ist Wissen, und wann ist eine Überzeugung gerechtfertigt? Eine praktische Antwort lautet: Man glaubt etwas nicht einfach oder glaubt es nicht, sondern mehr oder weniger stark, zum Beispiel zu 70 %. In der Philosophie heißt diese Zahl Glaubensgrad.',
  'New evidence moves the number up or down. Bayes’ rule says how far: much if the evidence fits only one of the answers, and little if it fits all of them.':
    'Neue Hinweise verschieben die Zahl nach oben oder unten. Der Satz von Bayes sagt, wie weit: viel, wenn der Hinweis nur zu einer der Antworten passt, und wenig, wenn er zu allen passt.',
  'And what do wagers have to do with it? In 1926, the philosopher Frank Ramsey proposed to measure how strongly somebody believes something by the wagers that they would accept. This app does just that. Over time, you also see whether your numbers are calibrated: whether what you call 70% happens in 70% of the cases.':
    'Und was haben Wetten damit zu tun? 1926 schlug der Philosoph Frank Ramsey vor, die Stärke einer Überzeugung daran zu messen, welche Wetten jemand annehmen würde. Genau das macht diese App. Mit der Zeit siehst du auch, ob deine Zahlen kalibriert sind: ob das, was du mit 70 % bewertest, in 70 % der Fälle eintritt.',
  'What is epistemic hygiene?': 'Was ist epistemische Hygiene?',
  'Small habits that keep wrong beliefs away.':
    'Kleine Gewohnheiten, die falsche Überzeugungen fernhalten.',
  'You wash your hands so that you do not get ill, and do not make others ill. Epistemic hygiene is the same for beliefs: with a few habits, you catch fewer wrong ones, and pass on fewer.':
    'Du wäschst dir die Hände, um nicht krank zu werden und niemanden anzustecken. Epistemische Hygiene ist dasselbe für Überzeugungen: Mit ein paar Gewohnheiten fängst du dir weniger falsche ein und gibst weniger davon weiter.',
  'Say your number first.': 'Sag zuerst deine Zahl.',
  'Whoever hears the others before is pulled towards them. That is why numbers stay hidden here at first.':
    'Wer vorher die anderen hört, wird zu ihnen hingezogen. Deshalb bleiben die Zahlen hier zuerst verborgen.',
  'Ask where you know it from.': 'Frag dich, woher du es weißt.',
  'Have you seen it, or only heard it often? Hearing it five times from the same source counts once.':
    'Hast du es gesehen oder nur oft gehört? Fünfmal aus derselben Quelle zählt einmal.',
  'Look for what speaks against it.': 'Such nach dem, was dagegen spricht.',
  'What would you expect to see if you were wrong? Then look for exactly that.':
    'Was müsstest du sehen, wenn du falsch liegst? Such genau danach.',
  'Change your mind in small steps.': 'Ändere deine Meinung in kleinen Schritten.',
  'From 80% to 65% is no defeat. You only take in what is new.':
    'Von 80 % auf 65 % ist keine Niederlage. Du nimmst nur auf, was neu ist.',
  'Write it down.': 'Schreib es auf.',
  'Afterwards, we all believe that we knew it before. A saved number does not.':
    'Hinterher glauben wir alle, wir hätten es gewusst. Eine gespeicherte Zahl glaubt das nicht.',
  '{name} has not confirmed it yet': '{name} hat es noch nicht bestätigt',
  'Why all this?': 'Wozu das Ganze?',
  'Why all this? In 30 seconds:': 'Wozu das Ganze? In 30 Sekunden:',
  'For the curious': 'Für Neugierige',
  'Read it': 'Lesen',
  'Not now': 'Nicht jetzt',
  'All of them': 'Alle',
  'Next: {title}': 'Weiter: {title}',
  'You say': 'Du sagst',
  'You believe': 'Du glaubst',
  'Of 10 things that you call this likely, about {n} should happen.':
    'Von 10 Dingen, die du so wahrscheinlich nennst, sollten etwa {n} eintreten.',
  'You say what you believe. No other number gives you more on average.':
    'Du sagst, was du glaubst. Keine andere Zahl bringt dir im Schnitt mehr.',
  'With {stake} at stake, this costs you {cost} on average.':
    'Bei einem Einsatz von {stake} kostet dich das im Schnitt {cost}.',
  'Why bet with friends?': 'Warum mit Freunden wetten?',
  'Talk is cheap. A small stake makes us think.':
    'Reden kostet nichts. Ein kleiner Einsatz bringt uns zum Nachdenken.',
  'It costs nothing to say “I am sure”. With something at stake, even a cookie, we ask ourselves: am I really?':
    '„Ich bin sicher“ zu sagen, kostet nichts. Geht es um etwas, und sei es ein Keks, fragen wir uns: Bin ich das wirklich?',
  'That is the point here. A wager shows who sees something that you do not see, and later who was closer to the truth. The amount does not matter much.':
    'Genau darum geht es hier. Eine Wette zeigt, wer etwas sieht, das du nicht siehst, und später, wer näher an der Wahrheit war. Der Betrag ist nicht so wichtig.',
  'What if there are more than two answers?': 'Was, wenn es mehr als zwei Antworten gibt?',
  'Then even your favorite is often wrong.': 'Dann ist auch dein Favorit oft falsch.',
  'Your favorite is the answer that you find most likely. You are wrong if any other answer happens, no matter which.':
    'Dein Favorit ist die Antwort, die du am wahrscheinlichsten findest. Du liegst falsch, wenn irgendeine andere eintritt, egal welche.',
  'For example, the weather on Sunday: sun 40%, clouds 35%, rain 25%. Sun is your favorite, but in 60% of such cases it is cloudy or it rains. So you expect to be wrong 6 times in 10.':
    'Zum Beispiel das Wetter am Sonntag: Sonne 40 %, Wolken 35 %, Regen 25 %. Sonne ist dein Favorit, aber in 60 % solcher Fälle ist es bewölkt oder es regnet. Du erwartest also, 6 von 10 Malen falsch zu liegen.',
  'That is no mistake. With many answers, one is rarely very sure. Only ask yourself whether it fits: would you be surprised if your favorite did not happen?':
    'Das ist kein Fehler. Bei vielen Antworten ist man selten sehr sicher. Frag dich nur, ob es passt: Wärst du überrascht, wenn dein Favorit nicht eintritt?',
  'What does 70% mean?': 'Was bedeuten 70 %?',
  'A number for “maybe” that you can check later.':
    'Eine Zahl für „vielleicht“, die man später überprüfen kann.',
  'One result cannot tell whether a number was good. Many can. If everything that you call 70% happens, you were not sure enough.':
    'Ein einzelnes Ergebnis sagt nicht, ob eine Zahl gut war. Viele schon. Wenn alles eintritt, was du mit 70 % bewertest, warst du nicht sicher genug.',
  'How do I find my number?': 'Wie finde ich meine Zahl?',
  'Start with how often such things happen.': 'Fang damit an, wie oft so etwas passiert.',
  'Look from the outside.': 'Schau von außen darauf.',
  'How often do things like this happen? If 3 of the last 10 building projects were ready on time, start near 30%.':
    'Wie oft passiert so etwas? Wenn 3 der letzten 10 Bauprojekte pünktlich fertig wurden, fang bei etwa 30 % an.',
  'Then look at this case.': 'Dann schau auf diesen Fall.',
  'What is different here? Move the number, but only a little.':
    'Was ist hier anders? Verschiebe die Zahl, aber nur ein wenig.',
  'Imagine that you are wrong.': 'Stell dir vor, du liegst falsch.',
  'If a good reason comes to mind quickly, you are too sure.':
    'Wenn dir schnell ein guter Grund einfällt, bist du zu sicher.',
  'Find your number by comparing it with a spinner':
    'Finde deine Zahl, indem du sie mit einem Glücksrad vergleichst',
  'Why is my honest number the best one?': 'Warum ist meine ehrliche Zahl die beste?',
  'Try it: to say more than you believe costs you.':
    'Probier es aus: Mehr zu sagen, als du glaubst, kostet dich etwas.',
  'This is what the Brier score does, which decides who gets how much. No trick wins more, only knowing more.':
    'Dafür sorgt der Brier-Score, der bestimmt, wer wie viel bekommt. Kein Trick gewinnt mehr, nur mehr Wissen.',
  'Why not simply even odds?': 'Warum nicht einfach eins zu eins?',
  'Because two people are rarely equally sure.': 'Weil zwei Menschen selten gleich sicher sind.',
  'You say 70%, Bob says 45%.': 'Du sagst 70 %, Bob sagt 45 %.',
  'Even odds, for 5 €': 'Eins zu eins, um 5 €',
  'You expect to win 2.00 €, Bob expects only 0.50 €.':
    'Du erwartest 2,00 € Gewinn, Bob nur 0,50 €.',
  'With your numbers, for up to 10 €': 'Mit euren Zahlen, um höchstens 10 €',
  'Both of you expect to win the same: 0.63 €.': 'Ihr erwartet beide gleich viel Gewinn: 0,63 €.',
  'And if you say 70% and Bob says 90%? With even odds, both want the same side, so there is no wager. Here there is one.':
    'Und wenn du 70 % sagst und Bob 90 %? Bei eins zu eins wollen beide dieselbe Seite, also gibt es keine Wette. Hier schon.',
  'Why am I too sure?': 'Warum bin ich mir zu sicher?',
  'Most people are, above all with hard questions.':
    'Das sind die meisten, vor allem bei schwierigen Fragen.',
  'We remember the reasons for our opinion and forget to look for the others. That feels like knowledge.':
    'Wir erinnern uns an die Gründe für unsere Meinung und vergessen, nach den anderen zu suchen. Das fühlt sich an wie Wissen.',
  'What helps: quick feedback, many small predictions, and friends who disagree.':
    'Was hilft: schnelle Rückmeldung, viele kleine Vorhersagen und Freunde, die es anders sehen.',
  'See how sure you should be': 'Sieh nach, wie sicher du sein solltest',
  'What is a good question?': 'Was ist eine gute Frage?',
  'One that nobody needs to argue about later.': 'Eine, über die später niemand streiten muss.',
  'It has an end.': 'Sie hat ein Ende.',
  'Not “soon”, but “before 1 March”.': 'Nicht „bald“, sondern „vor dem 1. März“.',
  'Anybody can check it.': 'Alle können sie überprüfen.',
  'Not “the party is good”, but “the last guest leaves after 2 o’clock”.':
    'Nicht „die Party wird gut“, sondern „der letzte Gast geht nach 2 Uhr“.',
  'You disagree about it.': 'Ihr seht sie verschieden.',
  'If all say 95%, look for another question.': 'Wenn alle 95 % sagen, sucht eine andere Frage.',
  'Was I wrong?': 'Lag ich falsch?',
  'One surprise can be bad luck. Ten are a pattern.':
    'Eine Überraschung kann Pech sein. Zehn sind ein Muster.',
  'You said 90% and it did not happen? That alone is no mistake: it should happen 1 time in 10.':
    'Du hast 90 % gesagt, und es ist nicht passiert? Das allein ist kein Fehler: In 1 von 10 Fällen soll das so sein.',
  'Ask two questions. Did somebody else see it coming, and what did they know? And how often does this happen to you at 90%?':
    'Stell dir zwei Fragen. Hat es jemand kommen sehen, und was wusste die Person? Und wie oft passiert dir das bei 90 %?',
  'Is this gambling?': 'Ist das Glücksspiel?',
  'No. Nobody earns money with your wagers.': 'Nein. Niemand verdient an euren Wetten.',
  'Gambling lives from chance, big hopes and a house that always wins. Here there is no house: what one friend loses, another one gets, and no money moves through this site.':
    'Glücksspiel lebt vom Zufall, von großen Hoffnungen und einer Bank, die immer gewinnt. Hier gibt es keine Bank: Was die einen verlieren, bekommen die anderen, und über diese Seite fließt kein Geld.',
  'Keep the stakes so small that losing is funny. If it is ever hard for you to stop betting, please do not use this app, and talk to somebody about it.':
    'Haltet die Einsätze so klein, dass Verlieren lustig ist. Falls es dir je schwerfällt, mit dem Wetten aufzuhören, benutze diese App bitte nicht und sprich mit jemandem darüber.',
  Main: 'Hauptmenü',
  'Menu of {name}': 'Menü von {name}',
  'Show people from': 'Zeige Leute aus',
  everywhere: 'überall',
  'Not in this group': 'Nicht in dieser Gruppe',
  'Not in this group, only chosen for now': 'Nicht in dieser Gruppe, nur gerade ausgewählt',
  'Why do you think so?': 'Warum glaubst du das?',
  'When you were this sure before, you were wrong {wrong} of {all} times.':
    'Als du dir früher so sicher warst, lagst du {wrong} von {all} Mal falsch.',
  'Imagine that you are wrong. What was the reason?':
    'Stell dir vor, du liegst falsch. Woran lag es?',
  'No answer is more likely than the others for you. That is as good as tossing a coin.':
    'Keine Antwort ist für dich wahrscheinlicher als die anderen. Das ist so gut wie eine Münze zu werfen.',
  'You expect to be never wrong about this. Really never?':
    'Du erwartest, hier nie falsch zu liegen. Wirklich nie?',
  'Several answers are equally likely for you, and none is more likely.':
    'Mehrere Antworten sind für dich gleich wahrscheinlich, und keine ist wahrscheinlicher.',
  'What does “wrong” mean here?': 'Was heißt hier „falsch“?',
  'You expect that your most likely answer is wrong about {n} times in 10.':
    'Du erwartest, dass deine wahrscheinlichste Antwort etwa {n} von 10 Malen falsch ist.',
  'You expect to be wrong almost half of the time.':
    'Du erwartest, fast jedes zweite Mal falsch zu liegen.',
  'You expect to be wrong about 1 time in 3.': 'Du erwartest, etwa 1 von 3 Malen falsch zu liegen.',
  'You expect to be wrong about 1 time in {n}.':
    'Du erwartest, etwa 1 von {n} Malen falsch zu liegen.',
  '{names} are not in your group, so no group is chosen. A wager does not add anybody to a group.':
    {
      one: '{names} ist nicht in deiner Gruppe, deshalb ist keine Gruppe ausgewählt. Eine Wette nimmt niemanden in eine Gruppe auf.',
      other:
        '{names} sind nicht in deiner Gruppe, deshalb ist keine Gruppe ausgewählt. Eine Wette nimmt niemanden in eine Gruppe auf.',
    },
  'When do you expect the result?': 'Wann erwartest du das Ergebnis?',
  '7 days earlier': '7 Tage früher',
  '1 day earlier': '1 Tag früher',
  '1 day later': '1 Tag später',
  '7 days later': '7 Tage später',
  'Usual days': 'Übliche Tage',
  'In a week': 'In einer Woche',
  'In a month': 'In einem Monat',
  'In a year': 'In einem Jahr',
  'No idea': 'Keine Ahnung',
  'Back to the form': 'Zurück zum Formular',
  'Between {names}': 'Zwischen {names}',
  'Say what the wager is about.': 'Sag, worum es bei der Wette geht.',
  'Wager between {names}': 'Wette zwischen {names}',
  'Tap a friend to bet with them': 'Tippe auf jemanden, um zu wetten',
  'Begin with something whose result you will know soon. Then you see how good your prediction was. Nobody here to bet with? Start with a prediction of your own.':
    'Beginne mit etwas, dessen Ergebnis du bald kennst. Dann siehst du, wie gut deine Vorhersage war. Niemand zum Wetten da? Beginne mit einer eigenen Vorhersage.',
  'Each of them chooses an amount. The lowest one counts for everybody.':
    'Alle wählen einen eigenen Betrag. Der niedrigste gilt für alle.',
  'Nobody is chosen. Tap yourself for a prediction, and others too for a wager.':
    'Niemand ist ausgewählt. Tippe auf dich für eine Vorhersage, und auch auf andere für eine Wette.',
  'A wager needs two people. Tap yourself or somebody else.':
    'Für eine Wette braucht es zwei. Tippe auf dich oder auf jemand anderen.',
  '{names} have accounts and bet there. Tap yourself to bet with them.': {
    one: '{names} hat ein eigenes Konto und wettet dort. Tippe auf dich, um mitzuwetten.',
    other: '{names} haben eigene Konten und wetten dort. Tippe auf dich, um mitzuwetten.',
  },
}

/** What each language needs: the same texts, with the same ones depending on a number */
export type Dictionary = {
  [Key in keyof typeof de]: (typeof de)[Key] extends string
    ? string
    : { one: string; other: string }
}
export default de
