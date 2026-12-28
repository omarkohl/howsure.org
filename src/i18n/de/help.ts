/** How to use the app */
const help = {
  Help: 'Hilfe',
  'Help: {title}': 'Hilfe: {title}',
  'All help': 'Die ganze Hilfe',
  'How it works': 'So funktioniert es',
  'Choose who takes part, and write down what you do not agree on.':
    'Wähle, wer mitmacht, und schreib auf, worüber ihr euch nicht einig seid.',
  'Everybody says how likely it is, without seeing the numbers of the others.':
    'Alle sagen, wie wahrscheinlich es ist, ohne die Zahlen der anderen zu sehen.',
  'When you know what happened, resolve it. The app says who pays whom.':
    'Wenn ihr wisst, was passiert ist, löst ihr die Wette auf. Die App sagt, wer wem etwas zahlt.',
  'How do I start a wager?': 'Wie beginne ich eine Wette?',
  'Tap the people who take part. A tick shows who is in.':
    'Tippe auf die Personen, die mitmachen. Ein Haken zeigt, wer dabei ist.',
  'You and others: a wager.': 'Du und andere: eine Wette.',
  'Only you: a prediction for yourself.': 'Nur du: eine Vorhersage für dich.',
  'Only others: a wager between them, which you write down.':
    'Nur andere: eine Wette zwischen ihnen, die du aufschreibst.',
  'Somebody is missing? The seat with the plus finds or adds them.':
    'Jemand fehlt? Der Platz mit dem Plus findet die Person oder fügt sie hinzu.',
  'Who pays how much?': 'Wer zahlt wie viel?',
  'Everybody says how likely it is, and how much they bet at most. The lowest amount counts for all, so nobody can lose more than they want.':
    'Alle sagen, wie wahrscheinlich es ist und wie viel sie höchstens setzen. Der niedrigste Betrag gilt für alle, also kann niemand mehr verlieren, als er will.',
  'The closer your number is to what happens, the better. The further apart the numbers are, the more is paid.':
    'Je näher deine Zahl an dem ist, was passiert, desto besser. Je weiter die Zahlen auseinanderliegen, desto mehr wird gezahlt.',
  'For example: you say {you}%, Ben says {ben}%, and {amount} € are at stake. If it happens, Ben pays you {ifYes} €. If not, you pay Ben {ifNo} €.':
    'Ein Beispiel: Du sagst {you} %, Ben sagt {ben} %, und der Einsatz ist {amount} €. Passiert es, zahlt Ben dir {ifYes} €. Wenn nicht, zahlst du Ben {ifNo} €.',
  'When do the others see my number?': 'Wann sehen die anderen meine Zahl?',
  'Only when all have answered. Then the wager starts, and everybody in it sees all numbers and amounts at the same time. So nobody can adapt their number to yours.':
    'Erst wenn alle geantwortet haben. Dann beginnt die Wette, und alle, die mitmachen, sehen gleichzeitig alle Zahlen und Beträge. So kann niemand seine Zahl an deine anpassen.',
  'Until then you can change your answer. After the start it is fixed.':
    'Bis dahin kannst du deine Antwort ändern. Nach dem Beginn steht sie fest.',
  'What is a guest?': 'Was ist ein Gast?',
  'Somebody without an account. You type in their name and what they say, or hand them your device. Faces of guests have a dashed edge.':
    'Jemand ohne Konto. Du gibst den Namen und die Antworten ein, oder du gibst das Gerät weiter. Gesichter von Gästen haben einen gestrichelten Rand.',
  'Does a guest want to join later? Send them the link from the wager. When they log in with it, their earlier wagers with you come along.':
    'Möchte ein Gast später dazukommen? Schick ihm den Link aus der Wette. Wenn er sich damit anmeldet, kommen seine früheren Wetten mit dir mit.',
  'How does a wager end?': 'Wie endet eine Wette?',
  'One of you chooses “Resolve” and says what happened. You do not have to meet for that. With guests only, it counts at once.':
    'Jemand von euch wählt „Auflösen“ und sagt, was passiert ist. Dafür müsst ihr euch nicht treffen. Nur mit Gästen gilt es sofort.',
  'Others with an account are asked whether they agree. Whoever does not answer for 7 days agrees. If somebody does not agree, talk about it and propose something else.':
    'Andere mit einem Konto werden gefragt, ob sie zustimmen. Wer 7 Tage lang nicht antwortet, stimmt zu. Stimmt jemand nicht zu, redet darüber und schlagt etwas anderes vor.',
  'Nobody can tell what happened? “No valid result” ends it, and nobody pays.':
    'Niemand kann sagen, was passiert ist? „Kein gültiges Ergebnis“ beendet die Wette, und niemand zahlt.',
  'When does the reminder come?': 'Wann kommt die Erinnerung?',
  'On the day itself, not after it: you get a mail within about an hour after {time} (12:00 UTC), when the day has begun everywhere on earth. If the result is not known yet, choose a later day, and you are reminded again.':
    'Am Tag selbst, nicht erst danach: Du bekommst eine Mail innerhalb von etwa einer Stunde nach {time} Uhr (12:00 UTC), wenn der Tag überall auf der Erde begonnen hat. Wenn das Ergebnis noch nicht bekannt ist, wähle einen späteren Tag, dann wirst du wieder erinnert.',
  'In a wager, everybody with an account gets one. No mail comes if the result is already there or proposed, if numbers are still missing, or if you choose a day for which that time is over.':
    'Bei einer Wette bekommen alle mit Konto eine. Es kommt keine Mail, wenn das Ergebnis schon da oder vorgeschlagen ist, wenn noch Zahlen fehlen oder wenn du einen Tag wählst, für den diese Zeit schon vorbei ist.',
  'You can turn these mails off in your {page}. The start page shows in any case what waits for a result, from the beginning of the day.':
    'Unter {page} kannst du diese Mails abschalten. Die Startseite zeigt auf jeden Fall, was auf ein Ergebnis wartet, ab dem Beginn des Tages.',
  'How do we pay each other?': 'Wie zahlen wir uns aus?',
  'Outside of this app, as you like. {page} shows who owes whom. Whoever gets something marks it as received, then it is done.':
    'Außerhalb der App, wie ihr wollt. {page} zeigt, wer wem etwas schuldet. Wer etwas bekommt, markiert es als erhalten, dann ist es erledigt.',
  'Can I use it alone?': 'Kann ich die App allein nutzen?',
  'Yes. A prediction is a wager without others and without a stake. Update your number whenever you learn something new, and see later how good you were. You can also turn it into a wager.':
    'Ja. Eine Vorhersage ist eine Wette ohne andere und ohne Einsatz. Ändere deine Zahl, wenn du etwas Neues erfährst, und sieh später, wie gut du warst. Du kannst daraus auch eine Wette machen.',
  'Who can see a wager?': 'Wer kann eine Wette sehen?',
  'The people in it, and the groups that you choose. A group sees the numbers only after the start.':
    'Alle, die mitmachen, und die Gruppen, die du wählst. Eine Gruppe sieht die Zahlen erst nach dem Beginn.',
  'You can choose a group only if everybody in the wager belongs to it. A wager never adds anybody to a group.':
    'Du kannst eine Gruppe nur wählen, wenn alle in der Wette dazugehören. Eine Wette fügt nie jemanden zu einer Gruppe hinzu.',
  'In {page} you make a group, and invite friends in the app or with a link.':
    'Unter {page} machst du eine Gruppe und lädst Freunde in der App oder mit einem Link ein.',
  'What does the score say?': 'Was sagt die Punktzahl?',
  'How far your numbers were from what happened: 0 is perfect, 2 is the worst. Always saying 50% gives 0.5 for a question with two answers. So less than that means that you know something.':
    'Wie weit deine Zahlen von dem weg waren, was passiert ist: 0 ist perfekt, 2 ist am schlechtesten. Wer bei zwei Antworten immer 50 % sagt, bekommt 0,5. Weniger heißt also, dass du etwas weißt.',
  'One result is mostly luck. After about twenty, the average begins to mean something.':
    'Ein Ergebnis ist vor allem Glück. Nach etwa zwanzig fängt der Durchschnitt an, etwas zu bedeuten.',
  'How do I find an old wager?': 'Wie finde ich eine alte Wette?',
  'With a friend: tap them at the table, and you see what is open and what is over.':
    'Mit einer bestimmten Person: Tippe am Tisch auf sie, dann siehst du, was offen und was vorbei ist.',
  'Everything else: {page} has it all in one table, with search, filters and statistics. The icon at the top right opens it.':
    'Alles andere: {page} hat alles in einer Tabelle, mit Suche, Filtern und Statistik. Das Symbol oben rechts öffnet sie.',
  'Does it work on all my devices?': 'Geht es auf allen meinen Geräten?',
  'Yes, log in with the same email address. Without a connection you can still read, and write down something new. It is sent later.':
    'Ja, melde dich mit derselben E-Mail-Adresse an. Ohne Verbindung kannst du trotzdem lesen und etwas Neues aufschreiben. Es wird später gesendet.',
  'In your {page} you choose keyboard shortcuts, your picture, how days are written, and whether the app starts with the table.':
    'Unter {page} wählst du Tastenkürzel, dein Bild, wie Tage geschrieben werden und ob die App mit der Tabelle beginnt.',
}
export default help
