/** The wager calculator with its FAQ, and the stakes */
const calculator = {
  Yes: 'Ja',
  No: 'Nein',
  '{trimmedClaim} – Wager Calculator': '{trimmedClaim} – Wettrechner',
  'URL copied to clipboard': 'Link kopiert',
  'Could not copy automatically. Copy the URL from the address bar.':
    'Das Kopieren ging nicht. Kopiere den Link aus der Adresszeile.',
  'What are you betting on?': 'Worum wettet ihr?',
  'Details {part}': 'Details {part}',
  '(Optional)': '(freiwillig)',
  'Add resolution criteria or context...':
    'Wann gilt die Wette als entschieden? Was ist noch wichtig?',
  Stakes: 'Einsatz',
  'Participants & Max Bets': 'Teilnehmende und höchste Einsätze',
  Outcomes: 'Antworten',
  Resolution: 'Ergebnis',
  'Reset Form?': 'Alles leeren?',
  'This will clear all your data and return the form to its default state. This action cannot be undone.':
    'Das löscht alles, was du eingegeben hast, und beginnt von vorn. Es lässt sich nicht rückgängig machen.',
  Reset: 'Leeren',
  'Open FAQ ({position})': 'Häufige Fragen öffnen ({position})',
  FAQ: 'Fragen',
  'Reset form ({position})': 'Leeren ({position})',
  'Share wager ({position})': 'Wette teilen ({position})',
  Share: 'Teilen',
  top: 'oben',
  bottom: 'unten',
  Confirm: 'Bestätigen',
  Cancel: 'Abbrechen',
  Delete: 'Löschen',
  'Frequently Asked Questions': 'Häufige Fragen',
  'Close help dialog': 'Hilfe schließen',
  'Copy link to this question': 'Link zu dieser Frage kopieren',
  'Copied!': 'Kopiert!',
  'Link copied to clipboard': 'Link kopiert',
  'Click to edit': 'Zum Bearbeiten antippen',

  'this outcome': 'diese Antwort',
  outcome: 'Antwort',
  'Outcome label': 'Antwort',
  'Outcome {index}': 'Antwort {index}',
  'Remove {label}': '{label} entfernen',
  'Add Outcome': 'Antwort hinzufügen',
  'Delete Outcome?': 'Antwort löschen?',
  'Are you sure you want to delete "{label}"? This will remove all predictions for this outcome.':
    'Möchtest du „{label}“ löschen? Damit verschwinden alle Vorhersagen dafür.',
  'this participant': 'diese Person',
  participant: 'Person',
  'Participant name': 'Name',
  'Max bet for {name}': 'Höchster Einsatz von {name}',
  "Use {name}'s max bet for everyone": 'Den Einsatz von {name} für alle nehmen',
  'Use this max bet for everyone': 'Diesen Einsatz für alle nehmen',
  'Remove {name}': '{name} entfernen',
  'Enter the most each person is willing to lose. The lowest max bet is the amount everyone plays for.':
    'Gib für jede Person ein, wie viel sie höchstens verlieren möchte. Der niedrigste Betrag gilt für alle.',
  'Add Participant': 'Person hinzufügen',
  'Delete Participant?': 'Person löschen?',
  'Are you sure you want to delete {name}? This will remove all their predictions.':
    'Möchtest du {name} löschen? Damit verschwinden auch die Vorhersagen dieser Person.',
  '{whose} probability for {label}': '{whose} Wahrscheinlichkeit für {label}',
  'Total:': 'Summe:',
  'Probabilities must sum to 100%': 'Die Wahrscheinlichkeiten müssen zusammen 100 % ergeben',
  Normalize: 'Auf 100 % bringen',

  'This participant': 'Diese Person',
  'Unnamed participant': 'Person ohne Namen',
  Participant: 'Person',
  Outcome: 'Antwort',
  'Brier scoring rewards honesty: the expected payout is highest when you report exactly what you believe. This experiment takes the probabilities entered above as the participant\'s true beliefs and lets you try a "strategic" deviation here, without changing the wager: slide the reported probability away from the belief and watch the expected payout drop. The other outcomes are scaled so the total stays at 100%.':
    'Die Brier-Bewertung belohnt Ehrlichkeit: Der erwartete Gewinn ist am höchsten, wenn du genau das angibst, was du glaubst. Dieser Versuch nimmt die Wahrscheinlichkeiten oben als die wahre Überzeugung und lässt dich hier „strategisch“ davon abweichen, ohne die Wette zu ändern: Schiebe die angegebene Wahrscheinlichkeit von der Überzeugung weg und sieh zu, wie der erwartete Gewinn sinkt. Die anderen Antworten passen sich an, damit die Summe 100 % bleibt.',
  'Reported probability for {part}: {part2} {part3}':
    'Angegebene Wahrscheinlichkeit für {part}: {part2} {part3}',
  '(true belief: {belief}%)': '(wahre Überzeugung: {belief} %)',
  'Expected payout for {name}: {part}. That is the best possible, because it is the honest belief.':
    'Erwarteter Gewinn für {name}: {part}. Besser geht es nicht, denn das ist die ehrliche Überzeugung.',
  'Expected payout for {name}: {part} instead of {part2} when honest, so {signed}.':
    'Erwarteter Gewinn für {name}: {part} statt {part2} bei Ehrlichkeit, also {signed}.',
  'a hair less (under 0.01)': 'eine Spur weniger (unter 0,01)',
  '{part} less': '{part} weniger',

  'Preview payouts for each outcome': 'Auszahlung bei jeder Antwort ansehen',
  "To preview payouts, every participant's probabilities need to add up to 100% ({name}).":
    'Für die Vorschau müssen die Wahrscheinlichkeiten bei allen zusammen 100 % ergeben ({name}).',
  'To preview payouts, give every participant a max bet above 0. The amount in play is the lowest max bet.':
    'Für die Vorschau braucht jede Person einen Einsatz über 0. Es gilt der niedrigste.',
  'Add at least two participants and one outcome to preview payouts.':
    'Für die Vorschau braucht es mindestens zwei Personen und eine Antwort.',
  'Net payout for each participant, depending on how the wager resolves:':
    'Was jede Person gewinnt oder verliert, je nach Ergebnis:',
  "By their own probabilities: each outcome's payout times how likely they think it is, added up":
    'Nach den eigenen Wahrscheinlichkeiten: die Auszahlung jeder Antwort mal ihre Wahrscheinlichkeit, zusammengezählt',
  Expected: 'Erwartet',
  "{label} is what each participant should expect on average, going by their own probabilities: each outcome's payout multiplied by how likely they think it is, added up. Everyone who reports their honest belief expects to come out ahead. Who actually does depends on what happens.{link}":
    '{label} ist, womit jede Person im Durchschnitt rechnen kann, nach den eigenen Wahrscheinlichkeiten: die Auszahlung jeder Antwort mal ihre Wahrscheinlichkeit, zusammengezählt. Wer ehrlich angibt, was er glaubt, rechnet mit einem Gewinn. Wer wirklich gewinnt, hängt davon ab, was passiert.{link}',
  'More about expected value': 'Mehr über den Erwartungswert',
  'Hide calculation': 'Rechnung ausblenden',
  'Show calculation': 'Rechnung zeigen',
  'Why report honestly?': 'Warum ehrlich sein?',
  'Expected payout = Σ probability × payout, over every outcome. Amounts in {symbol}.':
    'Erwarteter Gewinn = Σ Wahrscheinlichkeit × Auszahlung, über alle Antworten. Beträge in {symbol}.',

  Unknown: 'Unbekannt',
  Unresolved: 'Noch offen',
  'Error:': 'Fehler:',
  'Warning:': 'Achtung:',
  '{label} Probabilities do not add up to 100% for:':
    '{label} Die Wahrscheinlichkeiten ergeben nicht 100 % bei:',
  'Please ensure all predictions sum to exactly 100% before resolving.':
    'Bringe zuerst alle Vorhersagen auf genau 100 %.',
  '{label} The max bet is 0 for {names}. Payouts may not be meaningful.':
    '{label} Der höchste Einsatz ist 0 bei {names}. Die Auszahlung sagt dann nichts aus.',
  '(occurred)': '(eingetreten)',
  Sum: 'Summe',
  "Others' average:": 'Durchschnitt der anderen:',
  'Payout:': 'Auszahlung:',
  '(nudged so that all payouts sum to zero)': '(angepasst, damit alles zusammen null ergibt)',
  "Brier score = Σ (probability − actual)², where actual is 1 for the outcome that occurred and 0 for every other outcome. Payout = amount in play × (others' average − own score) / 2. Amount in play: {amount}. Intermediate values are shown with up to four decimals.":
    'Brier-Wert = Σ (Wahrscheinlichkeit − Ergebnis)², mit Ergebnis 1 für die Antwort, die stimmt, und 0 für alle anderen. Auszahlung = Einsatz × (Durchschnitt der anderen − eigener Wert) / 2. Einsatz: {amount}. Zwischenwerte haben bis zu vier Stellen nach dem Komma.',
  'Payout Summary': 'Auszahlung',
  'All participants have identical predictions. Therefore, all payouts are zero.':
    'Alle haben dasselbe vorhergesagt. Deshalb bekommt niemand etwas.',
  'Amount in play:': 'Es geht um:',
  '(the lowest max bet)': '(der niedrigste Einsatz)',
  'Net Payouts': 'Gewinne und Verluste',
  'Lower is better: 0 is a perfect prediction, 2 the worst possible':
    'Weniger ist besser: 0 ist eine perfekte Vorhersage, 2 die schlechteste',
  'Brier score': 'Brier-Wert',
  Payout: 'Auszahlung',
  'Simplified Settlements': 'Wer wem etwas gibt',
  '{part} owes {part2} {part3}': '{part} schuldet {part2} {part3}',
  'See the FAQ to understand {link}.': 'Die häufigen Fragen erklären, {link}.',
  'how these numbers are calculated': 'wie diese Zahlen entstehen',
  'Error calculating payouts. Please check your inputs.':
    'Die Auszahlung ließ sich nicht berechnen. Prüfe deine Eingaben.',

  'Stakes:': 'Einsatz:',
  'Select stakes...': 'Einsatz wählen…',
  'Select Stakes': 'Einsatz wählen',
  'Search...': 'Suchen…',
  'No options found.': 'Nichts gefunden.',
  'Non-monetary': 'Ohne Geld',
  Currencies: 'Währungen',
  '{amount} (from {exact})': '{amount} (von {exact})',

  // Names of the stakes
  Cookies: 'Kekse',
  cookie: 'Keks',
  cookies: 'Kekse',
  Hugs: 'Umarmungen',
  hug: 'Umarmung',
  hugs: 'Umarmungen',
  'I was wrong': 'Ich lag falsch',
  "'I was wrong' admission": 'Mal „Ich lag falsch“',
  "'I was wrong' admissions": 'Mal „Ich lag falsch“',
  Other: 'Anderes',
  unit: 'Einheit',
  units: 'Einheiten',
  'Loser admits they were wrong': 'Wer verliert, gibt zu, falsch zu liegen',
  'Specify in details field': 'Steht in den Details',
  'UAE Dirham': 'VAE-Dirham',
  'Australian Dollar': 'Australischer Dollar',
  'Brazilian Real': 'Brasilianischer Real',
  'Canadian Dollar': 'Kanadischer Dollar',
  'Swiss Franc': 'Schweizer Franken',
  'Chilean Peso': 'Chilenischer Peso',
  'Chinese Yuan': 'Chinesischer Yuan',
  'Czech Koruna': 'Tschechische Krone',
  'Danish Krone': 'Dänische Krone',
  Euro: 'Euro',
  'British Pound': 'Britisches Pfund',
  'Hong Kong Dollar': 'Hongkong-Dollar',
  'Hungarian Forint': 'Ungarischer Forint',
  'Indonesian Rupiah': 'Indonesische Rupiah',
  'Israeli Shekel': 'Israelischer Schekel',
  'Indian Rupee': 'Indische Rupie',
  'Japanese Yen': 'Japanischer Yen',
  'South Korean Won': 'Südkoreanischer Won',
  'Mexican Peso': 'Mexikanischer Peso',
  'Norwegian Krone': 'Norwegische Krone',
  'New Zealand Dollar': 'Neuseeland-Dollar',
  'Polish Zloty': 'Polnischer Zloty',
  'Saudi Riyal': 'Saudi-Riyal',
  'Swedish Krona': 'Schwedische Krone',
  'Singapore Dollar': 'Singapur-Dollar',
  'Thai Baht': 'Thailändischer Baht',
  'Turkish Lira': 'Türkische Lira',
  'Taiwan Dollar': 'Taiwan-Dollar',
  'US Dollar': 'US-Dollar',
  'South African Rand': 'Südafrikanischer Rand',

  // The FAQ
  here: 'hier',
  'Why use this app instead of simple 1:1 odds?':
    'Warum diese App und nicht einfach eins zu eins wetten?',
  'Simple 1:1 odds betting (e.g., "loser pays winner $10") only works well for binary outcomes with two participants who strongly disagree. This app handles nuanced situations: multiple participants and outcomes, close predictions (like 60% vs 80% chance of rain), and ensures fair payouts through a proper scoring rule. This means honestly reporting your true belief maximizes your expected payout—no need to exaggerate or hedge your predictions.':
    'Eins zu eins zu wetten („Wer verliert, zahlt 10 €“) passt nur, wenn es zwei Antworten gibt und zwei Leute sich stark widersprechen. Diese App kann mehr: mehrere Personen und Antworten und Vorhersagen, die nah beieinander liegen (etwa 60 % gegen 80 % Regen). Eine faire Bewertungsregel sorgt dafür, dass dein erwarteter Gewinn am höchsten ist, wenn du ehrlich angibst, was du glaubst. Übertreiben oder Absichern bringt nichts.',
  'Why should I bet on my beliefs?': 'Warum soll ich auf meine Überzeugungen wetten?',
  "Talk is cheap. People often make confident claims not as a true expression of what they believe, but to impress others with their certainty. When being wrong costs nothing, there's little incentive to think carefully before speaking.":
    'Reden kostet nichts. Oft behaupten Leute etwas mit großer Sicherheit, nicht weil sie es wirklich glauben, sondern um andere zu beeindrucken. Wenn ein Irrtum nichts kostet, gibt es wenig Grund, vorher gut nachzudenken.',
  'Putting something at stake—even something small like cookies or bragging rights—encourages more honest and calibrated predictions. It helps us as individuals (and as a society) evolve toward thinking and saying more true things. As the saying goes: "Betting is a tax on bullshit."':
    'Wer etwas einsetzt, und sei es nur ein Keks oder die Ehre, sagt ehrlicher und genauer vorher. Es hilft uns, als Einzelne und als Gesellschaft, mehr Wahres zu denken und zu sagen. Ein Sprichwort sagt: „Wetten sind eine Steuer auf Blödsinn.“',
  'Are you promoting gambling? No.': 'Werbt ihr für Glücksspiel? Nein.',
  "Gambling addiction is something that can destroy lives and is therefore nothing we want to encourage! If you may have a compulsive gambling habit please do not use this app. The purpose of Wager Calculator is accountability: helping people reflect on the confidence behind their claims and predictions. When there's even a small stake involved, people tend to moderate outlandish predictions and think more carefully about what they actually believe.":
    'Spielsucht kann Leben zerstören, und wir möchten sie nicht fördern! Wenn du vielleicht spielsüchtig bist, benutze diese App bitte nicht. Der Wettrechner soll helfen, zu den eigenen Behauptungen zu stehen und zu überlegen, wie sicher man wirklich ist. Schon ein kleiner Einsatz führt dazu, dass Leute wilde Vorhersagen abschwächen und genauer nachdenken.',
  'That being said, you don\'t have to bet money. This app supports stakes like "cookies," "hugs," or "I was wrong" (meaning the loser must tell the winner "I was wrong!" several times). You can even specify something custom using "other" and explain it in the wager details.':
    'Du musst auch gar nicht um Geld wetten. Es gibt Einsätze wie Kekse, Umarmungen oder „Ich lag falsch“ (wer verliert, sagt das der anderen Person mehrmals). Mit „Anderes“ kannst du auch etwas Eigenes nehmen und es in den Details erklären.',
  'Do I have to bet money? No.': 'Muss ich um Geld wetten? Nein.',
  'No, you don\'t have to bet money. This app supports stakes like "cookies," "hugs," or "I was wrong" (meaning the loser must tell the winner "I was wrong!" several times). You can even specify something custom using "other" and explain it in the wager details.':
    'Nein, du musst nicht um Geld wetten. Es gibt Einsätze wie Kekse, Umarmungen oder „Ich lag falsch“ (wer verliert, sagt das der anderen Person mehrmals). Mit „Anderes“ kannst du auch etwas Eigenes nehmen und es in den Details erklären.',
  'Why use Brier scoring?': 'Warum die Brier-Bewertung?',
  'Brier scoring is a "proper scoring rule," meaning participants maximize their expected payout by reporting their true beliefs. They will always perform worse if they make a prediction that does not match their real belief. This makes wagers fair and incentivizes honesty. Note that we use the original definition by Brier (with results between 0 and 2) because it\'s suitable for multi-categorical oucomes whereas the most well known definition (with results between 0 and 1) is only applicable to binary outcomes. You can read more about scoring rules {link}.':
    'Die Brier-Bewertung belohnt Ehrlichkeit: Der erwartete Gewinn ist am höchsten, wenn man angibt, was man wirklich glaubt. Wer etwas anderes angibt, steht nach der eigenen Einschätzung immer schlechter da. Das macht Wetten fair. Wir nehmen die ursprüngliche Definition von Brier (Werte von 0 bis 2), denn sie passt auch für mehr als zwei Antworten. Die bekanntere (Werte von 0 bis 1) gilt nur für zwei. Mehr über solche Regeln steht {link}.',
  'What if we all predict the same thing?': 'Was ist, wenn wir alle dasselbe vorhersagen?',
  'If all participants have identical predictions, everyone gets the same Brier score. Since payouts are based on differences in scores, all payouts will be zero.':
    'Wenn alle dasselbe vorhersagen, haben alle denselben Brier-Wert. Die Auszahlung hängt vom Unterschied der Werte ab, also bekommt niemand etwas.',
  'What happens if different participants choose different maximum bets?':
    'Was passiert, wenn die höchsten Einsätze verschieden sind?',
  "The amount used will be the minimum of all participants' maximum bets. If Alice bets up to $10, Bob up to $15, and Carol up to $20, the maximum amount any player could lose is $10. There are no automatic side bets between different players.":
    'Es gilt der niedrigste. Wenn Alice höchstens 10 € setzt, Bob 15 € und Carol 20 €, kann niemand mehr als 10 € verlieren. Es gibt keine zusätzlichen Wetten zwischen einzelnen Personen.',
  'Why do my probabilities need to sum to 100%?':
    'Warum müssen meine Wahrscheinlichkeiten zusammen 100 % ergeben?',
  'Probabilities represent your belief about which outcome will occur. Since exactly one outcome must occur, your probabilities must sum to 100%. The outcomes must be exhaustive (i.e. cover all possibilities) and mutually exclusive (i.e. only one of them resolves as true). If in doubt you can always add one outcome "Other" for results you did not anticipate.':
    'Sie sagen, was deiner Meinung nach eintritt. Genau eine Antwort trifft ein, also ergeben sie zusammen 100 %. Die Antworten müssen alles abdecken, und es darf immer nur eine stimmen. Im Zweifel kannst du eine Antwort „Anderes“ hinzufügen, für alles, woran du nicht gedacht hast.',
  'How are settlements simplified?': 'Wie werden die Zahlungen vereinfacht?',
  "After calculating payouts, the app minimizes the number of transactions needed to achieve everyone's net payout. For example, if Alice owes Bob $5 and Bob owes Carol $5, the app simplifies it to Alice pays Carol $5 directly.":
    'Die App sucht nach möglichst wenigen Zahlungen, mit denen alle bekommen, was ihnen zusteht. Wenn Alice Bob 5 € schuldet und Bob Carol 5 €, zahlt Alice die 5 € direkt an Carol.',
  'Can I bet on more than two outcomes?': 'Kann ich auf mehr als zwei Antworten wetten?',
  'Yes! Brier scoring works for any number of mutually exclusive outcomes. Add up to 8 outcomes using the "Add Outcome" button.':
    'Ja! Die Brier-Bewertung geht mit beliebig vielen Antworten, die sich ausschließen. Mit „Antwort hinzufügen“ sind es hier bis zu 8.',
  '“Make ranges…” below the outcomes writes them for you, from the boundaries, and also for years, months and days. For the score, their order does not matter: a near miss counts like a far one.':
    '„Bereiche machen …“ unter den Ergebnissen schreibt sie für dich, aus den Grenzen, auch für Jahre, Monate und Tage. Für die Punkte zählt ihre Reihenfolge nicht: Knapp daneben zählt so viel wie weit daneben.',
  'Make ranges…': 'Bereiche machen …',
  'Make ranges': 'Bereiche machen',
  'What are the ranges about?': 'Worum geht es bei den Bereichen?',
  Numbers: 'Zahlen',
  Years: 'Jahre',
  Months: 'Monate',
  Days: 'Tage',
  Boundaries: 'Grenzen',
  'Boundary {n}': 'Grenze {n}',
  'With each of these days, a new range starts.':
    'Mit jedem dieser Tage beginnt ein neuer Bereich.',
  'With a space between them, such as {example}':
    'Mit einem Leerzeichen dazwischen, zum Beispiel {example}',
  'Unit of the number': 'Einheit der Zahl',
  'Such as °C or km': 'Zum Beispiel °C oder km',
  'Perhaps it never happens': 'Vielleicht passiert es nie',
  'For the score, the order of the ranges does not matter: a near miss counts like a far one.':
    'Für die Punkte zählt die Reihenfolge der Bereiche nicht: Knapp daneben zählt so viel wie weit daneben.',
  'This replaces the present outcomes and their numbers.':
    'Das ersetzt die jetzigen Ergebnisse und ihre Zahlen.',
  'Use these outcomes': 'Diese Ergebnisse nehmen',
  'Enter at least one boundary.': 'Gib mindestens eine Grenze ein.',
  '“{text}” is a whole range. Type only the boundaries, with a space between them.':
    '„{text}“ ist ein ganzer Bereich. Gib nur die Grenzen ein, mit einem Leerzeichen dazwischen.',
  '“{text}” is not a number.': '„{text}“ ist keine Zahl.',
  '“{text}” is not a year.': '„{text}“ ist kein Jahr.',
  '“{text}” is not a month.': '„{text}“ ist kein Monat.',
  'This day does not exist.': 'Diesen Tag gibt es nicht.',
  'These are {n} outcomes, and there can be at most {most}.':
    'Das sind {n} Ergebnisse, und es können höchstens {most} sein.',
  'before {x}': 'vor {x}',
  '{from} to {to}': '{from} bis {to}',
  '{x} or later': '{x} oder später',
  never: 'nie',
  'Can I wager on continuous values like temperature or a number?':
    'Kann ich auf Werte wie eine Temperatur oder eine Anzahl wetten?',
  'Yes, by dividing the range into buckets.': 'Ja, indem du den Bereich in Stücke teilst.',
  '{label} You and a friend disagree on how long a meeting will run. Create these outcomes: "Under 30 minutes," "30-45 minutes," "45-60 minutes," and "Over 60 minutes." Each person assigns probabilities (e.g., you might predict 10% / 40% / 35% / 15%). When the meeting ends at 52 minutes, the "45-60 minutes" outcome wins and payouts are calculated normally.':
    '{label} Ihr seid euch nicht einig, wie lange eine Besprechung dauert. Nehmt diese Antworten: „unter 30 Minuten“, „30–45 Minuten“, „45–60 Minuten“ und „über 60 Minuten“. Alle verteilen ihre Wahrscheinlichkeiten (du sagst vielleicht 10 % / 40 % / 35 % / 15 %). Wenn die Besprechung 52 Minuten dauert, stimmt „45–60 Minuten“, und die Auszahlung wird wie immer berechnet.',
  'Example:': 'Beispiel:',
  'This approach works for any continuous value—just pick bucket boundaries that capture meaningful distinctions for your wager.':
    'Das geht mit jedem Wert. Wähle die Grenzen so, dass sie für eure Wette einen sinnvollen Unterschied machen.',
  "We're considering adding direct support for probability distributions as input. If you'd like this feature, please vote or comment {link}.":
    'Wir überlegen, ob man auch direkt eine Verteilung eingeben kann. Wenn du das möchtest, stimme {link} ab oder schreib einen Kommentar.',
  '(Technical) Should I always report my true belief?':
    '(Für Neugierige) Soll ich immer angeben, was ich wirklich glaube?',
  'This is a technical corner case unlikely to affect most users. The short answer: yes, report your true belief—especially if participants decide on their predictions and stakes independently.':
    'Das ist ein Sonderfall, der die meisten nicht betrifft. Die kurze Antwort: Ja, gib an, was du glaubst, vor allem, wenn alle ihre Vorhersagen und Einsätze unabhängig festlegen.',
  'Brier scoring maximizes your {word} (EV) when you report honestly. However, EV maximization assumes you value each dollar equally—whether it\'s your first or your thousandth. In reality, losing $1,000 often hurts more than winning $1,000 feels good. Economists call this "diminishing marginal utility of money."':
    'Mit Ehrlichkeit ist dein {word} am höchsten. Dabei ist angenommen, dass dir jeder Euro gleich viel wert ist, der erste wie der tausendste. In Wirklichkeit schmerzt es oft mehr, 1000 € zu verlieren, als es freut, sie zu gewinnen. In der Ökonomie heißt das „abnehmender Grenznutzen des Geldes“.',
  'expected value': 'Erwartungswert',
  'If all these conditions apply, you might rationally deviate from your true belief:':
    'Wenn das alles zutrifft, kann es vernünftig sein, von der eigenen Überzeugung abzuweichen:',
  "You see your opponent's probabilities and max stake before submitting yours":
    'Du siehst die Wahrscheinlichkeiten und den höchsten Einsatz der anderen Person, bevor du deine angibst',
  "Your opponent won't adjust after seeing your submission":
    'Die andere Person ändert ihre Angaben nicht mehr, wenn sie deine sieht',
  'Their max stake exceeds your financial comfort zone':
    'Ihr höchster Einsatz ist mehr, als dir lieb ist',
  'Avoiding large losses matters more to you than maximizing EV':
    'Große Verluste zu vermeiden ist dir wichtiger als der höchste Erwartungswert',
  "In such cases, you could increase your stated max stake while slightly shifting your probability toward your opponent's—this caps your maximum loss while potentially increasing EV compared to a lower stake at your true belief. For more technical details, see {link}.":
    'Dann könntest du einen höheren Einsatz angeben und deine Wahrscheinlichkeit ein wenig in Richtung der anderen verschieben. Das begrenzt deinen Verlust und kann den Erwartungswert gegenüber einem kleineren Einsatz mit deiner echten Überzeugung erhöhen. Mehr dazu steht in {link}.',
  'this post': 'diesem Artikel (englisch)',
  'How to avoid this issue:': 'So vermeidet ihr das:',
  '{label} We recommend this anyway to avoid gambling issues. When stakes are small (or things like cookies/bragging rights), the marginal utility concern disappears.':
    '{label} Das empfehlen wir ohnehin, damit es kein Glücksspiel wird. Bei kleinen Einsätzen, Keksen oder der Ehre gibt es das Problem nicht.',
  'Keep stakes small or non-monetary.': 'Setzt wenig ein, oder kein Geld.',
  '{label} Make all participants commit to predictions and stakes independently before revealing them. This removes the information asymmetry that enables the exploit.{__ACCOUNTS__}':
    '{label} Alle legen ihre Vorhersagen und Einsätze fest, bevor jemand sie zeigt. Dann weiß niemand mehr als die anderen.{__ACCOUNTS__}',
  'Commit to predictions independently.': 'Legt euch unabhängig voneinander fest.',
  'If you invite the others to a wager with your account, nobody sees the numbers of the others before it starts.':
    'Wenn du die anderen mit deinem Konto zu einer Wette einlädst, sieht niemand die Zahlen der anderen, bevor sie beginnt.',
  'Why are payouts different for different resolutions? Is that fair?':
    'Warum hängt die Höhe der Auszahlung vom Ergebnis ab? Ist das fair?',
  "This is exactly how Brier scoring works—and it's what makes it fair. Your payout depends on how accurate your prediction was relative to other participants, not on which outcome occurs.":
    'Genau so funktioniert die Brier-Bewertung, und genau das macht sie fair. Deine Auszahlung hängt davon ab, wie gut deine Vorhersage im Vergleich zu den anderen war, nicht davon, welche Antwort stimmt.',
  "If you assigned a high probability to an outcome that actually happened, your Brier score will be low (good). If you assigned low probability to what happened, your score will be high (bad). The difference between your score and everyone else's average determines your payout.":
    'Wenn du dem, was passiert ist, eine hohe Wahrscheinlichkeit gegeben hast, ist dein Brier-Wert niedrig (gut). War sie niedrig, ist der Wert hoch (schlecht). Der Unterschied zwischen deinem Wert und dem Durchschnitt der anderen bestimmt die Auszahlung.',
  'This means different resolutions produce different payouts because they reward different predictions. If Alice predicted 80% for outcome A and Bob predicted 40%, one of them will be proven more accurate when we see which outcome occurs—and the payouts reflect that.':
    'Jedes Ergebnis belohnt andere Vorhersagen, deshalb sind die Beträge verschieden. Wenn Alice 80 % für A sagt und Bob 40 %, zeigt das Ergebnis, wer besser lag, und die Auszahlung folgt daraus.',
  'Note that every participant has a positive expected value by their own beliefs. Multiply the probability a participant assigns to each outcome by what they win or lose on that resolution, add it all up, and the result is never negative. With two participants it is even the same amount for both. That\'s why it\'s fair. Use "Preview payouts for each outcome" under Resolution to see this for your own wager.':
    'Alle haben nach der eigenen Überzeugung einen positiven Erwartungswert. Nimm für jede Antwort die Wahrscheinlichkeit einer Person mal das, was sie dann gewinnt oder verliert, und zähle alles zusammen: Das Ergebnis ist nie negativ. Bei zwei Personen ist es sogar für beide gleich. Deshalb ist es fair. „Auszahlung bei jeder Antwort ansehen“ unter „Ergebnis“ zeigt es für deine Wette.',
  'What is expected value (EV)?': 'Was ist der Erwartungswert?',
  'Expected value is what you would win or lose on average if the wager were repeated many times. Take each possible resolution, multiply your payout for it by how likely you think it is, and add everything up.':
    'Er sagt, was du im Durchschnitt gewinnen oder verlieren würdest, wenn es die Wette viele Male gäbe. Nimm bei jedem möglichen Ergebnis deine Auszahlung mal die Wahrscheinlichkeit, die du ihm gibst, und zähle alles zusammen.',
  '{label} Alice says 70% Yes and Bob says 40% Yes, with $10 in play. If Yes happens Alice wins $2.70, if No happens she loses $3.30. Her expected value is 0.7 × 2.70 + 0.3 × (−3.30) = +$0.90. Bob, by his own probabilities, also expects +$0.90: 0.4 × (−2.70) + 0.6 × 3.30.':
    '{label} Alice sagt 70 % Ja, Bob sagt 40 % Ja, und es geht um 10 €. Bei Ja gewinnt Alice 2,70 €, bei Nein verliert sie 3,30 €. Ihr Erwartungswert ist 0,7 × 2,70 + 0,3 × (−3,30) = +0,90 €. Auch Bob erwartet nach seinen eigenen Wahrscheinlichkeiten +0,90 €: 0,4 × (−2,70) + 0,6 × 3,30.',
  "Both can expect to come out ahead at the same time because expected value is computed from each person's {word} beliefs. Only one of them is actually closer to the truth, and that person will tend to win.":
    'Beide können gleichzeitig mit einem Gewinn rechnen, denn der Erwartungswert folgt aus den {word} Überzeugungen jeder Person. Nur eine von beiden liegt wirklich näher an der Wahrheit, und sie wird eher gewinnen.',
  own: 'eigenen',
  'Brier scoring is designed so that your expected value is highest when you report exactly what you believe. Any other report lowers it by (amount in play / 2) × the squared distance between your report and your belief. Use "Preview payouts for each outcome" under Resolution to see the expected values for your wager and to try shading a prediction.':
    'Dein Erwartungswert ist am höchsten, wenn du genau angibst, was du glaubst. Jede andere Angabe senkt ihn um (Einsatz / 2) × das Quadrat des Abstands zu deiner Überzeugung. „Auszahlung bei jeder Antwort ansehen“ unter „Ergebnis“ zeigt die Erwartungswerte deiner Wette, und du kannst dort eine geschönte Vorhersage ausprobieren.',
  'How can everyone expect to win at the same time?':
    'Wie können alle gleichzeitig mit einem Gewinn rechnen?',
  'They can all be right—about their expected value! Expected value is calculated based on {word}, not on some objective "true" probability.':
    'Mit ihrem Erwartungswert können alle recht haben! Er folgt aus {word}, nicht aus einer objektiv „wahren“ Wahrscheinlichkeit.',
  'your own beliefs': 'deinen eigenen Überzeugungen',
  "If you believe there's a 60% chance of rain and I believe there's an 80% chance, we're both acting rationally based on our different information or interpretations. If you think your 60% prediction is incorrect then fix it, either increase or decrease it! Everyone who reports their honest belief has a positive EV (expected value); with two participants it is even the same amount for both. This doesn't mean everyone is equally correct—it means everyone is equally incentivized to be honest.":
    'Wenn du mit 60 % Regen rechnest und ich mit 80 %, handeln wir beide vernünftig, nach dem, was wir jeweils wissen. Wenn du deine 60 % für falsch hältst, ändere sie, nach oben oder unten! Wer ehrlich angibt, was er glaubt, hat einen positiven Erwartungswert; bei zwei Personen ist er sogar gleich hoch. Das heißt nicht, dass alle gleich richtig liegen, sondern dass sich Ehrlichkeit für alle gleich lohnt.',
  "After the outcome is revealed, we'll see whose prediction was actually better. The person who was more accurate gets paid, but beforehand, everyone expects to come out ahead by their own lights.":
    'Erst das Ergebnis zeigt, wessen Vorhersage besser war. Diese Person bekommt etwas. Vorher aber rechnen alle, aus ihrer Sicht, mit einem Gewinn.',
  'How can you assign a probability to a single event?':
    'Wie kann ein einmaliges Ereignis eine Wahrscheinlichkeit haben?',
  'Probability here represents your confidence or degree of belief, not a frequency. When you say "40% chance Tom wins the election," you\'re expressing your uncertainty given the information you have.':
    'Die Wahrscheinlichkeit sagt hier, wie sicher du dir bist, nicht, wie oft etwas passiert. „Tom gewinnt die Wahl zu 40 %“ beschreibt, wie unsicher du mit deinem Wissen bist.',
  "Think of it this way: if you take all your wagers where you assign 40% probability then you expect to win 40% of those wagers. Or more practically: saying 40% means you'd consider it roughly fair if someone offered you 3:2 odds ($2 bet pays $5 total if Tom wins the election).":
    'Stell dir alle deine Vorhersagen mit 40 % vor: Du erwartest, dass 40 % davon eintreffen. Oder praktischer: 40 % heißt, dass du es ungefähr fair fändest, 2 € zu setzen und insgesamt 5 € zu bekommen, wenn Tom gewinnt.',
  'Probabilities aren\'t just for repeatable events like coin flips. They\'re a useful way to quantify uncertainty about anything—elections, one-time negotiations, whether your friend will arrive on time. Being precise about your uncertainty (40% rather than "maybe") helps you think more clearly and makes your predictions falsifiable.':
    'Wahrscheinlichkeiten sind nicht nur für Münzwürfe da. Mit ihnen kannst du jede Unsicherheit beziffern: Wahlen, eine Verhandlung oder ob jemand pünktlich kommt. „40 %“ statt „vielleicht“ hilft dir, klarer zu denken, und macht deine Vorhersage überprüfbar.',
  "This interpretation of probability is called {part} probability. It can be applied to anything, even situations where for many people {part2} probability seems more intuitive, like the probability of gettings heads on the flip of a fair coin. The probability is 50% both because it's the proportion of heads that will turn up in the long run and because it's the strength of your belief that the next flip will turn up heads.":
    'Diese Sicht heißt {part} Wahrscheinlichkeit. Sie passt auf alles, auch dort, wo vielen die {part2} näher liegt, etwa beim Wurf einer Münze. Kopf hat 50 %, weil auf lange Sicht die Hälfte der Würfe Kopf zeigt, und auch, weil du dir beim nächsten Wurf genau so sicher bist.',
  Bayesian: 'bayessche',
  Frequentist: 'frequentistische',
  'Is my data stored on the server?': 'Werden meine Daten auf dem Server gespeichert?',
  'Is my data stored on the server? No.': 'Werden meine Daten auf dem Server gespeichert? Nein.',
  'Only what you save in an account, see {link}. Everything else stays in your browser. When you share a wager, all the data is encoded in the URL itself.':
    'Nur, was du in einem Konto speicherst, siehe {link}. Alles andere bleibt in deinem Browser. Wenn du eine Wette teilst, steckt alles im Link selbst.',
  'No data is stored on any server. All calculations happen in your browser. When you share a wager, all the data is encoded in the URL itself.':
    'Auf keinem Server wird etwas gespeichert. Alles wird in deinem Browser berechnet. Wenn du eine Wette teilst, steckt alles im Link selbst.',
  'How does sharing work?': 'Wie funktioniert das Teilen?',
  "All data is compressed and stored in the URL anchor (the part after #), which never leaves your browser or gets sent to any server. When you share the URL (e.g. via a messenger app), others see exactly what you see. If they make changes, they'll have a new URL to share back with you—nothing is synced automatically{__ACCOUNTS__}":
    'Alles steckt im hinteren Teil des Links (nach dem #), den dein Browser an keinen Server schickt. Wer den Link von dir bekommt, sieht genau, was du siehst. Wer etwas ändert, hat einen neuen Link, den er dir schicken kann. Nichts wird automatisch abgeglichen{__ACCOUNTS__}',
  '. With an account, you can invite the others to a wager instead: then all of you see the same.':
    '. Mit einem Konto kannst du die anderen stattdessen zu einer Wette einladen: Dann seht ihr alle dasselbe.',
  "since there's no server storage.": 'weil nichts auf einem Server liegt.',
  'How exactly is everything calculated?': 'Wie genau wird das alles berechnet?',
  'Brier scoring is a proper scoring rule that incentivizes honest probability assessments. Lower scores mean "better prediction" (0 = perfect, 2 = worst possible). Note that we use the original definition by Brier (with results between 0 and 2) because it\'s suitable for multi-categorical oucomes whereas the most well known definition (with results between 0 and 1) is only applicable to binary outcomes. You can read more about scoring rules {link}.':
    'Die Brier-Bewertung belohnt ehrliche Wahrscheinlichkeiten. Ein niedriger Wert heißt „gute Vorhersage“ (0 = perfekt, 2 = die schlechteste). Wir nehmen die ursprüngliche Definition von Brier (Werte von 0 bis 2), denn sie passt auch für mehr als zwei Antworten. Die bekanntere (Werte von 0 bis 1) gilt nur für zwei. Mehr über solche Regeln steht {link}.',
  'The Formula': 'Die Formel',
  'For each participant, we calculate their Brier score:':
    'Für jede Person berechnen wir den Brier-Wert:',
  '{label} = number of instances (always 1 for a single wager)':
    '{label} = Anzahl der Fälle (bei einer Wette immer 1)',
  '{label} = number of possible outcomes': '{label} = Anzahl der möglichen Antworten',
  '{label} = predicted probability for outcome i (as decimal, e.g., 0.7 for 70%)':
    '{label} = vorhergesagte Wahrscheinlichkeit der Antwort i (0,7 für 70 %)',
  '{label} = 1 if outcome i occurs, 0 otherwise': '{label} = 1, wenn Antwort i stimmt, sonst 0',
  'Calculating Payouts': 'Die Auszahlung',
  'Payouts reward better predictions relative to other participants:':
    'Belohnt wird, wer besser als die anderen vorhersagt:',
  'Payout = (amount_in_play) × (avg_others_brier - my_brier) / 2':
    'Auszahlung = Einsatz × (Durchschnitt der anderen Brier-Werte - mein Brier-Wert) / 2',
  'Division by 2 ensures the maximum payout cannot exceed your maximum bet (since the worst possible Brier score is 2).':
    'Durch 2 wird geteilt, damit niemand mehr als den Einsatz verliert (der schlechteste Brier-Wert ist 2).',
  'Worked Example': 'Ein Beispiel',
  'Artem, Baani and Chau are hosting a party and they disagree in their predictions how many people will attend.':
    'Artem, Baani und Chau geben eine Party und sind sich nicht einig, wie viele Leute kommen.',
  'Artem is willing to bet a max of $50, Baani $40 and Chau $30, therefore the amount that is used is $30 (the minimum of all participants).':
    'Artem setzt höchstens 50 $, Baani 40 $ und Chau 30 $. Also geht es um 30 $, den niedrigsten Betrag.',
  'They classify their prediction into three buckets "Less than 5 guests", "Between 5 and 10 guests" and "More than 10 guests".':
    'Sie nehmen drei Antworten: „weniger als 5 Gäste“, „5 bis 10 Gäste“ und „mehr als 10 Gäste“.',
  'Predictions:': 'Vorhersagen:',
  'Artem: 70% less than 5 guests, 20% 5-10 guests and 10% more than 10 guests.':
    'Artem: 70 % weniger als 5 Gäste, 20 % 5 bis 10 Gäste und 10 % mehr als 10 Gäste.',
  'Baani: 10% less than 5 guests, 80% 5-10 guests and 10% more than 10 guests.':
    'Baani: 10 % weniger als 5 Gäste, 80 % 5 bis 10 Gäste und 10 % mehr als 10 Gäste.',
  'Chau: 20% less than 5 guests, 60% 5-10 guests and 20% more than 10 guests.':
    'Chau: 20 % weniger als 5 Gäste, 60 % 5 bis 10 Gäste und 20 % mehr als 10 Gäste.',
  '{label} 9 people come to the party.': '{label} 9 Leute kommen zur Party.',
  'Outcome:': 'Ergebnis:',
  'Brier Scores:': 'Brier-Werte:',
  'Payouts:': 'Auszahlung:',
  'Baani had the best (lowest) Brier score and receives $9.45; Chau receives $5.40. Artem had the worst (highest) Brier score and pays out to both of them.':
    'Baani hat den besten (niedrigsten) Brier-Wert und bekommt 9,45 $, Chau bekommt 5,40 $. Artem hat den schlechtesten (höchsten) und zahlt beiden.',
  'See this example in action: {link}': 'Sieh dir das Beispiel an: {link}',
  'Open interactive example': 'Beispiel im Rechner öffnen',

  // The FAQ of "How sure are you?"
  'How does it work?': 'Wie funktioniert das?',
  'You are asked, again and again, which you would rather have: win a prize if the claim turns out true, or win the same prize if a spinner lands in a shaded part that wins, say, 40% of the time (for chances under 10% or over 90%, one ball is drawn at random from a grid of balls, some of them winners, instead). Because the prize is the same either way, only your sense of how likely the claim is can decide. Prefer the claim and you think it is more likely than 40%; prefer the spinner and you think it is less likely.':
    'Du wirst immer wieder gefragt, was dir lieber ist: einen Preis zu gewinnen, wenn die Aussage stimmt, oder denselben Preis, wenn ein Glücksrad auf einem markierten Teil stehen bleibt, der zum Beispiel in 40 % der Fälle gewinnt. (Bei Chancen unter 10 % oder über 90 % wird stattdessen eine von vielen Kugeln gezogen, von denen einige gewinnen.) Der Preis ist in beiden Fällen gleich. Also entscheidet nur, für wie wahrscheinlich du die Aussage hältst. Ist dir die Aussage lieber, hältst du sie für wahrscheinlicher als 40 %, sonst für unwahrscheinlicher.',
  'The chance moves (the shaded part grows or shrinks, or more or fewer balls win) until the tool finds where you stop being sure which you prefer, and the stretch in between is your range. “I can’t separate these” is an honest answer: it sends the search further out, it does not end it.':
    'Die Chance ändert sich (der markierte Teil wird größer oder kleiner, oder mehr oder weniger Kugeln gewinnen), bis klar ist, ab wo du dich nicht mehr entscheiden kannst. Das Stück dazwischen ist dein Bereich. „Ich sehe keinen Unterschied“ ist eine ehrliche Antwort: Die Suche geht dann weiter außen weiter, sie endet nicht.',
  'A quick run takes about six questions. A thorough run takes around fifteen to eighteen and comes out tighter. Nothing here is a wager, and nobody pays anything.':
    'Schnell sind es etwa sechs Fragen. Gründlich sind es fünfzehn bis achtzehn, und der Bereich wird enger. Hier wird nicht gewettet, und niemand bezahlt etwas.',
  'Why do the chances jump in odd steps?': 'Warum springen die Chancen so seltsam?',
  'Moving from 1% to 2% is a big change in what you believe; moving from 50% to 51% is not. So the search steps evenly in {word} (for example 50%, 25%, 10%, 4%, 1%) instead of halving percentages. The same number of questions then gives real resolution in the tails as well as in the middle.':
    'Von 1 % auf 2 % ist ein großer Schritt, von 50 % auf 51 % nicht. Deshalb geht die Suche in gleichen Schritten der {word} vor (etwa 50 %, 25 %, 10 %, 4 %, 1 %), statt Prozente zu halbieren. So wird sie mit gleich vielen Fragen auch am Rand genau und nicht nur in der Mitte.',
  'log-odds': 'Log-Quoten',
  'The width of your range and the best single guess are measured the same way. The best guess is the middle of the range in log-odds, which is the middle in odds, not in percent. A range of 1% to 10% runs from odds of about 1 to 99 to odds of about 1 to 9; the middle is odds of about 1 to 30, which is 3.2%, the same factor (about 3.3) from each end. The middle in percent, 5.5%, would sit much closer to the 10% end.':
    'Auch die Breite deines Bereichs und die beste einzelne Schätzung werden so gemessen. Die beste Schätzung ist die Mitte der Quoten, nicht der Prozente. Der Bereich von 1 % bis 10 % reicht von einer Quote von etwa 1 zu 99 bis etwa 1 zu 9. Die Mitte ist etwa 1 zu 30, also 3,2 %, von beiden Enden gleich viele Male entfernt (etwa 3,3). Die Mitte in Prozent, 5,5 %, läge viel näher am oberen Ende.',
  'Why a range and not one number?': 'Warum ein Bereich und nicht eine Zahl?',
  'Nearby chances feel the same, so a single number would claim more precision than anyone has. The range is the stretch where you could not tell which you preferred. A wide range is honest uncertainty, not a mistake; a narrow one means you were sure.':
    'Chancen, die nah beieinander liegen, fühlen sich gleich an. Eine einzelne Zahl täuscht also eine Genauigkeit vor, die niemand hat. Der Bereich ist das Stück, in dem du dich nicht entscheiden konntest. Ein breiter Bereich ist ehrliche Unsicherheit und kein Fehler, ein schmaler heißt, dass du dir sicher warst.',
  'Answers that do not fit together are not refused or corrected. They show up as extra width, and the pairs that contradict each other are listed so you can drop an answer you misclicked.':
    'Antworten, die nicht zusammenpassen, werden nicht abgelehnt oder verbessert. Sie machen den Bereich breiter. Du siehst, welche sich widersprechen, und kannst eine streichen, wenn du dich vertippt hast.',
  'Afterwards you can set a number of your own. It is kept next to what your answers implied, so the two can be compared, and it is the number “Bet on this” uses.':
    'Danach kannst du eine eigene Zahl festlegen. Sie steht neben dem, was deine Antworten ergeben, damit du beides vergleichen kannst. Mit ihr wettest du dann auch.',
  'Why am I asked to name a stake?': 'Warum soll ich einen Einsatz nennen?',
  'Only to make you take the questions seriously: pick an amount big enough that you would genuinely think before answering. The amount does not feed into any calculation, because the prize is the same in both options and so cancels out.':
    'Nur damit du die Fragen ernst nimmst: Wähle einen Betrag, bei dem du vor der Antwort wirklich nachdenkst. In die Rechnung geht er nicht ein, denn der Preis ist bei beiden Möglichkeiten gleich.',
}
export default calculator
