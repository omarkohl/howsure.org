/** The page of a wager or prediction, its forms, and the questions to the others */
const wager = {
  // Questions to the others
  'Disputed.': 'Contesté.',
  'It does not count until all agree.':
    'Il ne compte pas tant que tout le monde n’est pas d’accord.',
  'Who agrees': 'Qui est d’accord',
  'no answer yet': 'pas encore de réponse',
  agree: 'd’accord',
  'do not agree': 'pas d’accord',
  agrees: 'd’accord',
  'does not agree': 'pas d’accord',
  'All have to agree until {time}. Silence does not count.':
    'Tout le monde doit être d’accord avant le {time}. Le silence ne compte pas.',
  'Until all agree, the present result goes on counting.':
    'Jusqu’à ce que tout le monde soit d’accord, le résultat actuel continue de compter.',
  'Proposed: {time}': 'Proposé : {time}',
  'Withdraw the proposal': 'Retirer la proposition',
  'Withdraw the proposal?': 'Retirer la proposition ?',
  'All answers to it are gone, and everything stays as it is. It can be proposed again.':
    'Toutes les réponses disparaissent, et tout reste comme avant. On peut la proposer à nouveau.',
  Withdraw: 'Retirer',
  'Change my answer': 'Changer ma réponse',
  'Answer the question': 'Répondre à la question',
  'Until now, you agree.': 'Jusqu’ici, tu es d’accord.',
  'Until now, you do not agree.': 'Jusqu’ici, tu n’es pas d’accord.',
  'With your yes, the wager is cancelled at once, and you cannot undo this.':
    'Avec ton oui, le pari est annulé tout de suite, et c’est irréversible.',
  'With your yes, it counts at once.': 'Avec ton oui, cela compte tout de suite.',
  'If you do not agree, it does not count, and all see that.':
    'Si tu n’es pas d’accord, cela ne compte pas, et tout le monde le voit.',
  'If you do not agree, everything stays as it is.':
    'Si tu n’es pas d’accord, tout reste comme avant.',
  'It needs your answer: silence does not count.': 'Il faut ta réponse : le silence ne compte pas.',
  'Silence does not count.': 'Le silence ne compte pas.',
  'If you do not answer, that counts as a yes soon.':
    'Si tu ne réponds pas, cela comptera bientôt comme un oui.',
  'If they do not answer, that counts as a yes soon.':
    'Sans réponse, cela comptera bientôt comme un oui.',
  'If you do not answer, that counts as a yes after {time}.':
    'Si tu ne réponds pas, cela comptera comme un oui après le {time}.',
  'If they do not answer, that counts as a yes after {time}.':
    'Sans réponse, cela comptera comme un oui après le {time}.',
  'Somebody who has left': 'Quelqu’un qui est parti',
  'Somebody with a deleted account': 'Quelqu’un dont le compte est supprimé',
  'You propose “{result}”.': 'Tu proposes « {result} ».',
  '{name} proposes “{result}”.': '{name} propose « {result} ».',
  'You propose another result': 'Tu proposes un autre résultat',
  '{name} proposes another result': '{name} propose un autre résultat',
  'You propose a result': 'Tu proposes un résultat',
  '{name} proposes a result': '{name} propose un résultat',
  'You propose to cancel the wager': 'Tu proposes d’annuler le pari',
  '{name} proposes to cancel the wager': '{name} propose d’annuler le pari',
  'You propose to change the text': 'Tu proposes de changer le texte',
  '{name} proposes to change the text': '{name} propose de changer le texte',
  'You propose that this wager is not shown any more to {group}':
    'Tu proposes de ne plus montrer ce pari à {group}',
  '{name} proposes that this wager is not shown any more to {group}':
    '{name} propose de ne plus montrer ce pari à {group}',
  'You propose to show this wager to {group}': 'Tu proposes de montrer ce pari à {group}',
  '{name} proposes to show this wager to {group}': '{name} propose de montrer ce pari à {group}',
  'whether to cancel the wager': 'si le pari est annulé',
  'whether to change the text': 'si le texte change',
  'who sees the wager': 'qui voit le pari',
  'The wager is cancelled.': 'Le pari est annulé.',
  'It is cancelled when all in it have agreed.':
    'Il sera annulé quand toutes les personnes qui participent seront d’accord.',
  'The wager is not cancelled: the proposal is over.':
    'Le pari n’est pas annulé : la proposition est terminée.',
  'The text is changed.': 'Le texte a changé.',
  'It changes when all have agreed.': 'Il changera quand tout le monde sera d’accord.',
  'The text stays as it is: the proposal is over.':
    'Le texte reste comme avant : la proposition est terminée.',
  '{name} sees this wager now.': '{name} voit maintenant ce pari.',
  '{name} does not see this wager any more.': '{name} ne voit plus ce pari.',
  'It counts when all have agreed.': 'Cela comptera quand tout le monde sera d’accord.',
  'Nothing changes about who sees the wager: the proposal is over.':
    'Rien ne change sur qui voit le pari : la proposition est terminée.',
  'You agree.': 'Tu es d’accord.',
  'You do not agree.': 'Tu n’es pas d’accord.',
  '{name} agrees.': '{name} est d’accord.',
  '{name} does not agree.': '{name} n’est pas d’accord.',
  'The result counts now: {resultInWords}.': 'Le résultat compte maintenant : {resultInWords}.',
  'The proposal is withdrawn.': 'La proposition est retirée.',
  'Outcome {value}': 'Option {value}',
  'Propose something else': 'Proposer autre chose',
  'Correct the result': 'Corriger le résultat',

  // What a proposal means
  'Known since {day}': 'Connu depuis le {day}',
  '{group} has {members}. You are in it.': '{group} compte {members}. Tu en fais partie.',
  '{group} has {members}. You are not in it.': '{group} compte {members}. Tu n’en fais pas partie.',
  'The whole wager, once it has started: the numbers, notes and amounts of everybody, the result, who does not agree to it, and who has paid. Before the start, they see what it is about and who has made it, but no numbers.':
    'Tout le pari, une fois commencé : les nombres, notes et montants de tout le monde, le résultat, qui n’est pas d’accord et qui a payé. Avant le début, ils voient de quoi il s’agit et qui l’a créé, mais aucun nombre.',
  'Everybody in the group can read it, also people who join later.':
    'Toutes les personnes du groupe peuvent le lire, aussi celles qui le rejoignent plus tard.',
  'What somebody has opened can stay on their device, even if the group does not see it any more.':
    'Ce que quelqu’un a ouvert peut rester sur son appareil, même si le groupe ne le voit plus.',
  'Numbers outside of the wagers stay hidden, unless people share these themselves.':
    'Les nombres en dehors des paris restent masqués, sauf si chacun partage les siens.',
  'Now:': 'Maintenant :',
  'Proposed:': 'Proposé :',
  'Careful: {names} are the names of other outcomes now.': {
    one: 'Attention : {names} est maintenant le nom d’une autre option.',
    other: 'Attention : {names} sont maintenant les noms d’autres options.',
  },
  'The numbers of all stay where they are, so they mean something else then.':
    'Les nombres de tout le monde restent où ils sont, ils veulent donc dire autre chose.',
  'But who pays whom stays the same.': 'Mais qui paie qui reste pareil.',
  'Your {percent} for “{from}” then counts for “{to}”.':
    'Ton {percent} pour « {from} » compte alors pour « {to} ».',
  'Your numbers for “{from}” then count for “{to}”.':
    'Tes nombres pour « {from} » comptent alors pour « {to} ».',
  'The result “{from}” then reads “{to}”.': 'Le résultat « {from} » devient alors « {to} ».',
  'The numbers and amounts of all stay as they are, and so does who pays whom with the present result.':
    'Les nombres et montants de tout le monde restent pareils, et aussi qui paie qui avec le résultat actuel.',
  'The numbers and amounts of all stay as they are.':
    'Les nombres et montants de tout le monde restent pareils.',
  'This counts what is received already: {names}.': 'Ceci compte déjà ce qui est reçu : {names}.',
  'Nothing is left to pay.': 'Il ne reste rien à payer.',
  'Nobody has to pay.': 'Personne ne doit payer.',
  'Without a valid result, nothing counts, and there are no scores. What was paid goes back:':
    'Sans résultat valable, rien ne compte, et il n’y a pas de scores. Ce qui a été payé est rendu :',
  'Who would have to pay': 'Qui devrait payer',
  'Nobody has to pay, and there are no scores: without a valid result, nothing counts.':
    'Personne ne doit payer, et il n’y a pas de scores : sans résultat valable, rien ne compte.',
  'The wager started on {time}, when the result was known already. {strong}':
    'Le pari a commencé le {time}, alors que le résultat était déjà connu. {strong}',
  'It would count all the same.': 'Il compterait quand même.',
  'So it would not count.': 'Il ne compterait donc pas.',
  'You win and lose nothing': 'Tu ne gagnes et ne perds rien',
  'You win {amount}': 'Tu gagnes {amount}',
  'You lose {amount}': 'Tu perds {amount}',
  '{name} wins and loses nothing': '{name} ne gagne et ne perd rien',
  '{name} wins {amount}': '{name} gagne {amount}',
  '{name} loses {amount}': '{name} perd {amount}',
  '{names} bet up to {amount} each.': '{names} misent jusqu’à {amount} par personne.',
  'If it is cancelled, this goes:': 'S’il est annulé, ceci disparaît :',
  'With the present result, nobody wins or loses anything there.':
    'Avec le résultat actuel, personne n’y gagne ni n’y perd rien.',
  'If it is cancelled, nobody can win or lose that.':
    'S’il est annulé, personne ne peut gagner ou perdre cela.',
  'What goes': 'Ce qui disparaît',
  'After that:': 'Ensuite :',
  'Everybody goes on seeing the numbers, and they still count for the own scores.':
    'Tout le monde continue de voir les nombres, et ils comptent toujours pour les scores personnels.',

  // To cancel
  'Cancel the wager': 'Annuler le pari',
  'Cancel the wager?': 'Annuler le pari ?',
  'It is cancelled at once, as nobody else in it has an account. You cannot undo this.':
    'Il est annulé tout de suite, car personne d’autre n’y a de compte. C’est irréversible.',
  'This needs a yes of {names} within 7 days. One no, or a proposed result, ends the proposal. As long as it is open, nobody can propose to change the text.':
    'Il faut un oui de {names} dans les 7 jours. Un non, ou un résultat proposé, met fin à la proposition. Tant qu’elle est ouverte, personne ne peut proposer de changer le texte.',
  'Cancel it for good': 'L’annuler pour de bon',
  'Propose it': 'Le proposer',

  // Another text
  'Write down the claim.': 'Écris l’affirmation.',
  'Each outcome needs a name.': 'Chaque option a besoin d’un nom.',
  'Nothing is different yet.': 'Rien n’est encore différent.',
  'Propose a change': 'Proposer un changement',
  Propose: 'Proposer',
  'You can only propose something with one.':
    'Tu ne peux proposer quelque chose qu’avec une connexion.',
  'All have bet on the present text.': 'Tout le monde a parié sur le texte actuel.',
  'Until it is decided, the present text counts.': 'Jusqu’à la décision, le texte actuel compte.',
  'People have bet on them, so you can rename them, but not add or remove any.':
    'Des gens ont parié dessus : tu peux donc les renommer, mais pas en ajouter ni en retirer.',
  'There is a result, so you can rename them, but not add or remove any.':
    'Il y a un résultat : tu peux donc les renommer, mais pas en ajouter ni en retirer.',
  'There are older numbers for them, so you can rename them, but not add or remove any.':
    'Il y a des nombres plus anciens : tu peux donc les renommer, mais pas en ajouter ni en retirer.',
  'What changes': 'Ce qui change',
  'If all agree': 'Si tout le monde est d’accord',

  // Editing and new numbers
  'You have saved other numbers in the meantime, perhaps on another device: {numbers}. Those in this form are not saved. “Save” replaces the others with them, “Cancel” keeps the others.':
    'Tu as enregistré d’autres nombres entre-temps, peut-être sur un autre appareil : {numbers}. Ceux de ce formulaire ne sont pas enregistrés. « Enregistrer » remplace les autres par ceux-ci, « Annuler » garde les autres.',
  'Your numbers are not saved. See above who takes part now, then save again.':
    'Tes nombres ne sont pas enregistrés. Vois ci-dessus qui participe maintenant, puis enregistre à nouveau.',
  'Who takes part: {statesInWords}. Nobody notices that you change something.':
    'Qui participe : {statesInWords}. Personne ne remarque que tu changes quelque chose.',
  'You and your guests bet at most': 'Toi et les personnes sans compte misez au plus',
  'What do you think now?': 'Qu’en penses-tu maintenant ?',
  'The wager stays as it is.': 'Le pari reste comme avant.',
  'What has changed?': 'Qu’est-ce qui a changé ?',
  'Others have agreed to the text and the outcomes, so only the day can change here. For the rest, choose “Propose a change” in “More”: all have to agree.':
    'D’autres ont accepté le texte et les options, seul le jour peut donc changer ici. Pour le reste, choisis « Proposer un changement » dans « Plus » : tout le monde doit être d’accord.',
  'Your numbers for the new outcomes': 'Tes nombres pour les nouvelles options',
  'Other outcomes need other numbers. These replace your entry and count from now on.':
    'D’autres options demandent d’autres nombres. Ceux-ci remplacent ton entrée et comptent à partir de maintenant.',

  // The log
  'The numbers of the wager are not here, as the result was known before it. The wager counts all the same.':
    'Les nombres du pari ne sont pas ici, car le résultat était connu avant. Le pari compte quand même.',
  'The result was known before the first number.':
    'Le résultat était connu avant le premier nombre.',
  'Probability of “{label}”': 'Probabilité de « {label} »',
  'Probability of “{label}” over time. The table below has the same numbers.':
    'Probabilité de « {label} » au fil du temps. Le tableau ci-dessous contient les mêmes nombres.',
  'Choose a name to see that line better.': 'Choisis un nom pour mieux voir sa ligne.',
  'The numbers as a table': 'Les nombres en tableau',
  When: 'Quand',
  Who: 'Qui',
  Probability: 'Probabilité',
  'Entry of {time} deleted': 'Entrée du {time} supprimée',
  'Delete this entry?': 'Supprimer cette entrée ?',
  '“{numbers}” of {time} will be gone. You cannot undo this.':
    '« {numbers} » du {time} disparaîtra. C’est irréversible.',
  'Your score changes with it.': 'Ton score change avec.',
  'waiting to be sent': 'en attente d’envoi',
  'Delete the entry of {time}': 'Supprimer l’entrée du {time}',
  '{time} · only you see these numbers': '{time} · toi seul vois ces nombres',
  'Wager · waiting for answers': 'Pari · en attente de réponses',
  'nothing to pay': 'rien à payer',
  '{won}, Brier score {value}': '{won}, score de Brier {value}',
  'were ready to bet {amount}': 'mise acceptée : {amount}',
  'was ready to bet {amount}': 'mise acceptée : {amount}',
  'Started {time}': 'Commencé le {time}',
  'Wager · up to {amount} each': 'Pari · jusqu’à {amount} par personne',
  cancelled: 'annulé',
  'Since {time}. Nobody pays anything for it.':
    'Depuis le {time}. Personne ne paie rien pour ce pari.',
  'It does not count: when it started, the result was known already.':
    'Il ne compte pas : quand il a commencé, le résultat était déjà connu.',
  'win {amount}': 'tu gagnes {amount}',
  'lose {amount}': 'tu perds {amount}',
  'wins {amount}': 'gagne {amount}',
  'loses {amount}': 'perd {amount}',

  // The page
  Payments: 'Paiements',
  'The result is cleared. What is received counts for the next result.':
    'Le résultat est effacé. Ce qui est reçu compte pour le prochain résultat.',
  'The wager waits for answers. You see its numbers once it has started.':
    'Le pari attend des réponses. Tu verras ses nombres quand il aura commencé.',
  'no score': 'pas de score',
  'score {number}. {comparison}': 'score {number}. {comparison}',
  '0 is perfect, 2 is the worst. Each number counts for as long as it was the last one.':
    '0 est parfait, 2 est le pire. Chaque nombre compte pour le temps où il était le dernier.',
  'Your score: {number}. {comparison}': 'Ton score : {number}. {comparison}',
  '0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it, also those outside of the wager.':
    '0 est parfait, 2 est le pire. Chacun de tes nombres compte pour le temps où tu l’as gardé, aussi ceux en dehors du pari.',
  '0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it.':
    '0 est parfait, 2 est le pire. Chacun de tes nombres compte pour le temps où tu l’as gardé.',
  'Without a valid result there is no score.': 'Sans résultat valable, il n’y a pas de score.',
  'Your score is in your own copy, once that has a result.':
    'Ton score est dans ta propre copie, dès qu’elle a un résultat.',
  'You have no score of your own: the result was known before your first number.':
    'Tu n’as pas de score personnel : le résultat était connu avant ton premier nombre.',
  'There is no score: the result was known before your first number.':
    'Il n’y a pas de score : le résultat était connu avant ton premier nombre.',
  'If you do not trust it, you can cancel the wager under “Log”, if all in it agree.':
    'Si tu n’as pas confiance, tu peux annuler le pari sous « Historique », si toutes les personnes qui participent sont d’accord.',
  '{cancelled} the wager for up to {amount} each. Nobody pays anything for it.':
    '{cancelled} le pari pour {amount} au plus par personne. Personne ne paie rien pour ce pari.',
  'Cancelled:': 'Annulé :',
  'You risk at most {amount}.': 'Tu risques au plus {amount}.',
  'Each of them risks at most {amount}.': 'Chacun risque au plus {amount}.',
  'Rounding can add up to {amount}.': 'L’arrondi peut ajouter jusqu’à {amount}.',
  'The wager for up to {amount} each does not count: it started on {time}, when the result was known already.':
    'Le pari pour {amount} au plus par personne ne compte pas : il a commencé le {time}, alors que le résultat était déjà connu.',
  'The wager for up to {amount} each': 'Le pari pour {amount} au plus par personne',
  'Wins or loses': 'Gagne ou perd',
  'Since {time} you say {numbers}.': 'Depuis le {time}, tu dis {numbers}.',
  'Since {time} {name} says {numbers}.': 'Depuis le {time}, {name} dit {numbers}.',
  'Finished wager': 'Pari terminé',
  'Open wager': 'Pari en cours',
  'Finished prediction': 'Prédiction terminée',
  'Open prediction': 'Prédiction en cours',
  'Made earlier': 'Fait plus tôt',
  'Some numbers of the wager are older than the moment at which the server got them. “Log” shows both.':
    'Certains nombres du pari sont plus anciens que le moment où le serveur les a reçus. « Historique » montre les deux.',
  'This wager is from {time}. The server got it on {time2}.':
    'Ce pari date du {time}. Le serveur l’a reçu le {time2}.',
  'The first time counts. Nobody can check it.':
    'C’est la première date qui compte. Personne ne peut la vérifier.',
  'Made {time}, received {time2}': 'Fait le {time}, reçu le {time2}',
  'The wager is from today. {button}': 'Le pari date d’aujourd’hui. {button}',
  'Your number is from today. {button}': 'Ton nombre date d’aujourd’hui. {button}',
  'Day of the wager': 'Jour du pari',
  'Day of your number': 'Jour de ton nombre',
  'It counts from this day on. Whoever sees it also sees when you have entered it, as nobody can check the day.':
    'Il compte à partir de ce jour. Qui le voit voit aussi quand tu l’as saisi, car personne ne peut vérifier le jour.',
  'Only your number is from that day. The wager starts when {names} have answered. Was it made on that day too? Then add them as guests by name: with a link, they can take it over later.':
    'Seul ton nombre date de ce jour. Le pari commence après les réponses de {names}. Il date aussi de ce jour ? Alors ajoute les autres par leur nom comme invités : avec un lien, ils pourront le reprendre plus tard.',
  'Say since which day the result is known.': 'Dis depuis quel jour le résultat est connu.',
  'Say from which day it is.': 'Dis de quel jour cela date.',
  'The prediction is saved, but the wager has not started. {notStarted}':
    'La prédiction est enregistrée, mais le pari n’a pas commencé. {notStarted}',
  'This is your own copy.': 'Ceci est ta propre copie.',
  'You take part already, with the numbers of your first try. What you have typed since is in this form: “Save” replaces the first numbers.':
    'Tu participes déjà, avec les nombres de ton premier essai. Ce que tu as écrit depuis est dans ce formulaire : « Enregistrer » remplace les premiers nombres.',
  'You take part.': 'Tu participes.',
  'You take part. Everybody has answered, so the wager has started.':
    'Tu participes. Tout le monde a répondu, le pari a donc commencé.',
  'The invitations are made. Below is a link for each person.':
    'Les invitations sont créées. Il y a ci-dessous un lien pour chaque personne.',
  'The wager has started.': 'Le pari a commencé.',
  'The wager has not started. It is a prediction again.':
    'Le pari n’a pas commencé. C’est de nouveau une prédiction.',
  'Saved on this device. It is sent when there is a connection.':
    'Enregistré sur cet appareil. Ce sera envoyé dès qu’il y aura une connexion.',
  'This page does not exist, or it is not shared with you. A wager that has not started can be withdrawn by whoever has made it. {link}.':
    'Cette page n’existe pas, ou n’est pas partagée avec toi. Un pari qui n’a pas commencé peut être retiré par la personne qui l’a créé. {link}.',
  'Go to your predictions': 'Aller à tes prédictions',
  'This page could not be loaded': 'Impossible de charger cette page',
  '{label} has a new link.': '{label} a un nouveau lien.',
  'The invitation is withdrawn.': 'L’invitation est retirée.',
  'Marked: {what} {amount}.': 'Marqué : {what} {amount}.',
  'Not paid yet: {what}.': 'Pas encore payé : {what}.',
  'Not received yet: {what}.': 'Pas encore reçu : {what}.',
  '{name} does not see this any more.': '{name} ne voit plus ceci.',
  'You have left the wager.': 'Tu as quitté le pari.',
  'You are back in the wager.': 'Tu es de retour dans le pari.',
  'Saved.': 'Enregistré.',
  'The entry is deleted.': 'L’entrée est supprimée.',
  'What you change is sent when there is a connection.':
    'Ce que tu changes sera envoyé dès qu’il y aura une connexion.',
  'But you need one to invite somebody, or to start, withdraw or leave the wager.':
    'Mais il t’en faut une pour inviter quelqu’un, ou pour commencer, retirer ou quitter le pari.',
  'But you need one to propose something or to answer to a proposal.':
    'Mais il t’en faut une pour proposer quelque chose ou répondre à une proposition.',
  'What you have chosen in the form is not sent.':
    'Ce que tu as choisi dans le formulaire n’est pas envoyé.',
  '{group} sees all your numbers now.': '{group} voit maintenant tous tes nombres.',
  '{group} sees this now.': '{group} voit maintenant ceci.',
  'It is not shared.': 'Ce n’est pas partagé.',
  'Your change is not sent.': 'Ton changement n’est pas envoyé.',
  'You see all numbers of {name} in {names}.': 'Tu vois tous les nombres de {name} dans {names}.',
  'Change result': 'Changer le résultat',
  Resolve: 'Donner le résultat',
  'Predict again': 'Prédire à nouveau',
  'Predict this too': 'Prédire ceci aussi',
  'Wager again': 'Parier à nouveau',
  'Copy as a new wager': 'Copier comme nouveau pari',
  'Make it a wager': 'En faire un pari',
  'Start without {names}': 'Commencer sans {names}',
  'Start without them': 'Commencer sans les absents',
  'At the moment, nobody can propose a change. Try again later.':
    'Pour l’instant, personne ne peut proposer de changement. Réessaie plus tard.',
  'Saved in your account': 'Enregistré dans ton compte',
  'Delete wager': 'Supprimer le pari',
  'Delete prediction': 'Supprimer la prédiction',
  'Delete this wager?': 'Supprimer ce pari ?',
  'Delete this prediction?': 'Supprimer cette prédiction ?',
  'The claim, the numbers of everybody and who pays whom will be gone, and all links stop working.':
    'L’affirmation, les nombres de tout le monde et qui paie qui disparaîtront, et tous les liens cesseront de fonctionner.',
  'The claim, the numbers of everybody and who pays whom will be gone.':
    'L’affirmation, les nombres de tout le monde et qui paie qui disparaîtront.',
  'The claim and all your numbers and notes for it will be gone.':
    'L’affirmation et tous tes nombres et notes disparaîtront.',
  'The claim and all your numbers and notes that you entered here will be gone.':
    'L’affirmation et tous les nombres et notes que tu as saisis ici disparaîtront.',
  'Your own numbers and notes stay in the copy that you have made of it.':
    'Tes propres nombres et notes restent dans la copie que tu en as faite.',
  'What you did not enter here goes back to the wager of which this is a copy, and counts for your score there.':
    'Ce que tu n’as pas saisi ici revient au pari dont ceci est une copie, et y compte pour ton score.',
  'You cannot undo this.': 'C’est irréversible.',
  'Result expected on': 'Résultat attendu le',
  'Not set': 'Non fixé',
  Created: 'Créé',
  'Last edited': 'Dernière modification',
  'Has left the wager': 'A quitté le pari',
  'Earlier texts': 'Textes précédents',
  'You see this wager in {groups}. You take no part in it, so you can only read it.':
    'Tu vois ce pari dans {groups}. Tu n’y participes pas, tu peux donc seulement le lire.',
  '{name} shares all numbers for it with {groups}.':
    '{name} partage tous ses nombres pour ceci avec {groups}.',
  '{name} shares this with {groups}. You can only read it.':
    '{name} partage ceci avec {groups}. Tu peux seulement le lire.',
  and: 'et',

  // Who sees it
  '{groups} see that you have withdrawn a prediction.': {
    one: '{groups} voit que tu as retiré une prédiction.',
    other: '{groups} voient que tu as retiré une prédiction.',
  },
  '{groups} still see that there was an entry, and when.': {
    one: '{groups} voit toujours qu’il y avait une entrée, et quand.',
    other: '{groups} voient toujours qu’il y avait une entrée, et quand.',
  },
  'Only you and {groups} see it': 'Seulement toi et {groups} le voyez',
  'Only you see it': 'Toi seul le vois',
  Participants: 'Participants',
  '{names} see it': '{names} le voient',
  '{groups} see all your numbers': {
    one: '{groups} voit tous tes nombres',
    other: '{groups} voient tous tes nombres',
  },
  '{groups} see your numbers': {
    one: '{groups} voit tes nombres',
    other: '{groups} voient tes nombres',
  },
  '{groups} see this wager, and so your numbers, your amount and your note once the wager starts.':
    {
      one: '{groups} voit ce pari, et donc tes nombres, ton montant et ta note dès qu’il commence.',
      other:
        '{groups} voient ce pari, et donc tes nombres, ton montant et ta note dès qu’il commence.',
    },
  '{groups} see your numbers and your note too.': {
    one: '{groups} voit aussi tes nombres et ta note.',
    other: '{groups} voient aussi tes nombres et ta note.',
  },
  '{groups} see nothing of the wager any more.': {
    one: '{groups} ne voit plus rien du pari.',
    other: '{groups} ne voient plus rien du pari.',
  },
  'not part of the wager': 'ne fait pas partie du pari',
  'Update my numbers': 'Mettre à jour mes nombres',
  'Add an entry': 'Ajouter une entrée',
  'Add a private entry': 'Ajouter une entrée privée',
  '{names} are asked.': {
    one: 'La question est posée à {names}.',
    other: 'La question est posée à {names}.',
  },
  '{names} are asked, and also whoever joins until it is decided.': {
    one: 'La question est posée à {names}, et aussi à toute personne qui rejoint le pari avant la décision.',
    other:
      'La question est posée à {names}, et aussi à toute personne qui rejoint le pari avant la décision.',
  },
  'Whoever does not answer for 7 days agrees too, and one no ends the proposal.':
    'Ne pas répondre pendant 7 jours, c’est aussi être d’accord, et un seul non met fin à la proposition.',
  'You are not in {names} any more.': 'Tu n’es plus dans {names}.',

  // Leaving, copying and starting
  'You have left this wager. What you bet counts.':
    'Tu as quitté ce pari. Ce que tu as misé compte.',
  'Come back': 'Revenir',
  'Leave the wager': 'Quitter le pari',
  'Leave the wager?': 'Quitter le pari ?',
  Leave: 'Quitter',
  'It goes from your lists to “Left”, and the others see that. What you bet stays valid, so you are still asked whether you agree to a result. You can come back at any time.':
    'Il passe de tes listes à « Quittés », et les autres le voient. Ce que tu as misé reste valable, on te demande donc toujours si tu es d’accord avec un résultat. Tu peux revenir à tout moment.',
  'You have made a copy of this. Your private numbers are there, and only the copy counts for your score. The wager stays here. {link}':
    'Tu en as fait une copie. Tes nombres privés y sont, et seule la copie compte pour ton score. Le pari reste ici. {link}',
  'Open my copy': 'Ouvrir ma copie',
  'This is your own copy of a wager. {link}': 'Ceci est ta propre copie d’un pari. {link}',
  'Open the wager': 'Ouvrir le pari',
  'Make my own copy': 'Faire ma propre copie',
  'Make your own copy?': 'Faire ta propre copie ?',
  'You get a new prediction with the same text. {who}.':
    'Tu reçois une nouvelle prédiction avec le même texte. {who}.',
  'You can set its result alone, or bet on it with other people. Your numbers and notes go along, and count for your score only there.':
    'Tu peux fixer son résultat tout seul, ou parier dessus avec d’autres personnes. Tes nombres et notes suivent, et ne comptent pour ton score que là-bas.',
  'The wager stays here as it is, and the others do not notice anything.':
    'Le pari reste ici tel quel, et les autres ne remarquent rien.',
  'The wager stays here as it is.': 'Le pari reste ici tel quel.',
  'Make a copy': 'Faire une copie',
  'Start without {names}?': 'Commencer sans {names} ?',
  'The wager starts with {names}. Everybody sees all numbers then, and nobody can change theirs. Whoever has not answered cannot join any more.':
    'Le pari commence avec {names}. Tout le monde voit alors tous les nombres, et personne ne peut changer les siens. Les personnes qui n’ont pas répondu ne peuvent plus participer.',
  Start: 'Commencer',
  'Withdraw the wager?': 'Retirer le pari ?',
  'It becomes a prediction again, with your numbers in the log. {who}.':
    'Il redevient une prédiction, avec tes nombres dans l’historique. {who}.',
  'What the others have entered is deleted, and all links stop working.':
    'Ce que les autres ont saisi est supprimé, et tous les liens cessent de fonctionner.',
  'Do not take part any more?': 'Ne plus participer ?',
  'Do not take part any more': 'Ne plus participer',
  'Your numbers are deleted, with your amount and your note, and you do not take part in this wager any more. Whoever has invited you sees that you do not take part.':
    'Tes nombres sont supprimés, avec ton montant et ta note, et tu ne participes plus à ce pari. La personne qui t’a invité voit que tu ne participes pas.',
  'New link for {label}?': 'Nouveau lien pour {label} ?',
  'It works for 7 days. The old link stops working, so send the new one if you have sent the old one already.':
    'Il fonctionne pendant 7 jours. L’ancien cesse de fonctionner : envoie donc le nouveau si tu avais déjà envoyé l’ancien.',
  'New link': 'Nouveau lien',
  'Withdraw the invitation of {label}?': 'Retirer l’invitation de {label} ?',
  'The link stops working. {withoutOneInWords}':
    'Le lien cesse de fonctionner. {withoutOneInWords}',
  'The wager has changed in the meantime.': 'Le pari a changé entre-temps.',
  'This is how it is now: decide again.': 'Voici où il en est : décide à nouveau.',
  '{name} (ready)': '{name} (prêt)',
  '{name} (no numbers yet)': '{name} (pas encore de nombres)',
  'The wager goes on waiting for the others.': 'Le pari continue d’attendre les autres.',
  'Nobody else is missing then, so the wager starts at once, and everybody who takes part sees all numbers.':
    'Il ne manque alors plus personne : le pari commence tout de suite, et toutes les personnes qui participent voient tous les nombres.',
  'Nobody else is left then, so it becomes a prediction again.':
    'Il ne reste alors personne d’autre : il redevient donc une prédiction.',
  'Change my numbers': 'Changer mes nombres',

  // The result
  'Choose what happened.': 'Choisis ce qui s’est passé.',
  'The day must not be in the future.': 'Le jour ne peut pas être dans le futur.',
  'Not all agree. Your proposal takes the place of that one, and all answer again.':
    'Tout le monde n’est pas d’accord. Ta proposition remplace celle-ci, et tout le monde répond à nouveau.',
  'The present result is “{result}”. It goes on counting until all agree to another one.':
    'Le résultat actuel est « {result} ». Il continue de compter jusqu’à ce que tout le monde en accepte un autre.',
  'It is proposed to cancel the wager. That ends with your proposal: the wager counts then.':
    'Il est proposé d’annuler le pari. Ta proposition y met fin : le pari compte alors.',
  'It is proposed to change the text. That ends with your proposal: the present text counts.':
    'Il est proposé de changer le texte. Ta proposition y met fin : le texte actuel compte.',
  'It is proposed to change which group sees the wager. That ends with your proposal: nothing changes about it.':
    'Il est proposé de changer quel groupe voit le pari. Ta proposition y met fin : rien ne change à ce sujet.',
  'What happened?': 'Que s’est-il passé ?',
  'No valid result': 'Pas de résultat valable',
  'Known since today. {button}': 'Connu depuis aujourd’hui. {button}',
  'Another day': 'Un autre jour',
  'Known since': 'Connu depuis le',
  'For the own scores, the numbers count until the end of this day. A wager that started later does not count, unless all agree to it.':
    'Pour les scores personnels, les nombres comptent jusqu’à la fin de ce jour. Un pari commencé plus tard ne compte pas, sauf si tout le monde est d’accord.',
  'What follows': 'Ce qui en découle',
  'Should the wager count that started later?': 'Le pari commencé plus tard doit-il compter ?',
  'Do not count it': 'Ne pas le compter',
  'Count it all the same': 'Le compter quand même',
  'All others with an account have to agree.':
    'Toutes les autres personnes avec un compte doivent être d’accord.',
  'Everybody has to answer: silence does not count, as this changes a result that all have agreed to.':
    'Tout le monde doit répondre : le silence ne compte pas, car cela change un résultat que tout le monde avait accepté.',
  'Everybody has to answer: silence does not count, as the wager would count that started when the result was known already.':
    'Tout le monde doit répondre : le silence ne compte pas, car cela ferait compter un pari commencé alors que le résultat était déjà connu.',
  'Whoever does not answer for 7 days agrees too, except for those who have disagreed with a result of this wager before.':
    'Ne pas répondre pendant 7 jours, c’est aussi être d’accord, sauf pour les personnes qui ont déjà refusé un résultat de ce pari.',
  'The result is saved.': 'Le résultat est enregistré.',
  'The result is gone.': 'Le résultat est retiré.',
  'For your own score, your numbers count until the end of this day. The wager counts in any case.':
    'Pour ton propre score, tes nombres comptent jusqu’à la fin de ce jour. Le pari compte de toute façon.',
  'Your numbers count until the end of this day.':
    'Tes nombres comptent jusqu’à la fin de ce jour.',
  'Remove the result': 'Retirer le résultat',

  // Sharing with groups
  'Show the wager to a group': 'Montrer le pari à un groupe',
  'Share my numbers with a group': 'Partager mes nombres avec un groupe',
  'Share with a group': 'Partager avec un groupe',
  'All your groups see it already.': 'Tous tes groupes le voient déjà.',
  'You are in no group yet. Make one, also if you want to share with one person only: {link}':
    'Tu n’es encore dans aucun groupe. Crées-en un, même pour partager avec une seule personne : {link}',
  'Choose a group.': 'Choisis un groupe.',
  'It is not shared: the group or the wager is gone.':
    'Ce n’est pas partagé : le groupe ou le pari n’existe plus.',
  'It is not shared: the group or the prediction is gone.':
    'Ce n’est pas partagé : le groupe ou la prédiction n’existe plus.',
  'You can only share it with one.': 'Tu ne peux partager qu’avec une connexion.',
  'Which group?': 'Quel groupe ?',
  'All in the group see the numbers, notes and amounts of everybody, but only after the start.':
    'Toutes les personnes du groupe voient les nombres, notes et montants de tout le monde, mais seulement après le début.',
  'All in the group see your numbers and notes for this, also those that you add later.':
    'Toutes les personnes du groupe voient tes nombres et notes pour ceci, aussi ceux que tu ajoutes plus tard.',
  'What exactly does the group see?': 'Que voit exactement le groupe ?',
  'All your numbers and notes for this, with their times: the earlier ones, and those that you add later. Also the text, the details, the result and your score.':
    'Tous tes nombres et notes pour ceci, avec leurs dates et heures : les précédents et ceux que tu ajoutes plus tard. Aussi le texte, les détails, le résultat et ton score.',
  'Your numbers and notes of your wagers too, once the wager has started, or has ended without a start.':
    'Aussi tes nombres et notes de tes paris, une fois que le pari a commencé, ou s’est terminé sans commencer.',
  'But nothing else of the wager, and not that there is one.':
    'Mais rien d’autre du pari, ni même qu’il existe.',
  'If you delete a number later, they see that there was one, and when. If you stop sharing, they see that you have withdrawn a prediction, but not which one. What somebody has opened can stay on their device until they use this app there again with a connection.':
    'Si tu supprimes un nombre plus tard, ils voient qu’il y en avait un, et quand. Si tu arrêtes de partager, ils voient que tu as retiré une prédiction, mais pas laquelle. Ce que quelqu’un a ouvert peut rester sur son appareil jusqu’à ce que l’application y soit de nouveau utilisée avec une connexion.',
  'What somebody has opened can stay on their device until they use this app there again with a connection.':
    'Ce que quelqu’un a ouvert peut rester sur son appareil jusqu’à ce que l’application y soit de nouveau utilisée avec une connexion.',
  'Groups that see this wager': 'Groupes qui voient ce pari',
  'None. Only those who take part see it.':
    'Aucun. Seules les personnes qui participent le voient.',
  'Do not show it any more': 'Ne plus le montrer',
  'Do not show it to {g} any more': 'Ne plus le montrer à {g}',
  'Do not show this wager to {name} any more?': 'Ne plus montrer ce pari à {name} ?',
  'This is a proposal: {whoHasToAgree} If all agree, {name} does not see the wager any more, nor the numbers that people in it share with {name} themselves. For each of these people, it sees that they have withdrawn a prediction. {stays}':
    'Ceci est une proposition : {whoHasToAgree} Si tout le monde est d’accord, {name} ne voit plus le pari, ni les nombres que ses participants partagent eux-mêmes avec {name}. Pour chacune de ces personnes, il est visible qu’elle a retiré une prédiction. {stays}',
  '{name} does not see it any more. {stays}': '{name} ne le voit plus. {stays}',
  'Do not show it': 'Ne pas le montrer',
  'Groups that see all my numbers': 'Groupes qui voient tous mes nombres',
  'Shared with': 'Partagé avec',
  'None. Your numbers outside of the wagers are only for you.':
    'Aucun. Tes nombres en dehors des paris ne sont que pour toi.',
  'No group sees this.': 'Aucun groupe ne voit ceci.',
  'Stop sharing': 'Arrêter de partager',
  'Stop sharing with {g}': 'Arrêter de partager avec {g}',
  'Stop sharing with {name}?': 'Arrêter de partager avec {name} ?',
  'The group does not see your numbers and notes any more, except for those of the wagers.':
    'Le groupe ne voit plus tes nombres et notes, sauf ceux des paris.',
  'The group does not see your numbers and notes any more.':
    'Le groupe ne voit plus tes nombres et notes.',
  'The group sees that you have withdrawn a prediction, and when, but not which one.':
    'Le groupe voit que tu as retiré une prédiction, et quand, mais pas laquelle.',
  'Others take part in this wager, so you cannot share it with {name} again, unless all show the wager to it.':
    'D’autres personnes participent à ce pari, tu ne peux donc pas le partager à nouveau avec {name}, sauf si tout le monde accepte de le lui montrer.',
  'Others take part in this wager, so you can only share all your numbers with a group that sees the wager.':
    'D’autres personnes participent à ce pari, tu ne peux donc partager tous tes nombres qu’avec un groupe qui voit le pari.',
  'For another group, make your own copy, and share that.':
    'Pour un autre groupe, fais ta propre copie et partage-la.',
  'since {time}': 'depuis le {time}',

  // Payments
  'You have paid {name}': 'Tu as payé {name}',
  'You pay {name}': 'Tu paies {name}',
  '{name} has paid you': '{name} t’a payé',
  '{name} pays you': '{name} te paie',
  '{name} has paid {to}': '{name} a payé {to}',
  '{name} pays {to}': '{name} paie {to}',
  'Paid on {time}': 'Payé le {time}',
  'Received on {time}': 'Reçu le {time}',
  'Not paid': 'Non payé',
  'Not received': 'Non reçu',
  'Whoever has made the wager says when it has arrived.':
    'La personne qui a créé le pari dit quand c’est arrivé.',
  '{name} says when it has arrived.': '{name} dit quand c’est arrivé.',
  'What is paid': 'Ce qui est payé',
  'What is received counts already. This is still to pay:':
    'Ce qui est reçu compte déjà. Il reste à payer :',
  'Who pays': 'Qui paie',

  // What waits on the device
  'This is the version of the server.': 'Ceci est la version du serveur.',
  'Waiting to be sent': 'En attente d’envoi',
  'Saved on this device. It is sent on its own when there is a connection and this app is open. The time at which you saved it counts, but the time at which the server gets it is shown too. {children}':
    'Enregistré sur cet appareil. L’envoi se fait tout seul quand il y a une connexion et que cette application est ouverte. L’heure de ton enregistrement compte, mais celle de la réception par le serveur est affichée aussi. {children}',
  'Discard “{value}” for “{titleOf}”': 'Jeter « {value} » pour « {titleOf} »',
  Discard: 'Jeter',
  'It is discarded.': 'C’est jeté.',
  'Discard this change?': 'Jeter ce changement ?',
  '“{value}” for “{titleOf}” is only on this device. You cannot undo this.':
    '« {value} » pour « {titleOf} » n’est que sur cet appareil. C’est irréversible.',
  'Not saved': 'Non enregistré',
  'Changed on the server in the meantime': 'Changé sur le serveur entre-temps',
  'The server did not take this': 'Le serveur ne l’a pas accepté',
  'Somewhere else, for example on another device, the same was changed. So this was not saved. Copy what you still need, then load the version of the server.':
    'La même chose a été changée ailleurs, par exemple sur un autre appareil. Ceci n’a donc pas été enregistré. Copie ce dont tu as encore besoin, puis charge la version du serveur.',
  '{message} Copy what you still need.': '{message} Copie ce dont tu as encore besoin.',
  'You saved this on {time}.': 'Tu l’as enregistré le {time}.',
  Copy: 'Copier',
  'Load the version of the server': 'Charger la version du serveur',
  'Remove it here': 'Le retirer d’ici',
  'Could not copy it. Select the text above.':
    'Impossible de copier. Sélectionne le texte ci-dessus.',
  'Say whom you invite.': 'Dis qui tu invites.',
  'Add {name}': 'Ajouter {name}',
  Next: 'Suivant',
  'Who else bets with you?': 'Qui d’autre parie avec toi ?',
  'Name, username or email address': 'Nom, nom d’utilisateur ou adresse e-mail',
  'Next, you enter what {names} say. You get a link too, so that they can join later.':
    'Ensuite, tu saisis ce que disent {names}. Tu reçois aussi un lien, pour une participation avec un compte plus tard.',
  'You get a link for {name}. They log in with it, and enter their number themselves.':
    'Tu reçois un lien pour {name}, qui se connecte avec et saisit son propre nombre.',
  'We send a link to {name}. The mail says who you are, but not what the wager is about.':
    'Nous envoyons un lien à {name}. L’e-mail dit qui tu es, mais pas sur quoi porte le pari.',
  'Email address of {name}': 'Adresse e-mail de {name}',
  Send: 'Envoyer',
  'Send by email to {name}': 'Envoyer par e-mail à {name}',
  'Send by email': 'Envoyer par e-mail',
  'It is on its way to {email}.': 'C’est en route vers {email}.',
  '{names} can join later': 'Lien pour plus tard : {names}',
  'Only if you both want: with this link, they see all your wagers together in an account of their own, new or old. It is for one person and works once, for 7 days.':
    'Seulement si vous le voulez tous les deux : avec ce lien, la personne voit tous vos paris communs dans son propre compte, nouveau ou existant. Il est pour une seule personne et fonctionne une fois, pendant 7 jours.',
  'No mail to {email}: {problem}': 'Pas d’e-mail à {email} : {problem}',
  'The link for {name} is on its way to {email}.': 'Le lien pour {name} est en route vers {email}.',
  'This is a new link. The old one does not work any more.':
    'Ceci est un nouveau lien. L’ancien ne fonctionne plus.',
  'Did somebody else get the link? Make a new one':
    'Quelqu’un d’autre a reçu le lien ? Crées-en un nouveau',
  'We send a link with which {name} can join later. You can also send it yourself, or leave it.':
    'Nous envoyons un lien avec lequel {name} pourra participer avec un compte plus tard. Tu peux aussi l’envoyer toi-même, ou laisser tomber.',
  'Get no more invitations by mail?': 'Ne plus recevoir d’invitations par e-mail ?',
  'Then nobody can have an invitation sent to your address from here, whoever it is. Your friends can still send you a link themselves.':
    'Personne ne pourra alors faire envoyer une invitation à ton adresse depuis ici, qui que ce soit. Tes amis pourront toujours t’envoyer un lien eux-mêmes.',
  'No more invitations by mail': 'Plus d’invitations par e-mail',
  'Nobody can have an invitation sent to your address from here any more.':
    'Personne ne peut plus faire envoyer une invitation à ton adresse depuis ici.',
  'How does {name} answer?': 'Comment {name} répond ?',
  'Answer on this device': 'Répondre sur cet appareil',
  'Invite {name} to the app': 'Inviter {name} dans l’application',
  'Create wager': 'Créer le pari',
  '{name} is chosen.': 'Tu as choisi {name}.',
  '{name} logs in with the link and answers alone. The wager waits until then. You get the link to copy when it is saved.':
    '{name} se connecte avec le lien et répond de son côté. Le pari attend jusque-là. Tu reçois le lien à copier après l’enregistrement.',
  'We send the link there. You can also send it yourself.':
    'Nous y envoyons le lien. Tu peux aussi l’envoyer toi-même.',
  'A link is on its way to {emails}.': 'Un lien est en route vers {emails}.',
  'More about this': 'En savoir plus',
  'What happens then?': 'Que se passe-t-il ensuite ?',
  'The group then sees everything in this wager: numbers, notes, result and payments.':
    'Le groupe voit alors tout dans ce pari : nombres, notes, résultat et paiements.',
  '{group} then does not see this wager any more.': '{group} ne voit alors plus ce pari.',
  'It also stops seeing the numbers that people in this wager share with it themselves, and sees that each of them has withdrawn a prediction.':
    'Il ne voit plus non plus les nombres que les personnes de ce pari partagent elles-mêmes avec lui, et voit que chacune a retiré une prédiction.',
  'Public link': 'Lien public',
  'Public link proposed': 'Lien public proposé',
  'Anybody with the public link sees your numbers and your note too.':
    'Quiconque a le lien public voit aussi tes nombres et ta note.',
  'Anybody with the public link sees your numbers too, but not your note.':
    'Quiconque a le lien public voit aussi tes nombres, mais pas ta note.',
  'Since {time}, anybody with this link can read it, with the notes.':
    'Depuis {time}, quiconque a ce lien peut le lire, avec les notes.',
  'Since {time}, anybody with this link can read it, without the notes.':
    'Depuis {time}, quiconque a ce lien peut le lire, sans les notes.',
  'It ends if somebody else with an account comes to take part.':
    'Il prend fin si une autre personne avec un compte vient participer.',
  everybody: 'tout le monde',
  'End the link': 'Mettre fin au lien',
  'Hide the notes': 'Masquer les notes',
  'Show the notes': 'Montrer les notes',
  'None. With one, people without an account can read this.':
    'Aucun. Avec un lien, des personnes sans compte peuvent lire ceci.',
  'Make a public link': 'Créer un lien public',
  'Change the public link': 'Modifier le lien public',
  'Make the link': 'Créer le lien',
  'There can be one once the wager has started.':
    'Il peut y en avoir un dès que le pari a commencé.',
  'End the link?': 'Mettre fin au lien ?',
  'The old link stops working for everybody who has it. You get a new one to send.':
    'L’ancien lien cesse de fonctionner pour tous ceux qui l’ont. Tu en reçois un nouveau à envoyer.',
  'The link stops working for everybody who has it.':
    'Le lien cesse de fonctionner pour tous ceux qui l’ont.',
  'For a new one, all have to agree again.':
    'Pour un nouveau, il faut de nouveau l’accord de tout le monde.',
  'End it': 'Y mettre fin',
  'You can only make a link with one.': 'Tu ne peux créer un lien qu’avec une connexion.',
  'Whoever has the link can read this without an account. It is in no list, and nobody can guess it.':
    'Quiconque a le lien peut lire ceci sans compte. Il n’est dans aucune liste, et personne ne peut le deviner.',
  '{names} have to say yes within 7 days. Silence is no yes. After that, each of you can end the link at any time.':
    'Il faut un oui de {names} dans les 7 jours. Le silence n’est pas un oui. Ensuite, chacun de vous peut mettre fin au lien à tout moment.',
  'Guests cannot agree here: ask them whether they mind.':
    'Les invités ne peuvent pas donner leur accord ici : demande-leur si cela les dérange.',
  'What can be read': 'Ce qu’on peut lire',
  'Show the notes too': 'Montrer aussi les notes',
  'Somebody who takes part has replaced or ended it, or somebody new takes part. Ask whoever sent it to you for a new one.':
    'Une personne qui participe l’a remplacé ou y a mis fin, ou quelqu’un de nouveau participe. Demandes-en un nouveau à qui te l’a envoyé.',
  'Anybody with the link sees it': 'Quiconque a le lien le voit',
  'Groups see it': 'Des groupes le voient',
  'Where you post the link, a chat shows the text, the names and the last numbers at once. It can keep them, also after the link has ended.':
    'Là où tu publies le lien, une messagerie affiche aussitôt le texte, les noms et les derniers nombres. Elle peut les garder, même quand le lien ne marche plus.',
  'Anybody with the public link sees the text and the details too.':
    'Quiconque a le lien public voit aussi le texte et les détails.',
  '{groups} see the text and the details too.': {
    one: '{groups} voit aussi le texte et les détails.',
    other: '{groups} voient aussi le texte et les détails.',
  },
  'You can only read this. The page always shows the present state.':
    'Tu peux seulement lire ceci. La page montre toujours l’état actuel.',
  'What is HowSure?': 'Qu’est-ce que HowSure ?',
  'HowSure is for predictions and friendly wagers on what nobody knows yet.':
    'HowSure sert aux prédictions et aux paris entre amis sur ce que personne ne sait encore.',
  'Each person says how likely each answer is, for example 70%. When the result is known, a score shows who was closer to the truth.':
    'Chaque personne dit à quel point chaque réponse est probable, par exemple 70 %. Quand le résultat est connu, un score montre qui était le plus près de la vérité.',
  'In a wager, those who were closer get something from the others: money, or something for fun such as cookies. To say what you really believe is the best choice.':
    'Dans un pari, ceux qui étaient le plus près reçoivent quelque chose des autres : de l’argent ou quelque chose d’amusant comme des biscuits. Le mieux est de dire ce qu’on croit vraiment.',
  'Short lessons on belief and bets': 'Courtes leçons sur les croyances et les paris',
  'Another result is proposed. It counts when all have agreed.':
    'Un autre résultat est proposé. Il comptera quand tout le monde sera d’accord.',
  'A result is proposed. It counts when all have agreed.':
    'Un résultat est proposé. Il comptera quand tout le monde sera d’accord.',
  'Anybody with the link can then read this wager without an account:':
    'Quiconque a le lien peut alors lire ce pari sans compte :',
  'Each of you can end the link at any time.':
    'Chacun de vous peut mettre fin au lien à tout moment.',
  'The text and the details, the numbers and amounts of everybody in the wager, the result, and who has paid. Always the present state.':
    'Le texte et les détails, les nombres et montants de tout le monde dans le pari, le résultat, et qui a payé. Toujours l’état actuel.',
  'The text and the details, all your numbers with their times, also those that you add later, the result and your score. Always the present state.':
    'Le texte et les détails, tous tes nombres avec leurs dates et heures, aussi ceux que tu ajoutes plus tard, le résultat et ton score. Toujours l’état actuel.',
  'The display names, and the names of guests. Whoever has no display name is only “Person 1”. No usernames, pictures or groups.':
    'Les noms affichés et les noms des invités. Sans nom affiché, on est seulement « Personne 1 ». Pas de noms d’utilisateur, d’images ni de groupes.',
  'Not the numbers that people have written down outside of the wager.':
    'Pas les nombres notés en dehors du pari.',
  'Not the notes.': 'Pas les notes.',
  'The notes too.': 'Les notes aussi.',
  'Whoever has the link can pass it on, and can keep what they have read.':
    'Quiconque a le lien peut le transmettre, et garder ce qu’il a lu.',
  'The public link does not work any more.': 'Le lien public ne fonctionne plus.',
  'The public link is a new one now. The old one does not work any more.':
    'Il y a maintenant un nouveau lien public. L’ancien ne fonctionne plus.',
  'There is a public link now, under “Details”.':
    'Il y a maintenant un lien public, sous « Détails ».',
  'The public link is copied.': 'Le lien public est copié.',
  'The public link shows the notes now.': 'Le lien public montre maintenant les notes.',
  'The public link does not show the notes any more.': 'Le lien public ne montre plus les notes.',
  'There is a link when all have agreed.': 'Il y aura un lien quand tout le monde sera d’accord.',
  'There is no public link: the proposal is over.':
    'Il n’y a pas de lien public : la proposition est terminée.',
  'You propose a public link to this wager': 'Tu proposes un lien public vers ce pari',
  '{name} proposes a public link to this wager': '{name} propose un lien public vers ce pari',
  'It waits for answers. The people and their numbers are here once it has started.':
    'Des réponses manquent encore. Les personnes et leurs nombres seront ici dès que cela aura commencé.',
  'First all have to decide {asked}. After that, you can propose something else, for example another text, or to cancel the wager.':
    'D’abord, tout le monde doit décider {asked}. Ensuite, tu pourras proposer autre chose, par exemple un autre texte ou d’annuler le pari.',
  'While a result is proposed, nobody can propose anything else. If you want that, do not agree, or withdraw the proposal.':
    'Tant qu’un résultat est proposé, personne ne peut proposer autre chose. Si tu le veux, réponds que tu n’es pas d’accord, ou retire la proposition.',
} as const

export default wager
