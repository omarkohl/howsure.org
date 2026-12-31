/** The page of a wager or prediction, its forms, and the questions to the others */
const wager = {
  // Questions to the others
  'Disputed.': 'Umstritten.',
  'It does not count until all agree.': 'Es zählt erst, wenn alle zustimmen.',
  'Who agrees': 'Wer zustimmt',
  'no answer yet': 'noch keine Antwort',
  agree: 'stimmst zu',
  'do not agree': 'stimmst nicht zu',
  agrees: 'stimmt zu',
  'does not agree': 'stimmt nicht zu',
  'All have to agree until {time}. Silence does not count.':
    'Alle müssen bis {time} zustimmen. Schweigen zählt nicht.',
  'Until all agree, the present result goes on counting.':
    'Bis alle zustimmen, gilt das bisherige Ergebnis weiter.',
  'Proposed: {time}': 'Vorgeschlagen: {time}',
  'Withdraw the proposal': 'Vorschlag zurückziehen',
  'Withdraw the proposal?': 'Vorschlag zurückziehen?',
  'All answers to it are gone, and everything stays as it is. It can be proposed again.':
    'Alle Antworten darauf sind weg, und alles bleibt, wie es ist. Man kann es wieder vorschlagen.',
  Withdraw: 'Zurückziehen',
  'Change my answer': 'Meine Antwort ändern',
  'Answer the question': 'Frage beantworten',
  'Until now, you agree.': 'Bisher stimmst du zu.',
  'Until now, you do not agree.': 'Bisher stimmst du nicht zu.',
  'With your yes, the wager is cancelled at once, and you cannot undo this.':
    'Mit deinem Ja ist die Wette sofort abgebrochen, und das lässt sich nicht rückgängig machen.',
  'With your yes, it counts at once.': 'Mit deinem Ja gilt es sofort.',
  'If you do not agree, it does not count, and all see that.':
    'Wenn du nicht zustimmst, gilt es nicht, und alle sehen das.',
  'If you do not agree, everything stays as it is.':
    'Wenn du nicht zustimmst, bleibt alles, wie es ist.',
  'It needs your answer: silence does not count.':
    'Es braucht deine Antwort: Schweigen zählt nicht.',
  'Silence does not count.': 'Schweigen zählt nicht.',
  'If you do not answer, that counts as a yes soon.':
    'Wenn du nicht antwortest, zählt das bald als Ja.',
  'If they do not answer, that counts as a yes soon.': 'Ohne Antwort zählt das bald als Ja.',
  'If you do not answer, that counts as a yes after {time}.':
    'Wenn du nicht antwortest, zählt das nach dem {time} als Ja.',
  'If they do not answer, that counts as a yes after {time}.':
    'Ohne Antwort zählt das nach dem {time} als Ja.',
  'Somebody who has left': 'Jemand, der nicht mehr dabei ist,',
  'Somebody with a deleted account': 'Jemand mit gelöschtem Konto',
  'You propose “{result}”.': 'Du schlägst „{result}“ vor.',
  '{name} proposes “{result}”.': '{name} schlägt „{result}“ vor.',
  'You propose another result': 'Du schlägst ein anderes Ergebnis vor',
  '{name} proposes another result': '{name} schlägt ein anderes Ergebnis vor',
  'You propose a result': 'Du schlägst ein Ergebnis vor',
  '{name} proposes a result': '{name} schlägt ein Ergebnis vor',
  'You propose to cancel the wager': 'Du schlägst vor, die Wette abzubrechen',
  '{name} proposes to cancel the wager': '{name} schlägt vor, die Wette abzubrechen',
  'You propose to change the text': 'Du schlägst vor, den Text zu ändern',
  '{name} proposes to change the text': '{name} schlägt vor, den Text zu ändern',
  'You propose that this wager is not shown any more to {group}':
    'Du schlägst vor, diese Wette {group} nicht mehr zu zeigen',
  '{name} proposes that this wager is not shown any more to {group}':
    '{name} schlägt vor, diese Wette {group} nicht mehr zu zeigen',
  'You propose to show this wager to {group}': 'Du schlägst vor, diese Wette {group} zu zeigen',
  '{name} proposes to show this wager to {group}':
    '{name} schlägt vor, diese Wette {group} zu zeigen',
  'whether to cancel the wager': 'ob die Wette abgebrochen wird',
  'whether to change the text': 'ob der Text geändert wird',
  'who sees the wager': 'wer die Wette sieht',
  'The wager is cancelled.': 'Die Wette ist abgebrochen.',
  'It is cancelled when all in it have agreed.':
    'Sie ist abgebrochen, wenn alle Beteiligten zugestimmt haben.',
  'The wager is not cancelled: the proposal is over.':
    'Die Wette ist nicht abgebrochen: Der Vorschlag ist erledigt.',
  'The text is changed.': 'Der Text ist geändert.',
  'It changes when all have agreed.': 'Er ändert sich, wenn alle zugestimmt haben.',
  'The text stays as it is: the proposal is over.':
    'Der Text bleibt, wie er ist: Der Vorschlag ist erledigt.',
  '{name} sees this wager now.': '{name} sieht diese Wette jetzt.',
  '{name} does not see this wager any more.': '{name} sieht diese Wette nicht mehr.',
  'It counts when all have agreed.': 'Es gilt, wenn alle zugestimmt haben.',
  'Nothing changes about who sees the wager: the proposal is over.':
    'Es ändert sich nichts daran, wer die Wette sieht: Der Vorschlag ist erledigt.',
  'You agree.': 'Du stimmst zu.',
  'You do not agree.': 'Du stimmst nicht zu.',
  '{name} agrees.': '{name} stimmt zu.',
  '{name} does not agree.': '{name} stimmt nicht zu.',
  'The result counts now: {resultInWords}.': 'Das Ergebnis gilt jetzt: {resultInWords}.',
  'The proposal is withdrawn.': 'Der Vorschlag ist zurückgezogen.',
  'Outcome {value}': 'Antwort {value}',
  'Propose something else': 'Etwas anderes vorschlagen',
  'Correct the result': 'Ergebnis korrigieren',

  // What a proposal means
  'Known since {day}': 'Bekannt seit {day}',
  '{group} has {members}. You are in it.': '{group} hat {members}. Du bist dabei.',
  '{group} has {members}. You are not in it.': '{group} hat {members}. Du bist nicht dabei.',
  'The whole wager, once it has started: the numbers, notes and amounts of everybody, the result, who does not agree to it, and who has paid. Before the start, they see what it is about and who has made it, but no numbers.':
    'Die ganze Wette, sobald sie begonnen hat: die Zahlen, Notizen und Beträge von allen, das Ergebnis, wer ihm nicht zustimmt und wer bezahlt hat. Vor dem Beginn sieht sie, worum es geht und wer die Wette angelegt hat, aber keine Zahlen.',
  'Everybody in the group can read it, also people who join later.':
    'Alle in der Gruppe können es lesen, auch wer später dazukommt.',
  'What somebody has opened can stay on their device, even if the group does not see it any more.':
    'Was jemand geöffnet hat, kann auf dem Gerät bleiben, auch wenn die Gruppe es nicht mehr sieht.',
  'Numbers outside of the wagers stay hidden, unless people share these themselves.':
    'Zahlen außerhalb der Wetten bleiben verborgen, außer jemand teilt sie selbst.',
  'Now:': 'Jetzt:',
  'Proposed:': 'Vorschlag:',
  'Careful: {names} are the names of other outcomes now.': {
    one: 'Achtung: {names} ist jetzt der Name einer anderen Antwort.',
    other: 'Achtung: {names} sind jetzt die Namen anderer Antworten.',
  },
  'The numbers of all stay where they are, so they mean something else then.':
    'Die Zahlen von allen bleiben, wo sie sind, und bedeuten dann etwas anderes.',
  'But who pays whom stays the same.': 'Aber wer wem etwas zahlt, bleibt gleich.',
  'Your {percent} for “{from}” then counts for “{to}”.':
    'Deine {percent} für „{from}“ gelten dann für „{to}“.',
  'Your numbers for “{from}” then count for “{to}”.':
    'Deine Zahlen für „{from}“ gelten dann für „{to}“.',
  'The result “{from}” then reads “{to}”.': 'Das Ergebnis „{from}“ heißt dann „{to}“.',
  'The numbers and amounts of all stay as they are, and so does who pays whom with the present result.':
    'Die Zahlen und Beträge von allen bleiben, wie sie sind, und auch, wer mit dem jetzigen Ergebnis wem etwas zahlt.',
  'The numbers and amounts of all stay as they are.':
    'Die Zahlen und Beträge von allen bleiben, wie sie sind.',
  'This counts what is received already: {names}.':
    'Das berücksichtigt, was schon angekommen ist: {names}.',
  'Nothing is left to pay.': 'Es ist nichts mehr zu zahlen.',
  'Nobody has to pay.': 'Niemand muss etwas zahlen.',
  'Without a valid result, nothing counts, and there are no scores. What was paid goes back:':
    'Ohne gültiges Ergebnis zählt nichts, und es gibt keine Punkte. Was bezahlt wurde, geht zurück:',
  'Who would have to pay': 'Wer etwas zahlen müsste',
  'Nobody has to pay, and there are no scores: without a valid result, nothing counts.':
    'Niemand muss etwas zahlen, und es gibt keine Punkte: Ohne gültiges Ergebnis zählt nichts.',
  'The wager started on {time}, when the result was known already. {strong}':
    'Die Wette begann am {time}, als das Ergebnis schon bekannt war. {strong}',
  'It would count all the same.': 'Sie würde trotzdem zählen.',
  'So it would not count.': 'Deshalb würde sie nicht zählen.',
  'You win and lose nothing': 'Du gewinnst und verlierst nichts',
  'You win {amount}': 'Du gewinnst {amount}',
  'You lose {amount}': 'Du verlierst {amount}',
  '{name} wins and loses nothing': '{name} gewinnt und verliert nichts',
  '{name} wins {amount}': '{name} gewinnt {amount}',
  '{name} loses {amount}': '{name} verliert {amount}',
  '{names} bet up to {amount} each.': 'Der Einsatz von {names} war je höchstens {amount}.',
  'If it is cancelled, this goes:': 'Bei einem Abbruch fällt das weg:',
  'With the present result, nobody wins or loses anything there.':
    'Beim jetzigen Ergebnis gewinnt oder verliert dabei niemand etwas.',
  'If it is cancelled, nobody can win or lose that.':
    'Bei einem Abbruch kann das niemand mehr gewinnen oder verlieren.',
  'What goes': 'Was wegfällt',
  'After that:': 'Danach:',
  'Everybody goes on seeing the numbers, and they still count for the own scores.':
    'Alle sehen die Zahlen weiterhin, und sie zählen noch für die eigenen Punkte.',

  // To cancel
  'Cancel the wager': 'Wette abbrechen',
  'Cancel the wager?': 'Wette abbrechen?',
  'It is cancelled at once, as nobody else in it has an account. You cannot undo this.':
    'Sie ist sofort abgebrochen, weil sonst niemand darin ein Konto hat. Das lässt sich nicht rückgängig machen.',
  'This needs a yes of {names} within 7 days. One no, or a proposed result, ends the proposal. As long as it is open, nobody can propose to change the text.':
    'Dafür braucht es innerhalb von 7 Tagen ein Ja von {names}. Ein Nein oder ein vorgeschlagenes Ergebnis beendet den Vorschlag. Solange er offen ist, kann niemand eine Änderung am Text vorschlagen.',
  'Cancel it for good': 'Endgültig abbrechen',
  'Propose it': 'Vorschlagen',

  // Another text
  'Write down the claim.': 'Schreib die Aussage auf.',
  'Each outcome needs a name.': 'Jede Antwort braucht einen Namen.',
  'Nothing is different yet.': 'Es ist noch nichts anders.',
  'Propose a change': 'Änderung vorschlagen',
  Propose: 'Vorschlagen',
  'You can only propose something with one.': 'Vorschlagen kannst du nur mit Verbindung etwas.',
  'All have bet on the present text.': 'Alle haben auf den jetzigen Text gewettet.',
  'Until it is decided, the present text counts.':
    'Bis das entschieden ist, gilt der jetzige Text.',
  'People have bet on them, so you can rename them, but not add or remove any.':
    'Es wurde darauf gewettet, deshalb kannst du sie umbenennen, aber keine hinzufügen oder entfernen.',
  'There is a result, so you can rename them, but not add or remove any.':
    'Es gibt ein Ergebnis, deshalb kannst du sie umbenennen, aber keine hinzufügen oder entfernen.',
  'There are older numbers for them, so you can rename them, but not add or remove any.':
    'Es gibt ältere Zahlen dafür, deshalb kannst du sie umbenennen, aber keine hinzufügen oder entfernen.',
  'What changes': 'Was sich ändert',
  'If all agree': 'Wenn alle zustimmen',

  // Editing and new numbers
  'You have saved other numbers in the meantime, perhaps on another device: {numbers}. Those in this form are not saved. “Save” replaces the others with them, “Cancel” keeps the others.':
    'Du hast inzwischen andere Zahlen gespeichert, vielleicht auf einem anderen Gerät: {numbers}. Die in diesem Formular sind nicht gespeichert. „Speichern“ ersetzt die anderen damit, „Abbrechen“ behält die anderen.',
  'Your numbers are not saved. See above who takes part now, then save again.':
    'Deine Zahlen sind nicht gespeichert. Sieh oben, wer jetzt dabei ist, und speichere dann noch einmal.',
  'Who takes part: {statesInWords}. Nobody notices that you change something.':
    'Wer dabei ist: {statesInWords}. Niemand merkt, dass du etwas änderst.',
  'You and your guests bet at most': 'Du und deine Gäste setzt höchstens',
  'What do you think now?': 'Was glaubst du jetzt?',
  'The wager stays as it is.': 'Die Wette bleibt, wie sie ist.',
  'What has changed?': 'Was hat sich geändert?',
  'Others have agreed to the text and the outcomes, so only the day can change here. For the rest, choose “Propose a change” in “More”: all have to agree.':
    'Andere haben dem Text und den Antworten zugestimmt, deshalb kannst du hier nur den Tag ändern. Für den Rest wähle „Änderung vorschlagen“ unter „Mehr“: Alle müssen zustimmen.',
  'Your numbers for the new outcomes': 'Deine Zahlen für die neuen Antworten',
  'Other outcomes need other numbers. These replace your entry and count from now on.':
    'Andere Antworten brauchen andere Zahlen. Diese ersetzen deinen Eintrag und zählen ab jetzt.',

  // The log
  'The numbers of the wager are not here, as the result was known before it. The wager counts all the same.':
    'Die Zahlen der Wette fehlen hier, weil das Ergebnis vorher bekannt war. Die Wette zählt trotzdem.',
  'The result was known before the first number.': 'Das Ergebnis war vor der ersten Zahl bekannt.',
  'Probability of “{label}”': 'Wahrscheinlichkeit von „{label}“',
  'Probability of “{label}” over time. The table below has the same numbers.':
    'Wahrscheinlichkeit von „{label}“ im Lauf der Zeit. Die Tabelle darunter hat dieselben Zahlen.',
  'Choose a name to see that line better.': 'Wähle einen Namen, um diese Linie besser zu sehen.',
  'The numbers as a table': 'Die Zahlen als Tabelle',
  When: 'Wann',
  Who: 'Wer',
  Probability: 'Wahrscheinlichkeit',
  'Entry of {time} deleted': 'Eintrag vom {time} gelöscht',
  'Delete this entry?': 'Diesen Eintrag löschen?',
  '“{numbers}” of {time} will be gone. You cannot undo this.':
    '„{numbers}“ vom {time} ist dann weg. Das lässt sich nicht rückgängig machen.',
  'Your score changes with it.': 'Deine Punkte ändern sich dadurch.',
  'waiting to be sent': 'wartet aufs Senden',
  'Delete the entry of {time}': 'Eintrag vom {time} löschen',
  '{time} · only you see these numbers': '{time} · nur du siehst diese Zahlen',
  'Wager · waiting for answers': 'Wette · wartet auf Antworten',
  'nothing to pay': 'nichts zu zahlen',
  '{won}, Brier score {value}': '{won}, Brier-Score {value}',
  'were ready to bet {amount}': 'warst bereit, {amount} zu setzen',
  'was ready to bet {amount}': 'war bereit, {amount} zu setzen',
  'Started {time}': 'Begonnen am {time}',
  'Wager · up to {amount} each': 'Wette · je höchstens {amount}',
  cancelled: 'abgebrochen',
  'Since {time}. Nobody pays anything for it.': 'Seit dem {time}. Niemand zahlt etwas dafür.',
  'It does not count: when it started, the result was known already.':
    'Sie zählt nicht: Als sie begann, war das Ergebnis schon bekannt.',
  'win {amount}': 'gewinnst {amount}',
  'lose {amount}': 'verlierst {amount}',
  'wins {amount}': 'gewinnt {amount}',
  'loses {amount}': 'verliert {amount}',

  // The page
  Payments: 'Zahlungen',
  'The result is cleared. What is received counts for the next result.':
    'Das Ergebnis ist entfernt. Was angekommen ist, zählt für das nächste Ergebnis.',
  'The wager waits for answers. You see its numbers once it has started.':
    'Die Wette wartet auf Antworten. Du siehst ihre Zahlen, sobald sie begonnen hat.',
  'no score': 'keine Punkte',
  'score {number}. {comparison}': 'Punkte: {number}. {comparison}',
  '0 is perfect, 2 is the worst. Each number counts for as long as it was the last one.':
    '0 ist perfekt, 2 ist am schlechtesten. Jede Zahl zählt so lange, wie sie die letzte war.',
  'Your score: {number}. {comparison}': 'Deine Punkte: {number}. {comparison}',
  '0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it, also those outside of the wager.':
    '0 ist perfekt, 2 ist am schlechtesten. Jede deiner Zahlen zählt so lange, wie du bei ihr geblieben bist, auch die außerhalb der Wette.',
  '0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it.':
    '0 ist perfekt, 2 ist am schlechtesten. Jede deiner Zahlen zählt so lange, wie du bei ihr geblieben bist.',
  'Without a valid result there is no score.': 'Ohne gültiges Ergebnis gibt es keine Punkte.',
  'Your score is in your own copy, once that has a result.':
    'Deine Punkte stehen in deiner eigenen Kopie, sobald sie ein Ergebnis hat.',
  'You have no score of your own: the result was known before your first number.':
    'Du hast keine eigenen Punkte: Das Ergebnis war vor deiner ersten Zahl bekannt.',
  'There is no score: the result was known before your first number.':
    'Es gibt keine Punkte: Das Ergebnis war vor deiner ersten Zahl bekannt.',
  'If you do not trust it, you can cancel the wager under “Log”, if all in it agree.':
    'Wenn du ihr nicht traust, kannst du die Wette unter „Verlauf“ abbrechen, falls alle Beteiligten zustimmen.',
  '{cancelled} the wager for up to {amount} each. Nobody pays anything for it.':
    '{cancelled} die Wette um je höchstens {amount}. Niemand zahlt etwas dafür.',
  'Cancelled:': 'Abgebrochen:',
  'You risk at most {amount}.': 'Du riskierst höchstens {amount}.',
  'Each of them risks at most {amount}.': 'Alle riskieren je höchstens {amount}.',
  'Rounding can add up to {amount}.': 'Durch Rundung können bis zu {amount} dazukommen.',
  'The wager for up to {amount} each does not count: it started on {time}, when the result was known already.':
    'Die Wette um je höchstens {amount} zählt nicht: Sie begann am {time}, als das Ergebnis schon bekannt war.',
  'The wager for up to {amount} each': 'Die Wette um je höchstens {amount}',
  'Wins or loses': 'Gewinn oder Verlust',
  'Since {time} you say {numbers}.': 'Seit dem {time} sagst du {numbers}.',
  'Since {time} {name} says {numbers}.': 'Seit dem {time} sagt {name} {numbers}.',
  'Finished wager': 'Beendete Wette',
  'Open wager': 'Offene Wette',
  'Finished prediction': 'Beendete Vorhersage',
  'Open prediction': 'Offene Vorhersage',
  'Made earlier': 'Früher gemacht',
  'Some numbers of the wager are older than the moment at which the server got them. “Log” shows both.':
    'Einige Zahlen der Wette sind älter als der Zeitpunkt, zu dem der Server sie bekommen hat. Der „Verlauf“ zeigt beides.',
  'This wager is from {time}. The server got it on {time2}.':
    'Diese Wette ist vom {time}. Der Server hat sie am {time2} bekommen.',
  'The first time counts. Nobody can check it.': 'Die erste Zeit zählt. Niemand kann sie prüfen.',
  'Made {time}, received {time2}': 'Gemacht am {time}, angekommen am {time2}',
  'The wager is from today. {button}': 'Die Wette ist von heute. {button}',
  'Your number is from today. {button}': 'Deine Zahl ist von heute. {button}',
  'Day of the wager': 'Tag der Wette',
  'Day of your number': 'Tag deiner Zahl',
  'It counts from this day on. Whoever sees it also sees when you have entered it, as nobody can check the day.':
    'Sie zählt ab diesem Tag. Wer sie sieht, sieht auch, wann du sie eingegeben hast, weil niemand den Tag prüfen kann.',
  'Only your number is from that day. The wager starts when {names} have answered. Was it made on that day too? Then add them as guests by name: with a link, they can take it over later.':
    'Nur deine Zahl ist von diesem Tag. Die Wette beginnt nach den Antworten von {names}. Ist sie auch von diesem Tag? Dann füge die anderen mit Namen als Gäste hinzu: Mit einem Link können sie die Wette später übernehmen.',
  'Say since which day the result is known.': 'Sag, seit welchem Tag das Ergebnis bekannt ist.',
  'Say from which day it is.': 'Sag, von welchem Tag das ist.',
  'The prediction is saved, but the wager has not started. {notStarted}':
    'Die Vorhersage ist gespeichert, aber die Wette hat nicht begonnen. {notStarted}',
  'This is your own copy.': 'Das ist deine eigene Kopie.',
  'You take part already, with the numbers of your first try. What you have typed since is in this form: “Save” replaces the first numbers.':
    'Du bist schon dabei, mit den Zahlen deines ersten Versuchs. Was du seitdem eingegeben hast, steht in diesem Formular: „Speichern“ ersetzt die ersten Zahlen.',
  'You take part.': 'Du bist dabei.',
  'You take part. Everybody has answered, so the wager has started.':
    'Du bist dabei. Alle haben geantwortet, also hat die Wette begonnen.',
  'The invitations are made. Below is a link for each person.':
    'Die Einladungen sind fertig. Unten steht für jede Person ein Link.',
  'The wager has started.': 'Die Wette hat begonnen.',
  'The wager has not started. It is a prediction again.':
    'Die Wette hat nicht begonnen. Sie ist wieder eine Vorhersage.',
  'Saved on this device. It is sent when there is a connection.':
    'Auf diesem Gerät gespeichert. Es wird gesendet, sobald es eine Verbindung gibt.',
  'This page does not exist, or it is not shared with you. A wager that has not started can be withdrawn by whoever has made it. {link}.':
    'Diese Seite gibt es nicht, oder sie ist nicht mit dir geteilt. Eine Wette, die noch nicht begonnen hat, kann zurückgezogen worden sein. {link}.',
  'Go to your predictions': 'Zu deinen Vorhersagen',
  'This page could not be loaded': 'Diese Seite ließ sich nicht laden',
  '{label} has a new link.': '{label} hat einen neuen Link.',
  'The invitation is withdrawn.': 'Die Einladung ist zurückgezogen.',
  'Marked: {what} {amount}.': 'Vermerkt: {what} {amount}.',
  'Not paid yet: {what}.': 'Noch nicht bezahlt: {what}.',
  'Not received yet: {what}.': 'Noch nicht erhalten: {what}.',
  '{name} does not see this any more.': '{name} sieht das nicht mehr.',
  'You have left the wager.': 'Du hast die Wette verlassen.',
  'You are back in the wager.': 'Du bist wieder in der Wette.',
  'Saved.': 'Gespeichert.',
  'The entry is deleted.': 'Der Eintrag ist gelöscht.',
  'What you change is sent when there is a connection.':
    'Was du änderst, wird gesendet, sobald es eine Verbindung gibt.',
  'But you need one to invite somebody, or to start, withdraw or leave the wager.':
    'Aber du brauchst eine, um jemanden einzuladen oder um die Wette zu starten, zurückzuziehen oder zu verlassen.',
  'But you need one to propose something or to answer to a proposal.':
    'Aber du brauchst eine, um etwas vorzuschlagen oder auf einen Vorschlag zu antworten.',
  'What you have chosen in the form is not sent.':
    'Was du im Formular gewählt hast, ist nicht gesendet.',
  '{group} sees all your numbers now.': '{group} sieht jetzt alle deine Zahlen.',
  '{group} sees this now.': '{group} sieht das jetzt.',
  'It is not shared.': 'Es ist nicht geteilt.',
  'Your change is not sent.': 'Deine Änderung ist nicht gesendet.',
  'You see all numbers of {name} in {names}.': 'Du siehst alle Zahlen von {name} in {names}.',
  'Change result': 'Ergebnis ändern',
  Resolve: 'Auflösen',
  'Predict again': 'Noch einmal vorhersagen',
  'Predict this too': 'Auch vorhersagen',
  'Wager again': 'Noch einmal wetten',
  'Copy as a new wager': 'Als neue Wette kopieren',
  'Make it a wager': 'Eine Wette daraus machen',
  'Start without {names}': 'Ohne {names} beginnen',
  'Start without them': 'Ohne sie beginnen',
  'At the moment, nobody can propose a change. Try again later.':
    'Im Moment kann niemand eine Änderung vorschlagen. Versuch es später noch einmal.',
  'Saved in your account': 'In deinem Konto gespeichert',
  'Delete wager': 'Wette löschen',
  'Delete prediction': 'Vorhersage löschen',
  'Delete this wager?': 'Diese Wette löschen?',
  'Delete this prediction?': 'Diese Vorhersage löschen?',
  'The claim, the numbers of everybody and who pays whom will be gone, and all links stop working.':
    'Die Aussage, die Zahlen von allen und wer wem etwas zahlt sind dann weg, und alle Links gelten nicht mehr.',
  'The claim, the numbers of everybody and who pays whom will be gone.':
    'Die Aussage, die Zahlen von allen und wer wem etwas zahlt sind dann weg.',
  'The claim and all your numbers and notes for it will be gone.':
    'Die Aussage und alle deine Zahlen und Notizen dazu sind dann weg.',
  'The claim and all your numbers and notes that you entered here will be gone.':
    'Die Aussage und alle deine Zahlen und Notizen, die du hier eingegeben hast, sind dann weg.',
  'Your own numbers and notes stay in the copy that you have made of it.':
    'Deine eigenen Zahlen und Notizen bleiben in der Kopie, die du davon gemacht hast.',
  'What you did not enter here goes back to the wager of which this is a copy, and counts for your score there.':
    'Was du nicht hier eingegeben hast, geht zurück in die Wette, von der das eine Kopie ist, und zählt dort für deine Punkte.',
  'You cannot undo this.': 'Das lässt sich nicht rückgängig machen.',
  'Result expected on': 'Ergebnis erwartet am',
  'Not set': 'Nicht angegeben',
  Created: 'Angelegt',
  'Last edited': 'Zuletzt bearbeitet',
  'Has left the wager': 'Hat die Wette verlassen',
  'Earlier texts': 'Frühere Texte',
  'You see this wager in {groups}. You take no part in it, so you can only read it.':
    'Du siehst diese Wette in {groups}. Du bist nicht beteiligt und kannst sie nur lesen.',
  '{name} shares all numbers for it with {groups}.': '{name} teilt alle Zahlen dazu mit {groups}.',
  '{name} shares this with {groups}. You can only read it.':
    '{name} teilt das mit {groups}. Du kannst es nur lesen.',
  and: 'und',

  // Who sees it
  '{groups} see that you have withdrawn a prediction.': {
    one: '{groups} sieht, dass du eine Vorhersage zurückgezogen hast.',
    other: '{groups} sehen, dass du eine Vorhersage zurückgezogen hast.',
  },
  '{groups} still see that there was an entry, and when.': {
    one: '{groups} sieht weiterhin, dass es einen Eintrag gab und wann.',
    other: '{groups} sehen weiterhin, dass es einen Eintrag gab und wann.',
  },
  'Only you and {groups} see it': 'Nur du und {groups} sehen es',
  'Only you see it': 'Nur du siehst es',
  Participants: 'Beteiligte',
  '{names} see it': 'Sichtbar für: {names}',
  '{groups} see all your numbers': {
    one: '{groups} sieht alle deine Zahlen',
    other: '{groups} sehen alle deine Zahlen',
  },
  '{groups} see your numbers': {
    one: '{groups} sieht deine Zahlen',
    other: '{groups} sehen deine Zahlen',
  },
  '{groups} see this wager, and so your numbers, your amount and your note once the wager starts.':
    {
      one: '{groups} sieht diese Wette und damit auch deine Zahlen, deinen Betrag und deine Notiz, sobald die Wette beginnt.',
      other:
        '{groups} sehen diese Wette und damit auch deine Zahlen, deinen Betrag und deine Notiz, sobald die Wette beginnt.',
    },
  '{groups} see your numbers and your note too.': {
    one: '{groups} sieht deine Zahlen und deine Notiz auch.',
    other: '{groups} sehen deine Zahlen und deine Notiz auch.',
  },
  '{groups} see nothing of the wager any more.': {
    one: '{groups} sieht nichts mehr von der Wette.',
    other: '{groups} sehen nichts mehr von der Wette.',
  },
  'not part of the wager': 'nicht Teil der Wette',
  'Update my numbers': 'Meine Zahlen ändern',
  'Add an entry': 'Eintrag hinzufügen',
  'Add a private entry': 'Privaten Eintrag hinzufügen',
  '{names} are asked.': {
    one: '{names} wird gefragt.',
    other: '{names} werden gefragt.',
  },
  '{names} are asked, and also whoever joins until it is decided.': {
    one: '{names} wird gefragt, und auch wer bis zur Entscheidung dazukommt.',
    other: '{names} werden gefragt, und auch wer bis zur Entscheidung dazukommt.',
  },
  'Whoever does not answer for 7 days agrees too, and one no ends the proposal.':
    'Wer 7 Tage lang nicht antwortet, stimmt auch zu, und ein Nein beendet den Vorschlag.',
  'You are not in {names} any more.': 'Du bist nicht mehr in {names}.',

  // Leaving, copying and starting
  'You have left this wager. What you bet counts.':
    'Du hast diese Wette verlassen. Dein Einsatz zählt weiter.',
  'Come back': 'Zurückkommen',
  'Leave the wager': 'Wette verlassen',
  'Leave the wager?': 'Wette verlassen?',
  Leave: 'Verlassen',
  'It goes from your lists to “Left”, and the others see that. What you bet stays valid, so you are still asked whether you agree to a result. You can come back at any time.':
    'Sie wandert aus deinen Listen zu „Verlassen“, und die anderen sehen das. Dein Einsatz gilt weiter, deshalb wirst du weiterhin gefragt, ob du einem Ergebnis zustimmst. Du kannst jederzeit zurückkommen.',
  'You have made a copy of this. Your private numbers are there, and only the copy counts for your score. The wager stays here. {link}':
    'Du hast davon eine Kopie gemacht. Deine privaten Zahlen sind dort, und nur die Kopie zählt für deine Punkte. Die Wette bleibt hier. {link}',
  'Open my copy': 'Meine Kopie öffnen',
  'This is your own copy of a wager. {link}': 'Das ist deine eigene Kopie einer Wette. {link}',
  'Open the wager': 'Wette öffnen',
  'Make my own copy': 'Eigene Kopie machen',
  'Make your own copy?': 'Eigene Kopie machen?',
  'You get a new prediction with the same text. {who}.':
    'Du bekommst eine neue Vorhersage mit demselben Text. {who}.',
  'You can set its result alone, or bet on it with other people. Your numbers and notes go along, and count for your score only there.':
    'Du kannst ihr Ergebnis allein festlegen oder mit anderen Leuten darauf wetten. Deine Zahlen und Notizen kommen mit und zählen nur noch dort für deine Punkte.',
  'The wager stays here as it is, and the others do not notice anything.':
    'Die Wette bleibt hier, wie sie ist, und die anderen merken nichts.',
  'The wager stays here as it is.': 'Die Wette bleibt hier, wie sie ist.',
  'Make a copy': 'Kopie machen',
  'Start without {names}?': 'Ohne {names} beginnen?',
  'The wager starts with {names}. Everybody sees all numbers then, and nobody can change theirs. Whoever has not answered cannot join any more.':
    'Die Wette beginnt mit {names}. Alle sehen dann alle Zahlen, und niemand kann die eigenen noch ändern. Wer nicht geantwortet hat, kann nicht mehr dazukommen.',
  Start: 'Beginnen',
  'Withdraw the wager?': 'Wette zurückziehen?',
  'It becomes a prediction again, with your numbers in the log. {who}.':
    'Sie wird wieder eine Vorhersage, mit deinen Zahlen im Verlauf. {who}.',
  'What the others have entered is deleted, and all links stop working.':
    'Was die anderen eingegeben haben, wird gelöscht, und alle Links gelten nicht mehr.',
  'Do not take part any more?': 'Nicht mehr mitmachen?',
  'Do not take part any more': 'Nicht mehr mitmachen',
  'Your numbers are deleted, with your amount and your note, and you do not take part in this wager any more. Whoever has invited you sees that you do not take part.':
    'Deine Zahlen werden gelöscht, samt Betrag und Notiz, und du bist nicht mehr an dieser Wette beteiligt. Wer dich eingeladen hat, sieht, dass du nicht mitmachst.',
  'New link for {label}?': 'Neuer Link für {label}?',
  'It works for 7 days. The old link stops working, so send the new one if you have sent the old one already.':
    'Er gilt 7 Tage. Der alte Link gilt nicht mehr: Schick den neuen, falls du den alten schon geschickt hast.',
  'New link': 'Neuer Link',
  'Withdraw the invitation of {label}?': 'Einladung von {label} zurückziehen?',
  'The link stops working. {withoutOneInWords}': 'Der Link gilt nicht mehr. {withoutOneInWords}',
  'The wager has changed in the meantime.': 'Die Wette hat sich inzwischen geändert.',
  'This is how it is now: decide again.': 'So ist sie jetzt: Entscheide noch einmal.',
  '{name} (ready)': '{name} (bereit)',
  '{name} (no numbers yet)': '{name} (noch keine Zahlen)',
  'The wager goes on waiting for the others.': 'Die Wette wartet weiter auf die anderen.',
  'Nobody else is missing then, so the wager starts at once, and everybody who takes part sees all numbers.':
    'Dann fehlt niemand mehr, also beginnt die Wette sofort, und alle Beteiligten sehen alle Zahlen.',
  'Nobody else is left then, so it becomes a prediction again.':
    'Dann ist sonst niemand mehr dabei, also wird sie wieder eine Vorhersage.',
  'Change my numbers': 'Meine Zahlen ändern',

  // The result
  'Choose what happened.': 'Wähle, was passiert ist.',
  'The day must not be in the future.': 'Der Tag darf nicht in der Zukunft liegen.',
  'Not all agree. Your proposal takes the place of that one, and all answer again.':
    'Nicht alle stimmen zu. Dein Vorschlag tritt an die Stelle davon, und alle antworten noch einmal.',
  'The present result is “{result}”. It goes on counting until all agree to another one.':
    'Das jetzige Ergebnis ist „{result}“. Es gilt weiter, bis alle einem anderen zustimmen.',
  'It is proposed to cancel the wager. That ends with your proposal: the wager counts then.':
    'Es ist vorgeschlagen, die Wette abzubrechen. Das endet mit deinem Vorschlag: Die Wette zählt dann.',
  'It is proposed to change the text. That ends with your proposal: the present text counts.':
    'Es ist vorgeschlagen, den Text zu ändern. Das endet mit deinem Vorschlag: Der jetzige Text gilt.',
  'It is proposed to change which group sees the wager. That ends with your proposal: nothing changes about it.':
    'Es ist vorgeschlagen, zu ändern, welche Gruppe die Wette sieht. Das endet mit deinem Vorschlag: Daran ändert sich nichts.',
  'What happened?': 'Was ist passiert?',
  'No valid result': 'Kein gültiges Ergebnis',
  'Known since today. {button}': 'Seit heute bekannt. {button}',
  'Another day': 'Anderer Tag',
  'Known since': 'Bekannt seit',
  'For the own scores, the numbers count until the end of this day. A wager that started later does not count, unless all agree to it.':
    'Für die eigenen Punkte zählen die Zahlen bis zum Ende dieses Tages. Eine Wette, die später begann, zählt nicht, außer alle stimmen dem zu.',
  'What follows': 'Was daraus folgt',
  'Should the wager count that started later?':
    'Soll die Wette zählen, obwohl sie später begonnen hat?',
  'Do not count it': 'Nicht zählen',
  'Count it all the same': 'Trotzdem zählen',
  'All others with an account have to agree.': 'Alle anderen mit einem Konto müssen zustimmen.',
  'Everybody has to answer: silence does not count, as this changes a result that all have agreed to.':
    'Alle müssen antworten: Schweigen zählt nicht, weil das ein Ergebnis ändert, dem alle zugestimmt haben.',
  'Everybody has to answer: silence does not count, as the wager would count that started when the result was known already.':
    'Alle müssen antworten: Schweigen zählt nicht, weil eine Wette zählen würde, die begann, als das Ergebnis schon bekannt war.',
  'Whoever does not answer for 7 days agrees too, except for those who have disagreed with a result of this wager before.':
    'Wer 7 Tage lang nicht antwortet, stimmt auch zu, außer wer schon einmal einem Ergebnis dieser Wette nicht zugestimmt hat.',
  'The result is saved.': 'Das Ergebnis ist gespeichert.',
  'The result is gone.': 'Das Ergebnis ist weg.',
  'For your own score, your numbers count until the end of this day. The wager counts in any case.':
    'Für deine eigenen Punkte zählen deine Zahlen bis zum Ende dieses Tages. Die Wette zählt auf jeden Fall.',
  'Your numbers count until the end of this day.': 'Deine Zahlen zählen bis zum Ende dieses Tages.',
  'Remove the result': 'Ergebnis entfernen',

  // Sharing with groups
  'Show the wager to a group': 'Wette einer Gruppe zeigen',
  'Share my numbers with a group': 'Meine Zahlen mit einer Gruppe teilen',
  'Share with a group': 'Mit einer Gruppe teilen',
  'All your groups see it already.': 'Alle deine Gruppen sehen es schon.',
  'You are in no group yet. Make one, also if you want to share with one person only: {link}':
    'Du bist noch in keiner Gruppe. Leg eine an, auch wenn du nur mit einer Person teilen möchtest: {link}',
  'Choose a group.': 'Wähle eine Gruppe.',
  'It is not shared: the group or the wager is gone.':
    'Es ist nicht geteilt: Die Gruppe oder die Wette gibt es nicht mehr.',
  'It is not shared: the group or the prediction is gone.':
    'Es ist nicht geteilt: Die Gruppe oder die Vorhersage gibt es nicht mehr.',
  'You can only share it with one.': 'Teilen kannst du es nur mit Verbindung.',
  'Which group?': 'Welche Gruppe?',
  'All in the group see the numbers, notes and amounts of everybody, but only after the start.':
    'Alle in der Gruppe sehen die Zahlen, Notizen und Beträge von allen, aber erst nach dem Beginn.',
  'All in the group see your numbers and notes for this, also those that you add later.':
    'Alle in der Gruppe sehen deine Zahlen und Notizen dazu, auch die, die du später hinzufügst.',
  'What exactly does the group see?': 'Was genau sieht die Gruppe?',
  'All your numbers and notes for this, with their times: the earlier ones, and those that you add later. Also the text, the details, the result and your score.':
    'Alle deine Zahlen und Notizen dazu, mit ihren Zeiten: die früheren und die, die du später hinzufügst. Auch den Text, die Details, das Ergebnis und deine Punkte.',
  'Your numbers and notes of your wagers too, once the wager has started, or has ended without a start.':
    'Auch deine Zahlen und Notizen aus der Wette, sobald sie begonnen hat oder ohne Beginn zu Ende ist.',
  'But nothing else of the wager, and not that there is one.':
    'Aber sonst nichts von der Wette, auch nicht, dass es eine gibt.',
  'If you delete a number later, they see that there was one, and when. If you stop sharing, they see that you have withdrawn a prediction, but not which one. What somebody has opened can stay on their device until they use this app there again with a connection.':
    'Wenn du später eine Zahl löschst, sehen sie, dass es eine gab und wann. Wenn du nicht mehr teilst, sehen sie, dass du eine Vorhersage zurückgezogen hast, aber nicht welche. Was jemand geöffnet hat, kann auf dem Gerät bleiben, bis die App dort wieder mit Verbindung benutzt wird.',
  'What somebody has opened can stay on their device until they use this app there again with a connection.':
    'Was jemand geöffnet hat, kann auf dem Gerät bleiben, bis die App dort wieder mit Verbindung benutzt wird.',
  'Groups that see this wager': 'Gruppen, die diese Wette sehen',
  'None. Only those who take part see it.': 'Keine. Nur die Beteiligten sehen sie.',
  'Do not show it any more': 'Nicht mehr zeigen',
  'Do not show it to {g} any more': '{g} nicht mehr zeigen',
  'Do not show this wager to {name} any more?': 'Diese Wette {name} nicht mehr zeigen?',
  'This is a proposal: {whoHasToAgree} If all agree, {name} does not see the wager any more, nor the numbers that people in it share with {name} themselves. For each of these people, it sees that they have withdrawn a prediction. {stays}':
    'Das ist ein Vorschlag: {whoHasToAgree} Wenn alle zustimmen, sieht {name} die Wette nicht mehr, und auch nicht die Zahlen, die Beteiligte selbst mit {name} teilen. Bei allen davon sieht die Gruppe, dass sie eine Vorhersage zurückgezogen haben. {stays}',
  '{name} does not see it any more. {stays}': '{name} sieht sie nicht mehr. {stays}',
  'Do not show it': 'Nicht zeigen',
  'Groups that see all my numbers': 'Gruppen, die alle meine Zahlen sehen',
  'Shared with': 'Geteilt mit',
  'None. Your numbers outside of the wagers are only for you.':
    'Keine. Deine Zahlen außerhalb der Wetten sind nur für dich.',
  'No group sees this.': 'Keine Gruppe sieht das.',
  'Stop sharing': 'Nicht mehr teilen',
  'Stop sharing with {g}': 'Nicht mehr mit {g} teilen',
  'Stop sharing with {name}?': 'Nicht mehr mit {name} teilen?',
  'The group does not see your numbers and notes any more, except for those of the wagers.':
    'Die Gruppe sieht deine Zahlen und Notizen nicht mehr, außer denen der Wetten.',
  'The group does not see your numbers and notes any more.':
    'Die Gruppe sieht deine Zahlen und Notizen nicht mehr.',
  'The group sees that you have withdrawn a prediction, and when, but not which one.':
    'Die Gruppe sieht, dass du eine Vorhersage zurückgezogen hast und wann, aber nicht welche.',
  'Others take part in this wager, so you cannot share it with {name} again, unless all show the wager to it.':
    'Andere sind an dieser Wette beteiligt, deshalb kannst du sie nicht noch einmal mit {name} teilen, außer alle zeigen der Gruppe die Wette.',
  'Others take part in this wager, so you can only share all your numbers with a group that sees the wager.':
    'Andere sind an dieser Wette beteiligt, deshalb kannst du alle deine Zahlen nur mit einer Gruppe teilen, die die Wette sieht.',
  'For another group, make your own copy, and share that.':
    'Für eine andere Gruppe mach eine eigene Kopie und teile die.',
  'since {time}': 'seit {time}',

  // Payments
  'You have paid {name}': 'Du hast {name} bezahlt:',
  'You pay {name}': 'Du zahlst {name}',
  '{name} has paid you': '{name} hat dir bezahlt:',
  '{name} pays you': '{name} zahlt dir',
  '{name} has paid {to}': '{name} hat {to} bezahlt:',
  '{name} pays {to}': '{name} zahlt {to}',
  'Paid on {time}': 'Bezahlt am {time}',
  'Received on {time}': 'Erhalten am {time}',
  'Not paid': 'Nicht bezahlt',
  'Not received': 'Nicht erhalten',
  'Whoever has made the wager says when it has arrived.':
    'Wer die Wette angelegt hat, sagt, wann es angekommen ist.',
  '{name} says when it has arrived.': '{name} sagt, wann es angekommen ist.',
  'What is paid': 'Was bezahlt ist',
  'What is received counts already. This is still to pay:':
    'Was angekommen ist, zählt schon. Das ist noch zu zahlen:',
  'Who pays': 'Wer zahlt',

  // What waits on the device
  'This is the version of the server.': 'Das ist der Stand des Servers.',
  'Waiting to be sent': 'Wartet aufs Senden',
  'Saved on this device. It is sent on its own when there is a connection and this app is open. The time at which you saved it counts, but the time at which the server gets it is shown too. {children}':
    'Auf diesem Gerät gespeichert. Es wird von selbst gesendet, sobald es eine Verbindung gibt und diese App offen ist. Es zählt die Zeit, zu der du es gespeichert hast, aber es steht auch da, wann der Server es bekommt. {children}',
  'Discard “{value}” for “{titleOf}”': '„{value}“ für „{titleOf}“ verwerfen',
  Discard: 'Verwerfen',
  'It is discarded.': 'Es ist verworfen.',
  'Discard this change?': 'Diese Änderung verwerfen?',
  '“{value}” for “{titleOf}” is only on this device. You cannot undo this.':
    '„{value}“ für „{titleOf}“ gibt es nur auf diesem Gerät. Das lässt sich nicht rückgängig machen.',
  'Not saved': 'Nicht gespeichert',
  'Changed on the server in the meantime': 'Inzwischen auf dem Server geändert',
  'The server did not take this': 'Der Server hat das nicht angenommen',
  'Somewhere else, for example on another device, the same was changed. So this was not saved. Copy what you still need, then load the version of the server.':
    'Dasselbe wurde anderswo geändert, zum Beispiel auf einem anderen Gerät. Deshalb ist das nicht gespeichert. Kopiere, was du noch brauchst, und lade dann den Stand des Servers.',
  '{message} Copy what you still need.': '{message} Kopiere, was du noch brauchst.',
  'You saved this on {time}.': 'Du hast das am {time} gespeichert.',
  Copy: 'Kopieren',
  'Load the version of the server': 'Stand des Servers laden',
  'Remove it here': 'Hier entfernen',
  'Could not copy it. Select the text above.': 'Das Kopieren ging nicht. Markiere den Text oben.',
  'Say whom you invite.': 'Sag, wen du einlädst.',
  'Add {name}': '{name} hinzufügen',
  Next: 'Weiter',
  'Who else bets with you?': 'Wer wettet noch mit dir?',
  'Name, username or email address': 'Name, Benutzername oder E-Mail-Adresse',
  'Next, you enter what {names} say. You get a link too, so that they can join later.':
    'Als Nächstes gibst du ein, was {names} sagt. Du bekommst auch einen Link, damit die Person später dazukommen kann.',
  'You get a link for {name}. They log in with it, and enter their number themselves.':
    'Du bekommst einen Link für {name}. Damit meldet sich die Person an und gibt ihre Zahl selbst ein.',
  'We send a link to {name}. The mail says who you are, but not what the wager is about.':
    'Wir schicken einen Link an {name}. In der Mail steht, wer du bist, aber nicht, worum es in der Wette geht.',
  'Email address of {name}': 'E-Mail-Adresse von {name}',
  Send: 'Senden',
  'Send by email to {name}': 'Per E-Mail senden an {name}',
  'Send by email': 'Per E-Mail senden',
  'It is on its way to {email}.': 'Er ist unterwegs an {email}.',
  '{names} can join later': '{names}: später dazukommen',
  'Only if you both want: with this link, they see all your wagers together in an account of their own, new or old. It is for one person and works once, for 7 days.':
    'Nur wenn ihr beide wollt: Mit diesem Link sieht die Person alle eure gemeinsamen Wetten in ihrem eigenen Konto, ob neu oder schon vorhanden. Er ist für eine Person und funktioniert einmal, 7 Tage lang.',
  'No mail to {email}: {problem}': 'Keine Mail an {email}: {problem}',
  'The link for {name} is on its way to {email}.': 'Der Link für {name} ist unterwegs an {email}.',
  'This is a new link. The old one does not work any more.':
    'Das ist ein neuer Link. Der alte funktioniert nicht mehr.',
  'Did somebody else get the link? Make a new one':
    'Hat jemand anderes den Link bekommen? Neuen erstellen',
  'We send a link with which {name} can join later. You can also send it yourself, or leave it.':
    'Wir schicken einen Link, mit dem {name} später dazukommen kann. Du kannst ihn auch selbst schicken oder es lassen.',
  'Get no more invitations by mail?': 'Keine Einladungen mehr per Mail bekommen?',
  'Then nobody can have an invitation sent to your address from here, whoever it is. Your friends can still send you a link themselves.':
    'Dann kann niemand mehr von hier aus eine Einladung an deine Adresse schicken lassen, egal wer. Deine Freunde können dir weiterhin selbst einen Link schicken.',
  'No more invitations by mail': 'Keine Einladungen mehr per Mail',
  'Nobody can have an invitation sent to your address from here any more.':
    'Niemand kann mehr von hier aus eine Einladung an deine Adresse schicken lassen.',
  'How does {name} answer?': 'Wie antwortet {name}?',
  'Answer on this device': 'Auf diesem Gerät antworten',
  'Invite {name} to the app': '{name} in die App einladen',
  'Create wager': 'Wette anlegen',
  '{name} is chosen.': '{name} ist ausgewählt.',
  '{name} logs in with the link and answers alone. The wager waits until then. You get the link to copy when it is saved.':
    '{name} meldet sich mit dem Link an und antwortet allein. Bis dahin wartet die Wette. Den Link zum Kopieren bekommst du, sobald sie gespeichert ist.',
  'We send the link there. You can also send it yourself.':
    'Wir schicken den Link dorthin. Du kannst ihn auch selbst schicken.',
  'A link is on its way to {emails}.': 'Ein Link ist unterwegs an {emails}.',
  'More about this': 'Mehr dazu',
  'What happens then?': 'Was passiert dann?',
  'The group then sees everything in this wager: numbers, notes, result and payments.':
    'Die Gruppe sieht dann alles in dieser Wette: Zahlen, Notizen, Ergebnis und Zahlungen.',
  '{group} then does not see this wager any more.': '{group} sieht diese Wette dann nicht mehr.',
  'It also stops seeing the numbers that people in this wager share with it themselves, and sees that each of them has withdrawn a prediction.':
    'Sie sieht dann auch die Zahlen nicht mehr, die Beteiligte selbst mit ihr teilen, und sieht, dass sie alle eine Vorhersage zurückgezogen haben.',
  'Public link': 'Öffentlicher Link',
  'Public link proposed': 'Öffentlicher Link vorgeschlagen',
  'Anybody with the public link sees your numbers and your note too.':
    'Wer den öffentlichen Link hat, sieht auch deine Zahlen und deine Notiz.',
  'Anybody with the public link sees your numbers too, but not your note.':
    'Wer den öffentlichen Link hat, sieht auch deine Zahlen, aber nicht deine Notiz.',
  'Since {time}, anybody with this link can read it, with the notes.':
    'Seit {time} können alle mit diesem Link es lesen, auch die Notizen.',
  'Since {time}, anybody with this link can read it, without the notes.':
    'Seit {time} können alle mit diesem Link es lesen, ohne die Notizen.',
  'It ends if somebody else with an account comes to take part.':
    'Er endet, wenn noch jemand mit Konto dazukommt.',
  everybody: 'alle',
  'End the link': 'Link beenden',
  'Hide the notes': 'Notizen nicht zeigen',
  'Show the notes': 'Notizen zeigen',
  'None. With one, people without an account can read this.':
    'Keiner. Mit einem können Leute ohne Konto das hier lesen.',
  'Make a public link': 'Öffentlichen Link erstellen',
  'Change the public link': 'Öffentlichen Link ändern',
  'Make the link': 'Link erstellen',
  'There can be one once the wager has started.':
    'Es kann einen geben, sobald die Wette begonnen hat.',
  'End the link?': 'Link beenden?',
  'The old link stops working for everybody who has it. You get a new one to send.':
    'Der alte Link gilt für niemanden mehr, der ihn hat. Du bekommst einen neuen zum Verschicken.',
  'The link stops working for everybody who has it.':
    'Der Link gilt für niemanden mehr, der ihn hat.',
  'For a new one, all have to agree again.': 'Für einen neuen müssen wieder alle zustimmen.',
  'End it': 'Beenden',
  'You can only make a link with one.': 'Nur mit Verbindung kannst du einen Link erstellen.',
  'Whoever has the link can read this without an account. It is in no list, and nobody can guess it.':
    'Wer den Link hat, kann das hier ohne Konto lesen. Er steht in keiner Liste, und niemand kann ihn erraten.',
  '{names} have to say yes within 7 days. Silence is no yes. After that, each of you can end the link at any time.':
    'Innerhalb von 7 Tagen braucht es ein Ja von {names}. Schweigen ist kein Ja. Danach könnt ihr alle den Link jederzeit beenden.',
  'Guests cannot agree here: ask them whether they mind.':
    'Gäste können hier nicht zustimmen: Frag sie, ob es für sie in Ordnung ist.',
  'What can be read': 'Was man lesen kann',
  'Show the notes too': 'Auch die Notizen zeigen',
  'Somebody who takes part has replaced or ended it, or somebody new takes part. Ask whoever sent it to you for a new one.':
    'Jemand von den Beteiligten hat ihn ersetzt oder beendet, oder es ist jemand dazugekommen. Frag die Person, von der du ihn hast, nach einem neuen.',
  'Anybody with the link sees it': 'Alle mit dem Link sehen es',
  'Groups see it': 'Gruppen sehen es',
  'Where you post the link, a chat shows the text, the names and the last numbers at once. It can keep them, also after the link has ended.':
    'Wo du den Link postest, zeigt ein Chat sofort den Text, die Namen und die letzten Zahlen. Er kann sie behalten, auch wenn der Link nicht mehr gilt.',
  'Anybody with the public link sees the text and the details too.':
    'Alle mit dem öffentlichen Link sehen auch den Text und die Details.',
  '{groups} see the text and the details too.': {
    one: '{groups} sieht auch den Text und die Details.',
    other: '{groups} sehen auch den Text und die Details.',
  },
  'You can only read this. The page always shows the present state.':
    'Du kannst das hier nur lesen. Die Seite zeigt immer den aktuellen Stand.',
  'What is HowSure?': 'Was ist HowSure?',
  'HowSure is for predictions and friendly wagers on what nobody knows yet.':
    'HowSure ist für Vorhersagen und Wetten unter Freunden über Dinge, die noch niemand weiß.',
  'Each person says how likely each answer is, for example 70%. When the result is known, a score shows who was closer to the truth.':
    'Jede Person sagt, wie wahrscheinlich jede Antwort ist, zum Beispiel 70 %. Wenn das Ergebnis feststeht, zeigt eine Punktzahl, wer näher an der Wahrheit lag.',
  'In a wager, those who were closer get something from the others: money, or something for fun such as cookies. To say what you really believe is the best choice.':
    'Bei einer Wette bekommt, wer näher lag, etwas von den anderen: Geld oder etwas zum Spaß wie Kekse. Am besten sagt man, was man wirklich glaubt.',
  'Short lessons on belief and bets': 'Kurze Lektionen über Überzeugungen und Wetten',
  'Another result is proposed. It counts when all have agreed.':
    'Ein anderes Ergebnis ist vorgeschlagen. Es gilt, wenn alle zugestimmt haben.',
  'A result is proposed. It counts when all have agreed.':
    'Ein Ergebnis ist vorgeschlagen. Es gilt, wenn alle zugestimmt haben.',
  'Anybody with the link can then read this wager without an account:':
    'Alle mit dem Link können diese Wette dann ohne Konto lesen:',
  'Each of you can end the link at any time.': 'Ihr könnt den Link alle jederzeit beenden.',
  'The text and the details, the numbers and amounts of everybody in the wager, the result, and who has paid. Always the present state.':
    'Der Text und die Details, die Zahlen und Beträge von allen in der Wette, das Ergebnis und wer bezahlt hat. Immer der aktuelle Stand.',
  'The text and the details, all your numbers with their times, also those that you add later, the result and your score. Always the present state.':
    'Der Text und die Details, alle deine Zahlen mit ihren Zeiten, auch die, die du später hinzufügst, das Ergebnis und deine Punkte. Immer der aktuelle Stand.',
  'The display names, and the names of guests. Whoever has no display name is only “Person 1”. No usernames, pictures or groups.':
    'Die Anzeigenamen und die Namen von Gästen. Wer keinen Anzeigenamen hat, ist nur „Person 1“. Keine Benutzernamen, Bilder oder Gruppen.',
  'Not the numbers that people have written down outside of the wager.':
    'Nicht die Zahlen, die jemand außerhalb der Wette aufgeschrieben hat.',
  'Not the notes.': 'Nicht die Notizen.',
  'The notes too.': 'Auch die Notizen.',
  'Whoever has the link can pass it on, and can keep what they have read.':
    'Wer den Link hat, kann ihn weitergeben und behalten, was darin stand.',
  'The public link does not work any more.': 'Der öffentliche Link gilt nicht mehr.',
  'The public link is a new one now. The old one does not work any more.':
    'Es gibt jetzt einen neuen öffentlichen Link. Der alte gilt nicht mehr.',
  'There is a public link now, under “Details”.':
    'Es gibt jetzt einen öffentlichen Link, unter „Details“.',
  'The public link is copied.': 'Der öffentliche Link ist kopiert.',
  'The public link shows the notes now.': 'Der öffentliche Link zeigt jetzt die Notizen.',
  'The public link does not show the notes any more.':
    'Der öffentliche Link zeigt die Notizen nicht mehr.',
  'There is a link when all have agreed.': 'Es gibt einen Link, wenn alle zugestimmt haben.',
  'There is no public link: the proposal is over.':
    'Es gibt keinen öffentlichen Link: Der Vorschlag ist erledigt.',
  'You propose a public link to this wager':
    'Du schlägst einen öffentlichen Link zu dieser Wette vor',
  '{name} proposes a public link to this wager':
    '{name} schlägt einen öffentlichen Link zu dieser Wette vor',
  'It waits for answers. The people and their numbers are here once it has started.':
    'Es fehlen noch Antworten. Die Beteiligten und ihre Zahlen sind hier, sobald es begonnen hat.',
  'First all have to decide {asked}. After that, you can propose something else, for example another text, or to cancel the wager.':
    'Erst müssen alle entscheiden, {asked}. Danach kannst du etwas anderes vorschlagen, zum Beispiel einen anderen Text oder die Wette abzubrechen.',
  'While a result is proposed, nobody can propose anything else. If you want that, do not agree, or withdraw the proposal.':
    'Solange ein Ergebnis vorgeschlagen ist, kann niemand etwas anderes vorschlagen. Wenn du das willst, stimme nicht zu oder zieh den Vorschlag zurück.',
} as const

export default wager
