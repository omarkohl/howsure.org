/** "How sure are you?" */
const elicit = {
  '“{text}”': '„{text}“',

  // The start
  'Write the claim you want to put a number on.':
    'Schreib die Aussage auf, für die du eine Zahl suchst.',
  'Shorten the claim to {most} characters or fewer.':
    'Kürze die Aussage auf höchstens {most} Zeichen.',
  'Enter an amount above zero, with at most two decimals.':
    'Gib einen Betrag über null ein, mit höchstens zwei Nachkommastellen.',
  'You were invited to put your own number on this claim. Your answers stay with you.':
    'Du bist eingeladen, deine eigene Zahl für diese Aussage zu finden. Deine Antworten bleiben bei dir.',
  'You have a run in progress in this tab; starting here replaces it.':
    'In diesem Tab läuft schon eine Befragung; wenn du hier beginnst, wird sie ersetzt.',
  'Resolution criteria from the invite:': 'Wann die Aussage gilt, laut Einladung:',
  'Something that will turn out true or false':
    'Etwas, das sich als wahr oder falsch erweisen wird',
  'A question with several possible answers': 'Eine Frage mit mehreren möglichen Antworten',
  'Something that will turn out to be a number': 'Etwas, bei dem eine Zahl herauskommt',
  'What kind of claim?': 'Was für eine Aussage?',
  'Yes or no': 'Ja oder nein',
  'It will turn out true or false.': 'Sie wird sich als wahr oder falsch erweisen.',
  'One of several outcomes': 'Eine von mehreren Antworten',
  'Exactly one of a list will happen.': 'Genau eine aus einer Liste wird eintreten.',
  'A number': 'Eine Zahl',
  'Something measured, such as a temperature or a time.':
    'Etwas Gemessenes, zum Beispiel eine Temperatur oder eine Zeit.',
  Stake: 'Einsatz',
  'Pick an amount big enough that you would genuinely think before answering.':
    'Wähle einen Betrag, bei dem du vor jeder Antwort wirklich nachdenken würdest.',
  Amount: 'Betrag',
  Currency: 'Währung',
  'How thorough?': 'Wie gründlich?',
  Quick: 'Schnell',
  'About 6 questions, a coarse range.': 'Etwa 6 Fragen, ein grober Bereich.',
  Thorough: 'Gründlich',
  'About 14 to 18 questions, a tighter range.': 'Etwa 14 bis 18 Fragen, ein engerer Bereich.',
  'Fixed by the invite': 'Von der Einladung vorgegeben',
  'The invite fixes these outcomes, so your answer can be compared with the sender’s:':
    'Die Einladung gibt diese Antworten vor, damit sich eure Zahlen vergleichen lassen:',
  'The invite fixes the range (in {unit}) and its parts, so your answer can be compared with the sender’s:':
    'Die Einladung gibt den Bereich (in {unit}) und seine Teile vor, damit sich eure Zahlen vergleichen lassen:',
  'The invite fixes the range and its parts, so your answer can be compared with the sender’s:':
    'Die Einladung gibt den Bereich und seine Teile vor, damit sich eure Zahlen vergleichen lassen:',
  'Outcomes from the invite': 'Antworten aus der Einladung',
  'You stopped before answering, so there is no result.':
    'Du hast vor der ersten Antwort aufgehört, deshalb gibt es kein Ergebnis.',
  'Start a new claim': 'Neue Aussage beginnen',
  'How does this work?': 'Wie funktioniert das?',
  'You have a finished estimate from {date}': 'Du hast eine fertige Schätzung vom {date}',
  'You have an unfinished estimate from {date}': 'Du hast eine angefangene Schätzung vom {date}',
  'It is still saved in this browser tab. Pick up where you left off, or start on a new claim; nothing is deleted until you choose to start a new one.':
    'Sie ist noch in diesem Browser-Tab gespeichert. Mach dort weiter oder beginne eine neue Aussage; gelöscht wird erst etwas, wenn du neu beginnst.',
  Continue: 'Weitermachen',
  'Start again': 'Von vorn beginnen',

  // The questions
  'Win {stake}': 'Du gewinnst {stake}',
  'Win the prize': 'Du gewinnst den Preis',
  '{prize} if {arm}': '{prize}, wenn {arm}',
  '{prize} if this is {strong}: {span}': '{prize}, wenn das {strong} ist: {span}',
  true: 'wahr',
  false: 'falsch',
  '{prize} if {describeLotteryWin}': '{prize}, wenn {describeLotteryWin}',
  'the spinner lands in the shaded part': 'das Glücksrad im farbigen Teil stehen bleibt',
  'a ball drawn at random is a winning ball': 'eine zufällig gezogene Kugel ein Gewinn ist',
  'the result is: {span}': 'das Ergebnis so ist: {span}',
  'the result is one of: {span}': 'das Ergebnis eines von diesen ist: {span}',
  'Which would you rather have?': 'Was hättest du lieber?',
  'I can’t separate these': 'Ich kann mich nicht entscheiden',
  'Approx. {n} questions left': {
    one: 'Noch etwa 1 Frage',
    other: 'Noch etwa {n} Fragen',
  },
  'More than before: your last answer pushed the search further out.':
    'Mehr als vorher: Deine letzte Antwort hat die Suche ausgeweitet.',
  'Stop here': 'Hier aufhören',
  'Which is more likely?': 'Was ist wahrscheinlicher?',
  'About equally likely': 'Etwa gleich wahrscheinlich',
  '{n} winning balls': { one: '1 Gewinnkugel', other: '{n} Gewinnkugeln' },
  '{n} losing balls': { one: '1 Niete', other: '{n} Nieten' },
  '{counts} out of {total}': '{counts} von {total}',
  'A spinner with a shaded wedge that wins {chance} of the time':
    'Ein Glücksrad mit einem farbigen Teil, das in {chance} der Fälle gewinnt',
  'One ball is drawn at random from {count}: it wins {chance} of the time':
    'Eine Kugel wird zufällig gezogen, {count}: Sie gewinnt in {chance} der Fälle',

  // Several outcomes
  'very unlikely': 'sehr unwahrscheinlich',
  unlikely: 'unwahrscheinlich',
  plausible: 'möglich',
  likely: 'wahrscheinlich',
  'near-certain': 'fast sicher',
  'Write the claim these outcomes belong to.':
    'Schreib die Aussage auf, zu der diese Antworten gehören.',
  'Outcomes so far': 'Antworten bisher',
  'no usable number': 'keine brauchbare Zahl',
  'Enter a percentage above 0 and below 100, with at most two decimals.':
    'Gib einen Prozentwert über 0 und unter 100 ein, mit höchstens zwei Nachkommastellen.',
  'Enter a percentage from 0 to 100, with at most two decimals.':
    'Gib einen Prozentwert von 0 bis 100 ein, mit höchstens zwei Nachkommastellen.',
  'Your own percentages, taken as typed. They should add up to 100%; Normalize scales them if you want that. They have not been checked yet. More questions to refine them are coming.':
    'Deine eigenen Prozentwerte, so wie eingegeben. Zusammen sollten sie 100 % ergeben; „Normalisieren“ rechnet sie um, wenn du das willst. Sie sind noch nicht geprüft. Es kommen noch Fragen, um sie zu verfeinern.',
  'Change my ratings': 'Meine Bewertungen ändern',
  'Change the outcomes': 'Antworten ändern',
  'First sketch': 'Erste Skizze',
  'A rough guess from the tiers you chose, scaled to add up to 100%. It has not been checked yet. More questions to refine this are coming.':
    'Eine grobe Schätzung aus deinen Stufen, umgerechnet auf zusammen 100 %. Sie ist noch nicht geprüft. Es kommen noch Fragen, um sie zu verfeinern.',
  'Name the outcome first.': 'Gib der Antwort zuerst einen Namen.',
  'That outcome is already in the list.': 'Diese Antwort steht schon in der Liste.',
  'Shorten the outcome to {most} characters or fewer.':
    'Kürze die Antwort auf höchstens {most} Zeichen.',
  'Say how likely it is: pick a tier.': 'Sag, wie wahrscheinlich sie ist: Wähle eine Stufe.',
  'You are changing a list the checks found a problem with. Read the whole list again: the same problem may be somewhere else in it.':
    'Du änderst eine Liste, in der die Prüfung ein Problem gefunden hat. Lies die ganze Liste noch einmal: Dasselbe Problem kann auch an anderer Stelle stecken.',
  'Add the narrower outcomes that replace “{replaced}”.':
    'Füge die genaueren Antworten hinzu, die „{replaced}“ ersetzen.',
  'The last outcomes were all very unlikely. Should “Everything else” be an outcome too?':
    'Die letzten Antworten waren alle sehr unwahrscheinlich. Soll „Alles andere“ auch eine Antwort sein?',
  'The last outcomes were all very unlikely, so something else may be what happens. Should “Everything else” be an outcome too?':
    'Die letzten Antworten waren alle sehr unwahrscheinlich, also passiert vielleicht etwas anderes. Soll „Alles andere“ auch eine Antwort sein?',
  'Everything else': 'Alles andere',
  'Add “Everything else”': '„Alles andere“ hinzufügen',
  'No, there is nothing else': 'Nein, es gibt nichts anderes',
  'That is the most outcomes the tool handles ({most}). Remove one to add another.':
    'Mehr Antworten gehen hier nicht ({most}). Entferne eine, um eine andere hinzuzufügen.',
  'What is the first outcome?': 'Was ist die erste Antwort?',
  'Is there another outcome?': 'Gibt es noch eine Antwort?',
  Percent: 'Prozent',
  'Add outcome': 'Antwort hinzufügen',
  'That is all the outcomes': 'Das sind alle Antworten',
  'Use tiers instead of numbers': 'Stufen statt Zahlen verwenden',
  'Use numbers instead of tiers': 'Zahlen statt Stufen verwenden',
  'How likely is each outcome?': 'Wie wahrscheinlich ist jede Antwort?',
  'The outcomes come from the invite and cannot be changed. Rate each one.':
    'Die Antworten kommen aus der Einladung und lassen sich nicht ändern. Bewerte jede.',
  'That is all rated': 'Alles ist bewertet',
  'Rate every outcome first.': 'Bewerte zuerst jede Antwort.',
  '{label}, percent': '{label}, Prozent',
  'Some numbers are not usable yet.': 'Einige Zahlen sind noch nicht brauchbar.',
  'The numbers add up to 100%.': 'Die Zahlen ergeben zusammen 100 %.',
  '1 point too many': '1 Punkt zu viel',
  '1 point not yet placed': '1 Punkt noch nicht verteilt',
  '{amount} points too many': '{amount} Punkte zu viel',
  '{amount} points not yet placed': '{amount} Punkte noch nicht verteilt',

  // Checks of the list
  'This list has a problem': 'Diese Liste hat ein Problem',
  '“{labelOf}” and “{labelOf2}” can both happen.':
    '„{labelOf}“ und „{labelOf2}“ können beide eintreten.',
  'It could turn out to be none of these.': 'Es könnte auch nichts davon eintreten.',
  'This is the wrong tool for outcomes that overlap or leave something out: their probabilities cannot add up to 100%. Fix the list, and the numbers will mean something. If you keep it as it is, the numbers carry a notice that they mean nothing.':
    'Für Antworten, die sich überschneiden oder etwas auslassen, ist das hier das falsche Werkzeug: Ihre Wahrscheinlichkeiten können nicht zusammen 100 % ergeben. Verbessere die Liste, dann bedeuten die Zahlen etwas. Wenn du sie so lässt, steht bei den Zahlen, dass sie nichts bedeuten.',
  'Keep them as they are': 'So lassen',
  'Check {value} of {length}. The outcomes must not overlap, and together they must cover everything that could happen.':
    'Prüfung {value} von {length}. Die Antworten dürfen sich nicht überschneiden und müssen zusammen alles abdecken, was passieren kann.',
  'Can “{labelOf}” and “{labelOf2}” both happen?':
    'Können „{labelOf}“ und „{labelOf2}“ beide eintreten?',
  'Could it turn out to be none of these?': 'Könnte auch nichts davon eintreten?',
  'No, only one can happen': 'Nein, nur eines kann eintreten',
  'Yes, both can happen': 'Ja, beides kann eintreten',
  'No, one of these will happen': 'Nein, eines davon tritt ein',
  'Yes, it could': 'Ja, das könnte sein',
  'Another outcome already has that name.': 'Eine andere Antwort heißt schon so.',
  'Give it a name first.': 'Gib ihr zuerst einen Namen.',
  'Add another outcome': 'Noch eine Antwort hinzufügen',
  'The list is full. Use “Change the outcomes” to merge or remove some, then check it again.':
    'Die Liste ist voll. Mit „Antworten ändern“ kannst du welche zusammenfassen oder entfernen, danach prüfe sie noch einmal.',
  'Percent for “Everything else”{input}': 'Prozent für „Alles andere“{input}',
  'Add it': 'Hinzufügen',
  '{a} or {b}': '{a} oder {b}',
  'Rename “{a}” and “{b}”': '„{a}“ und „{b}“ umbenennen',
  'Merge “{a}” and “{b}”': '„{a}“ und „{b}“ zusammenfassen',
  'Replace “{a}” with narrower outcomes': '„{a}“ durch genauere Antworten ersetzen',
  'New name for “{a}”': 'Neuer Name für „{a}“',
  'Save names': 'Namen speichern',
  'Name of the merged outcome': 'Name der zusammengefassten Antwort',
  'Merge them': 'Zusammenfassen',
  'The outcomes overlap or leave something out, so these numbers do not mean anything: the probabilities of such outcomes cannot add up to 100%.':
    'Die Antworten überschneiden sich oder lassen etwas aus, deshalb bedeuten diese Zahlen nichts: Die Wahrscheinlichkeiten solcher Antworten können nicht zusammen 100 % ergeben.',

  // A number
  'Write the plausible minimum without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Schreib das plausible Minimum ohne Tausenderzeichen (1000, nicht 1,000); nimm einen Punkt vor Nachkommastellen.',
  'Enter the plausible minimum as a number.': 'Gib das plausible Minimum als Zahl ein.',
  'Write the plausible maximum without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Schreib das plausible Maximum ohne Tausenderzeichen (1000, nicht 1,000); nimm einen Punkt vor Nachkommastellen.',
  'Enter the plausible maximum as a number.': 'Gib das plausible Maximum als Zahl ein.',
  'Write the threshold without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Schreib die Schwelle ohne Tausenderzeichen (1000, nicht 1,000); nimm einen Punkt vor Nachkommastellen.',
  'Enter the threshold as a number.': 'Gib die Schwelle als Zahl ein.',
  'Write the claim this number belongs to.': 'Schreib die Aussage auf, zu der diese Zahl gehört.',
  'Draw your distribution': 'Zeichne deine Verteilung',
  'Draw how likely each value is, relative to the others. The chance for each range follows from the curve. Questions can refine it from here.':
    'Zeichne, wie wahrscheinlich jeder Wert im Vergleich zu den anderen ist. Daraus ergibt sich die Wahrscheinlichkeit für jeden Bereich. Fragen können das danach verfeinern.',
  'Give each range the chance that the number lands in it. Anything goes while you work; the total says how far you are from 100%, and Normalize scales the bars to 100% if you want that. Questions can refine it from here.':
    'Gib jedem Bereich die Wahrscheinlichkeit, dass die Zahl darin liegt. Zwischendurch ist alles erlaubt; die Summe zeigt, wie weit du von 100 % entfernt bist, und „Normalisieren“ rechnet die Balken auf 100 % um, wenn du das willst. Fragen können das danach verfeinern.',
  Bars: 'Balken',
  'Start the questions': 'Mit den Fragen beginnen',
  'Use bars instead': 'Lieber Balken verwenden',
  'Draw a curve instead': 'Lieber eine Kurve zeichnen',
  'Change the range': 'Bereich ändern',
  'That threshold is already there.': 'Diese Schwelle gibt es schon.',
  'A threshold has to lie between the minimum and the maximum.':
    'Eine Schwelle muss zwischen Minimum und Maximum liegen.',
  'At most {value} thresholds fit.': 'Es passen höchstens {value} Schwellen.',
  'The maximum has to be above the minimum.': 'Das Maximum muss über dem Minimum liegen.',
  'A threshold lies outside the range: remove it or widen the range.':
    'Eine Schwelle liegt außerhalb des Bereichs: Entferne sie oder erweitere den Bereich.',
  'What range could the number take?': 'In welchem Bereich könnte die Zahl liegen?',
  'Plausible minimum': 'Plausibles Minimum',
  'Plausible maximum': 'Plausibles Maximum',
  'Unit (optional)': 'Einheit (optional)',
  'Thresholds that matter': 'Wichtige Schwellen',
  'Values where the answer changes something for you (frost at 0, a missed connection at 8). The ranges always break there.':
    'Werte, bei denen sich für dich etwas ändert (Frost bei 0, ein verpasster Anschluss bei 8). Dort beginnt immer ein neuer Bereich.',
  Thresholds: 'Schwellen',
  'Remove threshold {value}': 'Schwelle {value} entfernen',
  Threshold: 'Schwelle',
  'Add threshold': 'Schwelle hinzufügen',
  'Draw the distribution': 'Verteilung zeichnen',
  'relative likelihood': 'relative Wahrscheinlichkeit',
  'Drag a point up or down, or type a height for each point below. The height is a relative likelihood, on a scale of 0 to 100 that has no unit: only the shape counts, so it is not a percentage. Dashed lines mark where the ranges break.':
    'Zieh einen Punkt nach oben oder unten, oder gib unten für jeden Punkt eine Höhe ein. Die Höhe ist eine relative Wahrscheinlichkeit auf einer Skala von 0 bis 100 ohne Einheit: Nur die Form zählt, es ist also kein Prozentwert. Gestrichelte Linien zeigen, wo die Bereiche beginnen.',
  'Curve points': 'Punkte der Kurve',
  'Relative likelihood at {value}{unit}': 'Relative Wahrscheinlichkeit bei {value}{unit}',
  'A height is a plain number from 0 to 100, not a percentage; blank counts as 0.':
    'Eine Höhe ist eine einfache Zahl von 0 bis 100, kein Prozentwert; leer zählt als 0.',
  'Chance per range': 'Wahrscheinlichkeit je Bereich',
  'Some heights are not usable yet.': 'Einige Höhen sind noch nicht brauchbar.',
  'Raise at least one point to draw a curve.':
    'Heb mindestens einen Punkt an, um eine Kurve zu zeichnen.',
  'This curve cannot be cut into ranges: change a point.':
    'Diese Kurve lässt sich nicht in Bereiche teilen: Ändere einen Punkt.',
  'below {x}': 'unter {x}',
  '{from} to below {to}': '{from} bis unter {to}',
  '{x} or more': '{x} oder mehr',

  // The result
  'about {percent}': 'etwa {percent}',
  'above {x}': 'über {x}',
  'no range yet': 'noch kein Bereich',
  'at {percent}': 'bei {percent}',
  'between {low} and {high}': 'zwischen {low} und {high}',
  'Resolution criteria (optional)': 'Wann die Aussage gilt (optional)',
  'What would have to happen for the claim to count as true? Writing it down makes the claim sharper, for you and for anyone you share it with.':
    'Was müsste passieren, damit die Aussage als wahr gilt? Es aufzuschreiben macht sie klarer, für dich und für alle, mit denen du sie teilst.',
  "This is a shared result: someone else's answers about this claim.":
    'Das ist ein geteiltes Ergebnis: Antworten von jemand anderem zu dieser Aussage.',
  'Elicit your own belief on this claim': 'Finde deine eigene Zahl zu dieser Aussage',
  'The claim: {span}': 'Die Aussage: {span}',
  'Resolution criteria: {span}': 'Wann die Aussage gilt: {span}',
  'Your answers don’t hang together': 'Deine Antworten passen nicht zusammen',
  'These answers don’t hang together': 'Diese Antworten passen nicht zusammen',
  'The usual cause is that the claim can mean more than one thing. The number below is still what the answers say.':
    'Meistens liegt das daran, dass die Aussage mehrdeutig ist. Die Zahl unten ist trotzdem das, was die Antworten sagen.',
  'The usual cause is that the claim can mean more than one thing. Say what would settle it below, then run it again with that in mind. The number below is still what your answers say.':
    'Meistens liegt das daran, dass die Aussage mehrdeutig ist. Schreib unten auf, wann sie gilt, und beantworte die Fragen damit noch einmal. Die Zahl unten ist trotzdem das, was deine Antworten sagen.',
  'Run it again': 'Noch einmal beantworten',
  'Your answers say the chance is': 'Laut deinen Antworten ist die Wahrscheinlichkeit',
  'The answers say the chance is': 'Laut den Antworten ist die Wahrscheinlichkeit',
  'You could not tell the claim from the lotteries':
    'Du konntest dich nicht zwischen Aussage und Glücksspiel entscheiden',
  'The answers did not separate the claim from the lotteries':
    'Die Antworten entscheiden nicht zwischen Aussage und Glücksspiel',
  'Your answers say': 'Deine Antworten sagen',
  'The answers say': 'Die Antworten sagen',
  'No range yet': 'Noch kein Bereich',
  'Best single guess: {value}': 'Beste einzelne Schätzung: {value}',
  'No single best guess: your answers only bound one side.':
    'Keine einzelne Schätzung: Deine Antworten begrenzen nur eine Seite.',
  'No single best guess: the answers only bound one side.':
    'Keine einzelne Schätzung: Die Antworten begrenzen nur eine Seite.',
  'This is coarse: your answers only bound one side of your belief.':
    'Das ist grob: Deine Antworten begrenzen nur eine Seite.',
  'This is coarse: the answers only bound one side of the belief.':
    'Das ist grob: Die Antworten begrenzen nur eine Seite.',
  'This is coarse: you stopped before the search was finished.':
    'Das ist grob: Du hast aufgehört, bevor die Suche fertig war.',
  'This is coarse: the search was stopped before it was finished.':
    'Das ist grob: Die Suche wurde vorher beendet.',
  'This is coarse: answers you dropped leave the search unfinished.':
    'Das ist grob: Ohne die Antworten, die du verworfen hast, ist die Suche nicht fertig.',
  'This is coarse: answers that were dropped leave the search unfinished.':
    'Das ist grob: Ohne die verworfenen Antworten ist die Suche nicht fertig.',
  'No single best guess: you never preferred either side, which is an honest answer when you don’t know.':
    'Keine einzelne Schätzung: Du hast nie eine Seite bevorzugt. Das ist eine ehrliche Antwort, wenn man es nicht weiß.',
  'No single best guess: neither side was ever preferred, which is an honest answer when someone does not know.':
    'Keine einzelne Schätzung: Keine Seite wurde je bevorzugt. Das ist eine ehrliche Antwort, wenn man es nicht weiß.',
  'The answers you kept don’t say which side of any of the chances offered you prefer, so there is nothing to report.':
    'Die Antworten, die du behalten hast, bevorzugen nirgends eine Seite, deshalb gibt es kein Ergebnis.',
  'The answers that were kept don’t say which side of any of the chances offered was preferred, so there is nothing to report.':
    'Die behaltenen Antworten bevorzugen nirgends eine Seite, deshalb gibt es kein Ergebnis.',
  'Something to ponder': 'Etwas zum Nachdenken',
  'What you said about the claim and what you said about its being false add up to more than 100%. The range above is wider because of it.':
    'Was du über die Aussage und über ihr Gegenteil gesagt hast, ergibt zusammen mehr als 100 %. Der Bereich oben ist deshalb breiter.',
  'What was said about the claim and what was said about its being false add up to more than 100%. The range above is wider because of it.':
    'Was über die Aussage und über ihr Gegenteil gesagt wurde, ergibt zusammen mehr als 100 %. Der Bereich oben ist deshalb breiter.',
  'What you said about the claim and what you said about its being false add up to less than 100%. The range above is wider because of it.':
    'Was du über die Aussage und über ihr Gegenteil gesagt hast, ergibt zusammen weniger als 100 %. Der Bereich oben ist deshalb breiter.',
  'What was said about the claim and what was said about its being false add up to less than 100%. The range above is wider because of it.':
    'Was über die Aussage und über ihr Gegenteil gesagt wurde, ergibt zusammen weniger als 100 %. Der Bereich oben ist deshalb breiter.',
  'Answers that contradict each other': 'Antworten, die sich widersprechen',
  'an {percent} spinner': 'ein Glücksrad mit {percent}',
  'a {percent} spinner': 'ein Glücksrad mit {percent}',
  'an {percent} ball draw': 'eine Ziehung mit {percent}',
  'a {percent} ball draw': 'eine Ziehung mit {percent}',
  '{answer} at {percent}': '{answer}, bei {percent}',
  'answer {n} ({answer})': 'Antwort {n} ({answer})',
  'Preferred: {what} to {a}, but {b} to it.': 'Lieber {what} als {a}, aber lieber {b} als das.',
  'You preferred {what} to {a}, but {b} to it.':
    'Du wolltest lieber {what} als {a}, aber lieber {b} als das.',
  'Answered: the comparison with {lottery} differently when it came back: first “{first}”, then “{second}”.':
    'Beim zweiten Mal gab es eine andere Antwort ({lottery}): zuerst „{first}“, dann „{second}“.',
  'You answered the comparison with {lottery} differently when it came back: first “{first}”, then “{second}”.':
    'Beim zweiten Mal hast du anders geantwortet ({lottery}): zuerst „{first}“, dann „{second}“.',
  'That was a misclick, drop it {reference}{answer}':
    'Das war ein Versehen, verwerfen {reference}{answer}',
  '— {answer}, which disagrees with {other}': '— {answer}, im Widerspruch zu: {other}',
  'Your answers only bound one side, so there is no single number yet. Set your own belief above, then {then}.':
    'Deine Antworten begrenzen nur eine Seite, deshalb gibt es noch keine einzelne Zahl. Gib oben deine eigene ein, dann {then}.',
  'The adjusted belief above is not a percentage yet. Fix it, then {then}.':
    'Deine eigene Zahl oben ist noch kein Prozentwert. Verbessere sie, dann {then}.',
  bet: 'wette',
  'try again': 'versuch es noch einmal',
  'Dropped as a misclick.': 'Als Versehen verworfen.',
  'Bring back {answer}': 'Zurückholen: {answer}',
  'Bring it back': 'Zurückholen',
  'This one sits outside the range your other answers point to.':
    'Diese liegt außerhalb des Bereichs, auf den deine anderen Antworten deuten.',
  'This one sits outside the range the other answers point to.':
    'Diese liegt außerhalb des Bereichs, auf den die anderen Antworten deuten.',
  'After this, the range was {describeBand}.': 'Danach war der Bereich {describeBand}.',
  'Your answers implied': 'Laut deinen Antworten',
  'The answers implied': 'Laut den Antworten',
  'You then set your belief to': 'Du hast dann selbst gewählt:',
  'The belief was then set to': 'Danach selbst gewählt:',
  'Show the full trace of the answers': 'Alle Antworten im Einzelnen',
  'Show the full trace of your answers': 'Alle deine Antworten im Einzelnen',
  'Answer {value}.': 'Antwort {value}.',
  'Done with this claim?': 'Fertig mit dieser Aussage?',
  'Adjust your belief': 'Deine Zahl anpassen',
  'The adjusted belief': 'Die selbst gewählte Zahl',
  'Your belief': 'Deine Zahl',
  'The answers imply': 'Laut den Antworten',
  'Your answers imply': 'Laut deinen Antworten',
  'Your adjusted belief (%)': 'Deine eigene Zahl (%)',
  'Your adjusted belief': 'Deine eigene Zahl',
  'Your answers only bound one side, so there is no starting value: set your own.':
    'Deine Antworten begrenzen nur eine Seite, deshalb gibt es keinen Startwert: Wähle selbst einen.',
  'This was set above what the answers implied.':
    'Das liegt über dem, was die Antworten ergeben haben.',
  'You set this above what your answers implied.':
    'Das liegt über dem, was deine Antworten ergeben haben.',
  'This was set below what the answers implied.':
    'Das liegt unter dem, was die Antworten ergeben haben.',
  'You set this below what your answers implied.':
    'Das liegt unter dem, was deine Antworten ergeben haben.',
  'This was set within what the answers implied.':
    'Das liegt in dem Bereich, den die Antworten ergeben haben.',
  'You set this within what your answers implied.':
    'Das liegt in dem Bereich, den deine Antworten ergeben haben.',

  // The result of several outcomes
  'Some of your numbers are not percentages yet. Fix them, then {then}.':
    'Einige deiner Zahlen sind noch keine Prozentwerte. Verbessere sie, dann {then}.',
  'Your numbers are not at 100% yet ({gap}). Press Normalize, or fix them, then {then}.':
    'Deine Zahlen ergeben noch nicht 100 % ({gap}). Drück auf „Normalisieren“ oder verbessere sie, dann {then}.',
  'Their result': 'Das Ergebnis der anderen Person',
  'Your result': 'Dein Ergebnis',
  'This is someone else’s result, opened from a link. Where it says “you”, it means the person who shared it. Nothing here can be changed.':
    'Das ist das Ergebnis von jemand anderem, aus einem Link. Mit „du“ ist die Person gemeint, die es geteilt hat. Hier lässt sich nichts ändern.',
  'Stopped early, so some outcomes are still rough guesses.':
    'Vorzeitig beendet, deshalb sind einige Antworten noch grob geschätzt.',
  'You stopped early, so some outcomes are still rough guesses.':
    'Du hast vorzeitig aufgehört, deshalb sind einige Antworten noch grob geschätzt.',
  'Result per outcome': 'Ergebnis je Antwort',
  '(range widened)': '(Bereich erweitert)',
  'Best single number: about {value}': 'Beste einzelne Zahl: etwa {value}',
  'No single number yet: the range has no upper or lower end.':
    'Noch keine einzelne Zahl: Der Bereich ist auf einer Seite offen.',
  'From the first guess': 'Aus der ersten Schätzung',
  'From your first guess': 'Aus deiner ersten Schätzung',
  'From {n} answers': { one: 'Aus 1 Antwort', other: 'Aus {n} Antworten' },
  'Some of the answers do not fit together': 'Einige der Antworten passen nicht zusammen',
  'Some of your answers do not fit together': 'Einige deiner Antworten passen nicht zusammen',
  'Nothing was rescaled: the ranges just got wider.':
    'Nichts wurde umgerechnet: Die Bereiche sind nur breiter geworden.',
  Insights: 'Erkenntnisse',
  'Merge rare outcomes': 'Seltene Antworten zusammenfassen',
  '{value} are each very unlikely (together about {value2}). You can merge them into “Everything else”; nothing is merged unless you choose to. Merging, and undoing it, resets your own numbers below.':
    'Diese sind alle sehr unwahrscheinlich: {value} (zusammen etwa {value2}). Du kannst sie zu „Alles andere“ zusammenfassen, aber nur, wenn du willst. Das Zusammenfassen und das Rückgängigmachen setzen deine eigenen Zahlen unten zurück.',
  'Merge them into “Everything else”': 'Zu „Alles andere“ zusammenfassen',
  'Some outcomes are merged into “Everything else”.':
    'Einige Antworten sind zu „Alles andere“ zusammengefasst.',
  'Undo the merge': 'Zusammenfassen rückgängig machen',
  'Your own numbers': 'Deine eigenen Zahlen',
  'They start at the best single number. Change any you know better; they should add up to 100%, and Normalize scales them if you want that.':
    'Sie beginnen bei der besten einzelnen Zahl. Ändere, was du besser weißt; zusammen sollten sie 100 % ergeben, und „Normalisieren“ rechnet sie um, wenn du das willst.',
  'Started from the first guess: {numbers}.': 'Beginn mit der ersten Schätzung: {numbers}.',
  'You started from your first guess: {numbers}.':
    'Du hast mit deiner ersten Schätzung begonnen: {numbers}.',
  'No question was answered.': 'Es wurde keine Frage beantwortet.',
  Answers: 'Antworten',
  'Your own numbers against the answers': 'Deine eigenen Zahlen und die Antworten',
  '{label}: the answers implied {implied}. They then set it to {adjusted}%.':
    '{label}: laut den Antworten {implied}. Danach selbst gewählt: {adjusted} %.',
  '{label}: your answers implied {implied}. You then set it to {adjusted}%.':
    '{label}: laut deinen Antworten {implied}. Du hast dann selbst gewählt: {adjusted} %.',
  'Rate the same ranges yourself': 'Dieselben Bereiche selbst bewerten',
  'Rate the same outcomes yourself': 'Dieselben Antworten selbst bewerten',
  'Their own numbers': 'Die eigenen Zahlen der anderen Person',
  'Your top {count} outcomes ({labels}) cover {percent}.':
    'Deine {count} wahrscheinlichsten Antworten ({labels}) decken {percent} ab.',
  two: 'zwei',
  three: 'drei',
  four: 'vier',
  five: 'fünf',
  'You gave {label} almost nothing: that is a 1-in-{odds} claim.':
    'Du hast „{label}“ fast nichts gegeben: Das heißt 1 zu {odds}.',
  'You picked {more} over {less} but sketched {less} higher.':
    'Du fandest „{more}“ wahrscheinlicher als „{less}“, hast „{less}“ in der Skizze aber höher eingestuft.',
  '1 point': '1 Punkt',
  '{amount} points': '{amount} Punkte',
  'The lowest chances you allowed add up to {points} more than 100%, so the ranges were widened to fit.':
    'Zusammen liegen deine niedrigsten Wahrscheinlichkeiten über 100 % ({points}), deshalb wurden die Bereiche erweitert.',
  'The highest chances you allowed fall {points} short of 100%, so the ranges were widened to fit.':
    'Zusammen liegen deine höchsten Wahrscheinlichkeiten unter 100 % ({points}), deshalb wurden die Bereiche erweitert.',
  'Your answer about “{group}” together ({band}) does not fit your answers about the outcomes on their own, so the ranges were widened.':
    'Deine Antwort zu „{group}“ zusammen ({band}) passt nicht zu deinen Antworten zu den einzelnen, deshalb wurden die Bereiche erweitert.',
  'Your comparisons of {more} and {less} contradict each other, so this one was left out.':
    'Deine Vergleiche von „{more}“ und „{less}“ widersprechen sich, deshalb zählt dieser nicht.',
  'You picked {more} over {less}, which does not fit your other answers, so it was left out.':
    'Du fandest „{more}“ wahrscheinlicher als „{less}“. Das passt nicht zu deinen anderen Antworten und zählt deshalb nicht.',

  // Each answer, step by step
  'the {percent} spinner': 'das Glücksrad mit {percent}',
  'the {percent} ball draw': 'die Ziehung mit {percent}',
  'the claim': 'die Aussage',
  'the claim being false': 'das Gegenteil der Aussage',
  '{what} or a spinner that wins {percent} of the time':
    '{what} oder ein Glücksrad, das in {percent} der Fälle gewinnt',
  '{what} or a ball draw that wins {percent} of the time':
    '{what} oder eine Ziehung, die in {percent} der Fälle gewinnt',
  '{what} or a spinner that wins {percent} of the time?':
    '{what} oder ein Glücksrad, das in {percent} der Fälle gewinnt?',
  '{what} or a ball draw that wins {percent} of the time?':
    '{what} oder eine Ziehung, die in {percent} der Fälle gewinnt?',
  'Preferred {what}': 'Lieber {what}',
  'Could not separate them': 'Keine Entscheidung',
  'The claim was judged more likely than {percent}.':
    'Die Aussage galt als wahrscheinlicher als {percent}.',
  'You think the claim is more likely than {percent}.':
    'Du hältst die Aussage für wahrscheinlicher als {percent}.',
  'The claim was judged false with more than {percent}, so true with less than {rest}.':
    'Die Aussage galt mit mehr als {percent} als falsch, also mit weniger als {rest} als wahr.',
  'You think the claim is false with more than {percent}, so true with less than {rest}.':
    'Du hältst die Aussage mit mehr als {percent} für falsch, also mit weniger als {rest} für wahr.',
  'The claim was judged less likely than {percent}.':
    'Die Aussage galt als weniger wahrscheinlich als {percent}.',
  'You think the claim is less likely than {percent}.':
    'Du hältst die Aussage für weniger wahrscheinlich als {percent}.',
  'The claim was judged false with less than {percent}, so true with more than {rest}.':
    'Die Aussage galt mit weniger als {percent} als falsch, also mit mehr als {rest} als wahr.',
  'You think the claim is false with less than {percent}, so true with more than {rest}.':
    'Du hältst die Aussage mit weniger als {percent} für falsch, also mit mehr als {rest} für wahr.',
  '{what} and a {percent} spinner could not be told apart.':
    '{what} und ein Glücksrad mit {percent}: keine Entscheidung.',
  '{what} and a {percent} ball draw could not be told apart.':
    '{what} und eine Ziehung mit {percent}: keine Entscheidung.',
  'You could not tell {what} and a {percent} spinner apart.':
    'Du konntest dich nicht entscheiden: {what} oder ein Glücksrad mit {percent}.',
  'You could not tell {what} and a {percent} ball draw apart.':
    'Du konntest dich nicht entscheiden: {what} oder eine Ziehung mit {percent}.',
  'Which is more likely: {a} or {b}?': 'Was ist wahrscheinlicher: {a} oder {b}?',
  'You think {a} is more likely than {b}.': 'Du hältst {a} für wahrscheinlicher als {b}.',
  'You put neither above the other, so no order between {a} and {b} was recorded.':
    'Du hast keines vorgezogen, deshalb gilt keine Reihenfolge zwischen {a} und {b}.',
  'the result being one of {names}': 'eines von diesen: {names}',
  'The range your answers on {what} alone give: {band}.':
    'Der Bereich nur aus deinen Antworten dazu ({what}): {band}.',
  'You think {what} is more likely than {percent}.':
    'Du hältst das für wahrscheinlicher als {percent}: {what}.',
  'You think {what} is less likely than {percent}.':
    'Du hältst das für weniger wahrscheinlich als {percent}: {what}.',

  // Sharing, and on to a wager
  'The result changed since you copied this link. Copy it again.':
    'Das Ergebnis hat sich geändert, seit du diesen Link kopiert hast. Kopiere ihn noch einmal.',
  'Invite link copied': 'Einladungslink kopiert',
  'Result link copied': 'Ergebnislink kopiert',
  'Could not copy automatically. Copy the link below.':
    'Das Kopieren ging nicht. Kopiere den Link unten.',
  'An invite lets a friend put their own number on the same claim, without seeing yours.':
    'Mit einer Einladung finden Freunde ihre eigene Zahl zur selben Aussage, ohne deine zu sehen.',
  'The result link also carries your answers. Both links contain the claim itself.':
    'Der Ergebnislink enthält auch deine Antworten. Beide Links enthalten die Aussage selbst.',
  'The link contains the claim and the outcomes, not your answers.':
    'Der Link enthält die Aussage und die möglichen Antworten, aber nicht deine Zahlen.',
  'Copy invite link': 'Einladungslink kopieren',
  'Copy result link': 'Ergebnislink kopieren',
  'Invite link': 'Einladungslink',
  'Result link': 'Ergebnislink',
  'Bet on this': 'Darauf wetten',
  'Save or bet on this': 'Speichern oder darauf wetten',
  'your own numbers from elicitation; the ranges your answers gave: {ranges}':
    'deine eigenen Zahlen aus „Wie sicher bist du?“; die Bereiche aus deinen Antworten: {ranges}',
  'your own numbers from elicitation': 'deine eigenen Zahlen aus „Wie sicher bist du?“',
  '{band} from elicitation': '{band} aus „Wie sicher bist du?“',
} as const

export default elicit
