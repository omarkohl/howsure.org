/** "How sure are you?" */
const elicit = {
  '“{text}”': '« {text} »',

  // The start
  'Write the claim you want to put a number on.':
    'Écris l’affirmation pour laquelle tu cherches un nombre.',
  'Shorten the claim to {most} characters or fewer.':
    'Raccourcis l’affirmation à {most} caractères au plus.',
  'Enter an amount above zero, with at most two decimals.':
    'Saisis un montant supérieur à zéro, avec deux décimales au plus.',
  'You were invited to put your own number on this claim. Your answers stay with you.':
    'On t’invite à donner ton propre nombre pour cette affirmation. Tes réponses restent chez toi.',
  'You have a run in progress in this tab; starting here replaces it.':
    'Tu as une estimation en cours dans cet onglet ; en commencer une ici la remplace.',
  'Resolution criteria from the invite:': 'Quand c’est vrai, selon l’invitation :',
  'Something that will turn out true or false': 'Une chose qui se révélera vraie ou fausse',
  'A question with several possible answers': 'Une question avec plusieurs réponses possibles',
  'Something that will turn out to be a number': 'Une chose qui se révélera être un nombre',
  'What kind of claim?': 'Quel type d’affirmation ?',
  'Yes or no': 'Oui ou non',
  'It will turn out true or false.': 'Elle se révélera vraie ou fausse.',
  'One of several outcomes': 'Une option parmi plusieurs',
  'Exactly one of a list will happen.': 'Exactement une option d’une liste arrivera.',
  'A number': 'Un nombre',
  'Something measured, such as a temperature or a time.':
    'Une chose mesurée, comme une température ou une durée.',
  Stake: 'Mise',
  'Pick an amount big enough that you would genuinely think before answering.':
    'Choisis un montant assez grand pour réfléchir vraiment avant de répondre.',
  Amount: 'Montant',
  Currency: 'Monnaie',
  'How thorough?': 'Avec quel niveau de détail ?',
  Quick: 'Rapide',
  'About 6 questions, a coarse range.': 'Environ 6 questions, une fourchette grossière.',
  Thorough: 'Approfondi',
  'About 14 to 18 questions, a tighter range.':
    'Environ 14 à 18 questions, une fourchette plus étroite.',
  'Fixed by the invite': 'Fixé par l’invitation',
  'The invite fixes these outcomes, so your answer can be compared with the sender’s:':
    'L’invitation fixe ces options, pour que ta réponse puisse être comparée à celle de la personne qui t’invite :',
  'The invite fixes the range (in {unit}) and its parts, so your answer can be compared with the sender’s:':
    'L’invitation fixe la plage (en {unit}) et ses parties, pour que ta réponse puisse être comparée à celle de la personne qui t’invite :',
  'The invite fixes the range and its parts, so your answer can be compared with the sender’s:':
    'L’invitation fixe la plage et ses parties, pour que ta réponse puisse être comparée à celle de la personne qui t’invite :',
  'Outcomes from the invite': 'Options de l’invitation',
  'You stopped before answering, so there is no result.':
    'Tu as arrêté avant de répondre, il n’y a donc pas de résultat.',
  'Start a new claim': 'Commencer une nouvelle affirmation',
  'How does this work?': 'Comment ça marche ?',
  'You have a finished estimate from {date}': 'Tu as une estimation terminée du {date}',
  'You have an unfinished estimate from {date}': 'Tu as une estimation inachevée du {date}',
  'It is still saved in this browser tab. Pick up where you left off, or start on a new claim; nothing is deleted until you choose to start a new one.':
    'Elle est toujours enregistrée dans cet onglet du navigateur. Reprends où tu t’étais arrêté, ou commence une nouvelle affirmation ; rien n’est supprimé tant que tu ne choisis pas d’en commencer une nouvelle.',
  Continue: 'Continuer',
  'Start again': 'Recommencer',

  // The questions
  'Win {stake}': 'Gagner {stake}',
  'Win the prize': 'Gagner le prix',
  '{prize} if {arm}': '{prize} si {arm}',
  '{prize} if this is {strong}: {span}': '{prize} si ceci est {strong} : {span}',
  true: 'vrai',
  false: 'faux',
  '{prize} if {describeLotteryWin}': '{prize} si {describeLotteryWin}',
  'the spinner lands in the shaded part': 'la roue s’arrête sur la partie marquée',
  'a ball drawn at random is a winning ball': 'une boule tirée au hasard est gagnante',
  'the result is: {span}': 'le résultat est : {span}',
  'the result is one of: {span}': 'le résultat est l’un de ceux-ci : {span}',
  'Which would you rather have?': 'Que préférerais-tu ?',
  'I can’t separate these': 'Je ne peux pas les départager',
  'Approx. {n} questions left': {
    one: 'Encore environ {n} question',
    other: 'Encore environ {n} questions',
  },
  'More than before: your last answer pushed the search further out.':
    'Plus qu’avant : ta dernière réponse a poussé la recherche plus loin.',
  'Stop here': 'Arrêter ici',
  'Which is more likely?': 'Qu’est-ce qui est plus probable ?',
  'About equally likely': 'À peu près aussi probables',
  '{n} winning balls': {
    one: '{n} boule gagnante',
    other: '{n} boules gagnantes',
  },
  '{n} losing balls': {
    one: '{n} boule perdante',
    other: '{n} boules perdantes',
  },
  '{counts} out of {total}': '{counts} sur {total}',
  'A spinner with a shaded wedge that wins {chance} of the time':
    'Une roue avec une partie marquée qui gagne dans {chance} des cas',
  'One ball is drawn at random from {count}: it wins {chance} of the time':
    'Une boule est tirée au hasard parmi {count} : elle gagne dans {chance} des cas',

  // Several outcomes
  'very unlikely': 'très improbable',
  unlikely: 'improbable',
  plausible: 'plausible',
  likely: 'probable',
  'near-certain': 'presque certain',
  'Write the claim these outcomes belong to.':
    'Écris l’affirmation à laquelle appartiennent ces options.',
  'Outcomes so far': 'Options jusqu’ici',
  'no usable number': 'pas de nombre utilisable',
  'Enter a percentage above 0 and below 100, with at most two decimals.':
    'Saisis un pourcentage supérieur à 0 et inférieur à 100, avec deux décimales au plus.',
  'Enter a percentage from 0 to 100, with at most two decimals.':
    'Saisis un pourcentage de 0 à 100, avec deux décimales au plus.',
  'Your own percentages, taken as typed. They should add up to 100%; Normalize scales them if you want that. They have not been checked yet. More questions to refine them are coming.':
    'Tes propres pourcentages, tels que tu les as saisis. Ils devraient faire 100 % au total ; « Normaliser » les ajuste si tu veux. Ils n’ont pas encore été vérifiés. D’autres questions suivront pour les affiner.',
  'Change my ratings': 'Changer mes évaluations',
  'Change the outcomes': 'Changer les options',
  'First sketch': 'Première esquisse',
  'A rough guess from the tiers you chose, scaled to add up to 100%. It has not been checked yet. More questions to refine this are coming.':
    'Une estimation grossière à partir des niveaux que tu as choisis, ajustée pour faire 100 % au total. Elle n’a pas encore été vérifiée. D’autres questions suivront pour l’affiner.',
  'Name the outcome first.': 'Nomme d’abord l’option.',
  'That outcome is already in the list.': 'Cette option est déjà dans la liste.',
  'Shorten the outcome to {most} characters or fewer.':
    'Raccourcis l’option à {most} caractères au plus.',
  'Say how likely it is: pick a tier.': 'Dis à quel point elle est probable : choisis un niveau.',
  'You are changing a list the checks found a problem with. Read the whole list again: the same problem may be somewhere else in it.':
    'Tu changes une liste où un problème a été trouvé. Relis-la en entier : le même problème peut se trouver ailleurs.',
  'Add the narrower outcomes that replace “{replaced}”.':
    'Ajoute les options plus précises qui remplacent « {replaced} ».',
  'The last outcomes were all very unlikely. Should “Everything else” be an outcome too?':
    'Les dernières options étaient toutes très improbables. « Tout le reste » devrait-il aussi être une option ?',
  'The last outcomes were all very unlikely, so something else may be what happens. Should “Everything else” be an outcome too?':
    'Les dernières options étaient toutes très improbables, il se passera donc peut-être autre chose. « Tout le reste » devrait-il aussi être une option ?',
  'Everything else': 'Tout le reste',
  'Add “Everything else”': 'Ajouter « Tout le reste »',
  'No, there is nothing else': 'Non, il n’y a rien d’autre',
  'That is the most outcomes the tool handles ({most}). Remove one to add another.':
    'C’est le nombre maximal d’options ({most}). Retires-en une pour en ajouter une autre.',
  'What is the first outcome?': 'Quelle est la première option ?',
  'Is there another outcome?': 'Y a-t-il une autre option ?',
  Percent: 'Pourcentage',
  'Add outcome': 'Ajouter l’option',
  'That is all the outcomes': 'Ce sont toutes les options',
  'Use tiers instead of numbers': 'Utiliser des niveaux au lieu de nombres',
  'Use numbers instead of tiers': 'Utiliser des nombres au lieu de niveaux',
  'How likely is each outcome?': 'Quelle est la probabilité de chaque option ?',
  'The outcomes come from the invite and cannot be changed. Rate each one.':
    'Les options viennent de l’invitation et ne peuvent pas être changées. Évalue chacune.',
  'That is all rated': 'Tout est évalué',
  'Rate every outcome first.': 'Évalue d’abord toutes les options.',
  '{label}, percent': '{label}, pourcentage',
  'Some numbers are not usable yet.': 'Certains nombres ne sont pas encore utilisables.',
  'The numbers add up to 100%.': 'Les nombres font 100 % au total.',
  '1 point too many': '1 point de trop',
  '1 point not yet placed': 'Encore 1 point à placer',
  '{amount} points too many': '{amount} points de trop',
  '{amount} points not yet placed': 'Encore {amount} points à placer',

  // Checks of the list
  'This list has a problem': 'Cette liste a un problème',
  '“{labelOf}” and “{labelOf2}” can both happen.':
    '« {labelOf} » et « {labelOf2} » peuvent arriver en même temps.',
  'It could turn out to be none of these.': 'Il se pourrait qu’aucune n’arrive.',
  'This is the wrong tool for outcomes that overlap or leave something out: their probabilities cannot add up to 100%. Fix the list, and the numbers will mean something. If you keep it as it is, the numbers carry a notice that they mean nothing.':
    'Cet outil ne convient pas à des options qui se recoupent ou qui oublient quelque chose : leurs probabilités ne peuvent pas faire 100 % au total. Corrige la liste, et les nombres voudront dire quelque chose. Si tu la gardes ainsi, les nombres porteront une mention disant qu’ils ne veulent rien dire.',
  'Keep them as they are': 'Les garder ainsi',
  'Check {value} of {length}. The outcomes must not overlap, and together they must cover everything that could happen.':
    'Vérification {value} sur {length}. Les options ne doivent pas se recouper, et ensemble elles doivent couvrir tout ce qui pourrait arriver.',
  'Can “{labelOf}” and “{labelOf2}” both happen?':
    '« {labelOf} » et « {labelOf2} » peuvent-elles arriver en même temps ?',
  'Could it turn out to be none of these?': 'Se pourrait-il qu’aucune n’arrive ?',
  'No, only one can happen': 'Non, une seule peut arriver',
  'Yes, both can happen': 'Oui, les deux peuvent arriver',
  'No, one of these will happen': 'Non, l’une d’elles arrivera',
  'Yes, it could': 'Oui, c’est possible',
  'Another outcome already has that name.': 'Une autre option a déjà ce nom.',
  'Give it a name first.': 'Donne-lui d’abord un nom.',
  'Add another outcome': 'Ajouter une autre option',
  'The list is full. Use “Change the outcomes” to merge or remove some, then check it again.':
    'La liste est pleine. Avec « Changer les options », tu peux en réunir ou en retirer, puis la vérifier à nouveau.',
  'Percent for “Everything else”{input}': 'Pourcentage de « Tout le reste »{input}',
  'Add it': 'L’ajouter',
  '{a} or {b}': '{a} ou {b}',
  'Rename “{a}” and “{b}”': 'Renommer « {a} » et « {b} »',
  'Merge “{a}” and “{b}”': 'Réunir « {a} » et « {b} »',
  'Replace “{a}” with narrower outcomes': 'Remplacer « {a} » par des options plus précises',
  'New name for “{a}”': 'Nouveau nom de « {a} »',
  'Save names': 'Enregistrer les noms',
  'Name of the merged outcome': 'Nom de l’option réunie',
  'Merge them': 'Les réunir',
  'The outcomes overlap or leave something out, so these numbers do not mean anything: the probabilities of such outcomes cannot add up to 100%.':
    'Les options se recoupent ou oublient quelque chose, ces nombres ne veulent donc rien dire : les probabilités de telles options ne peuvent pas faire 100 % au total.',

  // A number
  'Write the plausible minimum without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Écris le minimum plausible sans séparateur de milliers (1000, pas 1 000) ; utilise un point pour les décimales.',
  'Enter the plausible minimum as a number.': 'Saisis le minimum plausible sous forme de nombre.',
  'Write the plausible maximum without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Écris le maximum plausible sans séparateur de milliers (1000, pas 1 000) ; utilise un point pour les décimales.',
  'Enter the plausible maximum as a number.': 'Saisis le maximum plausible sous forme de nombre.',
  'Write the threshold without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Écris le seuil sans séparateur de milliers (1000, pas 1 000) ; utilise un point pour les décimales.',
  'Enter the threshold as a number.': 'Saisis le seuil sous forme de nombre.',
  'Write the claim this number belongs to.': 'Écris l’affirmation à laquelle appartient ce nombre.',
  'Draw your distribution': 'Dessine ta distribution',
  'Draw how likely each value is, relative to the others. The chance for each range follows from the curve. Questions can refine it from here.':
    'Dessine à quel point chaque valeur est probable par rapport aux autres. La probabilité de chaque tranche découle de la courbe. Des questions pourront ensuite l’affiner.',
  'Give each range the chance that the number lands in it. Anything goes while you work; the total says how far you are from 100%, and Normalize scales the bars to 100% if you want that. Questions can refine it from here.':
    'Donne à chaque tranche la probabilité que le nombre y tombe. Tout est permis pendant que tu travailles ; le total dit ce qu’il manque jusqu’à 100 %, et « Normaliser » ajuste les barres à 100 % si tu veux. Des questions pourront ensuite les affiner.',
  Bars: 'Barres',
  'Start the questions': 'Commencer les questions',
  'Use bars instead': 'Utiliser des barres',
  'Draw a curve instead': 'Dessiner une courbe',
  'Change the range': 'Changer la plage',
  'That threshold is already there.': 'Ce seuil y est déjà.',
  'A threshold has to lie between the minimum and the maximum.':
    'Un seuil doit se trouver entre le minimum et le maximum.',
  'At most {value} thresholds fit.': 'Il y a de la place pour {value} seuils au plus.',
  'The maximum has to be above the minimum.': 'Le maximum doit être supérieur au minimum.',
  'A threshold lies outside the range: remove it or widen the range.':
    'Un seuil est hors de la plage : retire-le ou élargis la plage.',
  'What range could the number take?': 'Entre quelles valeurs pourrait se trouver le nombre ?',
  'Plausible minimum': 'Minimum plausible',
  'Plausible maximum': 'Maximum plausible',
  'Unit (optional)': 'Unité (facultatif)',
  'Thresholds that matter': 'Seuils importants',
  'Values where the answer changes something for you (frost at 0, a missed connection at 8). The ranges always break there.':
    'Valeurs où la réponse change quelque chose pour toi (le gel à 0, une correspondance manquée à 8). Les tranches s’y coupent toujours.',
  Thresholds: 'Seuils',
  'Remove threshold {value}': 'Retirer le seuil {value}',
  Threshold: 'Seuil',
  'Add threshold': 'Ajouter un seuil',
  'Draw the distribution': 'Dessiner la distribution',
  'relative likelihood': 'probabilité relative',
  'Drag a point up or down, or type a height for each point below. The height is a relative likelihood, on a scale of 0 to 100 that has no unit: only the shape counts, so it is not a percentage. Dashed lines mark where the ranges break.':
    'Fais glisser un point vers le haut ou le bas, ou saisis ci-dessous une hauteur pour chaque point. La hauteur est une probabilité relative, sur une échelle de 0 à 100 sans unité : seule la forme compte, ce n’est donc pas un pourcentage. Les lignes pointillées montrent où les tranches se coupent.',
  'Curve points': 'Points de la courbe',
  'Relative likelihood at {value}{unit}': 'Probabilité relative à {value}{unit}',
  'A height is a plain number from 0 to 100, not a percentage; blank counts as 0.':
    'Une hauteur est un simple nombre de 0 à 100, pas un pourcentage ; un champ vide compte comme 0.',
  'Chance per range': 'Probabilité par tranche',
  'Some heights are not usable yet.': 'Certaines hauteurs ne sont pas encore utilisables.',
  'Raise at least one point to draw a curve.': 'Monte au moins un point pour dessiner une courbe.',
  'This curve cannot be cut into ranges: change a point.':
    'Cette courbe ne peut pas être coupée en tranches : change un point.',
  'below {x}': 'moins de {x}',
  '{from} to below {to}': 'de {from} à moins de {to}',
  '{x} or more': '{x} ou plus',

  // The result
  'about {percent}': 'environ {percent}',
  'above {x}': 'plus de {x}',
  'no range yet': 'pas encore de fourchette',
  'at {percent}': 'à {percent}',
  'between {low} and {high}': 'entre {low} et {high}',
  'Resolution criteria (optional)': 'Quand c’est vrai (facultatif)',
  'What would have to happen for the claim to count as true? Writing it down makes the claim sharper, for you and for anyone you share it with.':
    'Que devrait-il se passer pour que l’affirmation compte comme vraie ? L’écrire la rend plus claire, pour toi et pour toute personne avec qui tu la partages.',
  "This is a shared result: someone else's answers about this claim.":
    'Ceci est un résultat partagé : les réponses de quelqu’un d’autre sur cette affirmation.',
  'Elicit your own belief on this claim': 'Trouver ce que tu en crois toi-même',
  'The claim: {span}': 'L’affirmation : {span}',
  'Resolution criteria: {span}': 'Quand c’est vrai : {span}',
  'Your answers don’t hang together': 'Tes réponses ne vont pas ensemble',
  'These answers don’t hang together': 'Ces réponses ne vont pas ensemble',
  'The usual cause is that the claim can mean more than one thing. The number below is still what the answers say.':
    'La cause habituelle est que l’affirmation peut se comprendre de plusieurs façons. Le nombre ci-dessous est quand même ce que disent les réponses.',
  'The usual cause is that the claim can mean more than one thing. Say what would settle it below, then run it again with that in mind. The number below is still what your answers say.':
    'La cause habituelle est que l’affirmation peut se comprendre de plusieurs façons. Écris ci-dessous quand elle est vraie, puis recommence en gardant cela en tête. Le nombre ci-dessous est quand même ce que disent tes réponses.',
  'Run it again': 'Recommencer',
  'Your answers say the chance is': 'D’après tes réponses, la probabilité est',
  'The answers say the chance is': 'D’après les réponses, la probabilité est',
  'You could not tell the claim from the lotteries':
    'Tu n’as pas pu départager l’affirmation et les loteries',
  'The answers did not separate the claim from the lotteries':
    'Les réponses ne départagent pas l’affirmation et les loteries',
  'Your answers say': 'Tes réponses disent',
  'The answers say': 'Les réponses disent',
  'No range yet': 'Pas encore de fourchette',
  'Best single guess: {value}': 'Meilleure estimation unique : {value}',
  'No single best guess: your answers only bound one side.':
    'Pas de meilleure estimation unique : tes réponses ne limitent qu’un côté.',
  'No single best guess: the answers only bound one side.':
    'Pas de meilleure estimation unique : les réponses ne limitent qu’un côté.',
  'This is coarse: your answers only bound one side of your belief.':
    'C’est grossier : tes réponses ne limitent qu’un côté de ce que tu crois.',
  'This is coarse: the answers only bound one side of the belief.':
    'C’est grossier : les réponses ne limitent qu’un côté de la conviction.',
  'This is coarse: you stopped before the search was finished.':
    'C’est grossier : tu as arrêté avant la fin de la recherche.',
  'This is coarse: the search was stopped before it was finished.':
    'C’est grossier : la recherche a été arrêtée avant la fin.',
  'This is coarse: answers you dropped leave the search unfinished.':
    'C’est grossier : à cause des réponses que tu as écartées, la recherche n’est pas finie.',
  'This is coarse: answers that were dropped leave the search unfinished.':
    'C’est grossier : à cause des réponses écartées, la recherche n’est pas finie.',
  'No single best guess: you never preferred either side, which is an honest answer when you don’t know.':
    'Pas de meilleure estimation unique : tu n’as jamais préféré un côté, et c’est une réponse honnête quand on ne sait pas.',
  'No single best guess: neither side was ever preferred, which is an honest answer when someone does not know.':
    'Pas de meilleure estimation unique : aucun côté n’a jamais été préféré, et c’est une réponse honnête quand on ne sait pas.',
  'The answers you kept don’t say which side of any of the chances offered you prefer, so there is nothing to report.':
    'Les réponses que tu as gardées ne disent, pour aucune des probabilités, quel côté tu préfères : il n’y a donc rien à montrer.',
  'The answers that were kept don’t say which side of any of the chances offered was preferred, so there is nothing to report.':
    'Les réponses gardées ne disent, pour aucune des probabilités, quel côté était préféré : il n’y a donc rien à montrer.',
  'Something to ponder': 'De quoi réfléchir',
  'What you said about the claim and what you said about its being false add up to more than 100%. The range above is wider because of it.':
    'Ce que tu as dit de l’affirmation et ce que tu as dit de son contraire font plus de 100 % au total. La fourchette ci-dessus en est plus large.',
  'What was said about the claim and what was said about its being false add up to more than 100%. The range above is wider because of it.':
    'Ce qui a été dit de l’affirmation et de son contraire fait plus de 100 % au total. La fourchette ci-dessus en est plus large.',
  'What you said about the claim and what you said about its being false add up to less than 100%. The range above is wider because of it.':
    'Ce que tu as dit de l’affirmation et ce que tu as dit de son contraire font moins de 100 % au total. La fourchette ci-dessus en est plus large.',
  'What was said about the claim and what was said about its being false add up to less than 100%. The range above is wider because of it.':
    'Ce qui a été dit de l’affirmation et de son contraire fait moins de 100 % au total. La fourchette ci-dessus en est plus large.',
  'Answers that contradict each other': 'Réponses qui se contredisent',
  'an {percent} spinner': 'une roue à {percent}',
  'a {percent} spinner': 'une roue à {percent}',
  'an {percent} ball draw': 'un tirage à {percent}',
  'a {percent} ball draw': 'un tirage à {percent}',
  '{answer} at {percent}': '{answer} à {percent}',
  'answer {n} ({answer})': 'réponse {n} ({answer})',
  'Preferred: {what} to {a}, but {b} to it.':
    'Préféré : {what} plutôt que {a}, mais {b} plutôt que cela.',
  'You preferred {what} to {a}, but {b} to it.':
    'Tu as préféré {what} plutôt que {a}, mais {b} plutôt que cela.',
  'Answered: the comparison with {lottery} differently when it came back: first “{first}”, then “{second}”.':
    'Comparaison avec {lottery} : la réponse a changé quand elle est revenue, d’abord « {first} », puis « {second} ».',
  'You answered the comparison with {lottery} differently when it came back: first “{first}”, then “{second}”.':
    'Comparaison avec {lottery} : tu as répondu autrement quand elle est revenue, d’abord « {first} », puis « {second} ».',
  'That was a misclick, drop it {reference}{answer}':
    'C’était une erreur, l’écarter {reference}{answer}',
  '— {answer}, which disagrees with {other}': '— {answer}, en contradiction avec : {other}',
  'Your answers only bound one side, so there is no single number yet. Set your own belief above, then {then}.':
    'Tes réponses ne limitent qu’un côté, il n’y a donc pas encore de nombre unique. Fixe le tien ci-dessus, puis {then}.',
  'The adjusted belief above is not a percentage yet. Fix it, then {then}.':
    'Ton propre nombre ci-dessus n’est pas encore un pourcentage. Corrige-le, puis {then}.',
  bet: 'parie',
  'try again': 'réessaie',
  'Dropped as a misclick.': 'Écartée comme erreur.',
  'Bring back {answer}': 'Reprendre {answer}',
  'Bring it back': 'La reprendre',
  'This one sits outside the range your other answers point to.':
    'Celle-ci est hors de la fourchette qu’indiquent tes autres réponses.',
  'This one sits outside the range the other answers point to.':
    'Celle-ci est hors de la fourchette qu’indiquent les autres réponses.',
  'After this, the range was {describeBand}.': 'Ensuite, la fourchette était {describeBand}.',
  'Your answers implied': 'D’après tes réponses',
  'The answers implied': 'D’après les réponses',
  'You then set your belief to': 'Tu as ensuite fixé',
  'The belief was then set to': 'Ensuite fixé à',
  'Show the full trace of the answers': 'Afficher toutes les réponses pas à pas',
  'Show the full trace of your answers': 'Afficher toutes tes réponses pas à pas',
  'Answer {value}.': 'Réponse {value}.',
  'Done with this claim?': 'Tu as fini avec cette affirmation ?',
  'Adjust your belief': 'Ajuste ton nombre',
  'The adjusted belief': 'Le nombre ajusté',
  'Your belief': 'Ton nombre',
  'The answers imply': 'D’après les réponses',
  'Your answers imply': 'D’après tes réponses',
  'Your adjusted belief (%)': 'Ton nombre ajusté (%)',
  'Your adjusted belief': 'Ton nombre ajusté',
  'Your answers only bound one side, so there is no starting value: set your own.':
    'Tes réponses ne limitent qu’un côté, il n’y a donc pas de valeur de départ : fixe la tienne.',
  'This was set above what the answers implied.':
    'Fixé au-dessus de ce qu’indiquaient les réponses.',
  'You set this above what your answers implied.':
    'Tu l’as fixé au-dessus de ce qu’indiquaient tes réponses.',
  'This was set below what the answers implied.':
    'Fixé en dessous de ce qu’indiquaient les réponses.',
  'You set this below what your answers implied.':
    'Tu l’as fixé en dessous de ce qu’indiquaient tes réponses.',
  'This was set within what the answers implied.': 'Fixé dans ce qu’indiquaient les réponses.',
  'You set this within what your answers implied.':
    'Tu l’as fixé dans ce qu’indiquaient tes réponses.',

  // The result of several outcomes
  'Some of your numbers are not percentages yet. Fix them, then {then}.':
    'Certains de tes nombres ne sont pas encore des pourcentages. Corrige-les, puis {then}.',
  'Your numbers are not at 100% yet ({gap}). Press Normalize, or fix them, then {then}.':
    'Tes nombres ne font pas encore 100 % au total ({gap}). Appuie sur « Normaliser » ou corrige-les, puis {then}.',
  'Their result': 'Son résultat',
  'Your result': 'Ton résultat',
  'This is someone else’s result, opened from a link. Where it says “you”, it means the person who shared it. Nothing here can be changed.':
    'Ceci est le résultat de quelqu’un d’autre, ouvert depuis un lien. Là où il est écrit « tu », il s’agit de la personne qui l’a partagé. Rien ne peut être changé ici.',
  'Stopped early, so some outcomes are still rough guesses.':
    'Arrêté avant la fin, certaines options sont donc encore des estimations grossières.',
  'You stopped early, so some outcomes are still rough guesses.':
    'Tu as arrêté avant la fin, certaines options sont donc encore des estimations grossières.',
  'Result per outcome': 'Résultat par option',
  '(range widened)': '(fourchette élargie)',
  'Best single number: about {value}': 'Meilleur nombre unique : environ {value}',
  'No single number yet: the range has no upper or lower end.':
    'Pas encore de nombre unique : il manque une borne à la fourchette.',
  'From the first guess': 'De la première estimation',
  'From your first guess': 'De ta première estimation',
  'From {n} answers': {
    one: 'De {n} réponse',
    other: 'De {n} réponses',
  },
  'Some of the answers do not fit together': 'Certaines réponses ne vont pas ensemble',
  'Some of your answers do not fit together': 'Certaines de tes réponses ne vont pas ensemble',
  'Nothing was rescaled: the ranges just got wider.':
    'Rien n’a été recalculé : les fourchettes se sont seulement élargies.',
  Insights: 'Observations',
  'Merge rare outcomes': 'Réunir les options rares',
  '{value} are each very unlikely (together about {value2}). You can merge them into “Everything else”; nothing is merged unless you choose to. Merging, and undoing it, resets your own numbers below.':
    '{value} sont chacune très improbables (ensemble environ {value2}). Tu peux les réunir dans « Tout le reste » ; rien n’est réuni si tu ne le choisis pas. Les réunir, ou revenir en arrière, réinitialise tes propres nombres ci-dessous.',
  'Merge them into “Everything else”': 'Les réunir dans « Tout le reste »',
  'Some outcomes are merged into “Everything else”.':
    'Certaines options sont réunies dans « Tout le reste ».',
  'Undo the merge': 'Les séparer à nouveau',
  'Your own numbers': 'Tes propres nombres',
  'They start at the best single number. Change any you know better; they should add up to 100%, and Normalize scales them if you want that.':
    'Ils partent du meilleur nombre unique. Change ceux que tu connais mieux ; ils devraient faire 100 % au total, et « Normaliser » les ajuste si tu veux.',
  'Started from the first guess: {numbers}.': 'Parti de la première estimation : {numbers}.',
  'You started from your first guess: {numbers}.':
    'Tu es parti de ta première estimation : {numbers}.',
  'No question was answered.': 'Aucune question n’a reçu de réponse.',
  Answers: 'Réponses',
  'Your own numbers against the answers': 'Tes propres nombres face aux réponses',
  '{label}: the answers implied {implied}. They then set it to {adjusted}%.':
    '{label} : les réponses indiquaient {implied}. Ensuite fixé à {adjusted} %.',
  '{label}: your answers implied {implied}. You then set it to {adjusted}%.':
    '{label} : tes réponses indiquaient {implied}. Tu l’as ensuite fixé à {adjusted} %.',
  'Rate the same ranges yourself': 'Évalue toi-même les mêmes tranches',
  'Rate the same outcomes yourself': 'Évalue toi-même les mêmes options',
  'Their own numbers': 'Ses propres nombres',
  'Your top {count} outcomes ({labels}) cover {percent}.':
    'Tes {count} options les plus probables ({labels}) couvrent {percent}.',
  two: 'deux',
  three: 'trois',
  four: 'quatre',
  five: 'cinq',
  'You gave {label} almost nothing: that is a 1-in-{odds} claim.':
    'Tu n’as presque rien donné à {label} : c’est une chance sur {odds}.',
  'You picked {more} over {less} but sketched {less} higher.':
    'Tu as choisi {more} plutôt que {less}, mais ton esquisse mettait {less} plus haut.',
  '1 point': '1 point',
  '{amount} points': '{amount} points',
  'The lowest chances you allowed add up to {points} more than 100%, so the ranges were widened to fit.':
    'Les probabilités les plus basses que tu admets font {points} de plus que 100 % au total, les fourchettes ont donc été élargies pour s’accorder.',
  'The highest chances you allowed fall {points} short of 100%, so the ranges were widened to fit.':
    'Aux probabilités les plus élevées que tu admets, il manque {points} jusqu’à 100 %, les fourchettes ont donc été élargies pour s’accorder.',
  'Your answer about “{group}” together ({band}) does not fit your answers about the outcomes on their own, so the ranges were widened.':
    'Ta réponse sur « {group} » ensemble ({band}) ne va pas avec tes réponses sur chaque option, les fourchettes ont donc été élargies.',
  'Your comparisons of {more} and {less} contradict each other, so this one was left out.':
    'Tes comparaisons de {more} et {less} se contredisent, celle-ci n’est donc pas prise en compte.',
  'You picked {more} over {less}, which does not fit your other answers, so it was left out.':
    'Tu as choisi {more} plutôt que {less}, ce qui ne va pas avec tes autres réponses ; ce n’est donc pas pris en compte.',

  // Each answer, step by step
  'the {percent} spinner': 'la roue à {percent}',
  'the {percent} ball draw': 'le tirage à {percent}',
  'the claim': 'l’affirmation',
  'the claim being false': 'le contraire de l’affirmation',
  '{what} or a spinner that wins {percent} of the time':
    '{what} ou une roue qui gagne dans {percent} des cas',
  '{what} or a ball draw that wins {percent} of the time':
    '{what} ou un tirage qui gagne dans {percent} des cas',
  '{what} or a spinner that wins {percent} of the time?':
    '{what} ou une roue qui gagne dans {percent} des cas ?',
  '{what} or a ball draw that wins {percent} of the time?':
    '{what} ou un tirage qui gagne dans {percent} des cas ?',
  'Preferred {what}': 'Préféré : {what}',
  'Could not separate them': 'Impossible de les départager',
  'The claim was judged more likely than {percent}.':
    'L’affirmation a été jugée plus probable que {percent}.',
  'You think the claim is more likely than {percent}.':
    'Tu juges l’affirmation plus probable que {percent}.',
  'The claim was judged false with more than {percent}, so true with less than {rest}.':
    'L’affirmation a été jugée fausse à plus de {percent}, donc vraie à moins de {rest}.',
  'You think the claim is false with more than {percent}, so true with less than {rest}.':
    'Tu juges l’affirmation fausse à plus de {percent}, donc vraie à moins de {rest}.',
  'The claim was judged less likely than {percent}.':
    'L’affirmation a été jugée moins probable que {percent}.',
  'You think the claim is less likely than {percent}.':
    'Tu juges l’affirmation moins probable que {percent}.',
  'The claim was judged false with less than {percent}, so true with more than {rest}.':
    'L’affirmation a été jugée fausse à moins de {percent}, donc vraie à plus de {rest}.',
  'You think the claim is false with less than {percent}, so true with more than {rest}.':
    'Tu juges l’affirmation fausse à moins de {percent}, donc vraie à plus de {rest}.',
  '{what} and a {percent} spinner could not be told apart.':
    'Impossible de départager {what} et une roue à {percent}.',
  '{what} and a {percent} ball draw could not be told apart.':
    'Impossible de départager {what} et un tirage à {percent}.',
  'You could not tell {what} and a {percent} spinner apart.':
    'Tu n’as pas pu départager {what} et une roue à {percent}.',
  'You could not tell {what} and a {percent} ball draw apart.':
    'Tu n’as pas pu départager {what} et un tirage à {percent}.',
  'Which is more likely: {a} or {b}?': 'Qu’est-ce qui est plus probable : {a} ou {b} ?',
  'You think {a} is more likely than {b}.': 'Tu juges {a} plus probable que {b}.',
  'You put neither above the other, so no order between {a} and {b} was recorded.':
    'Tu n’as mis aucune option au-dessus de l’autre, aucun ordre entre {a} et {b} n’a donc été noté.',
  'the result being one of {names}': 'un résultat parmi {names}',
  'The range your answers on {what} alone give: {band}.':
    'La fourchette que donnent tes seules réponses sur {what} : {band}.',
  'You think {what} is more likely than {percent}.': 'Tu juges {what} plus probable que {percent}.',
  'You think {what} is less likely than {percent}.':
    'Tu juges {what} moins probable que {percent}.',

  // Sharing, and on to a wager
  'The result changed since you copied this link. Copy it again.':
    'Le résultat a changé depuis que tu as copié ce lien. Copie-le à nouveau.',
  'Invite link copied': 'Lien d’invitation copié',
  'Result link copied': 'Lien du résultat copié',
  'Could not copy automatically. Copy the link below.':
    'Impossible de copier automatiquement. Copie le lien ci-dessous.',
  'An invite lets a friend put their own number on the same claim, without seeing yours.':
    'Une invitation permet à un ami de donner son propre nombre pour la même affirmation, sans voir le tien.',
  'The result link also carries your answers. Both links contain the claim itself.':
    'Le lien du résultat contient aussi tes réponses. Les deux liens contiennent l’affirmation elle-même.',
  'The link contains the claim and the outcomes, not your answers.':
    'Le lien contient l’affirmation et les options, pas tes réponses.',
  'Copy invite link': 'Copier le lien d’invitation',
  'Copy result link': 'Copier le lien du résultat',
  'Invite link': 'Lien d’invitation',
  'Result link': 'Lien du résultat',
  'Bet on this': 'Parier dessus',
  'Save or bet on this': 'Enregistrer ou parier dessus',
  'your own numbers from elicitation; the ranges your answers gave: {ranges}':
    'tes propres nombres de « Quelle est ta certitude ? » ; les fourchettes de tes réponses : {ranges}',
  'your own numbers from elicitation': 'tes propres nombres de « Quelle est ta certitude ? »',
  '{band} from elicitation': '{band} de « Quelle est ta certitude ? »',
} as const

export default elicit
