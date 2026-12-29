/** How to use the app */
const help = {
  Help: 'Aide',
  'Help: {title}': 'Aide : {title}',
  'All help': 'Toute l’aide',
  'How it works': 'Comment ça marche',
  'Choose who takes part, and write down what you do not agree on.':
    'Choisis qui participe, et écris sur quoi vous n’êtes pas d’accord.',
  'Everybody says how likely it is, without seeing the numbers of the others.':
    'Chacun dit à quel point c’est probable, sans voir les nombres des autres.',
  'When you know what happened, resolve it. The app says who pays whom.':
    'Quand tu sais ce qui s’est passé, donne le résultat. L’application dit qui paie qui.',
  'How do I start a wager?': 'Comment commencer un pari ?',
  'Tap the people who take part. A tick shows who is in.':
    'Touche les personnes qui participent. Une coche montre qui en est.',
  'You and others: a wager.': 'Toi et d’autres : un pari.',
  'Only you: a prediction for yourself.': 'Seulement toi : une prédiction pour toi-même.',
  'Only others: a wager between them, which you write down.':
    'Seulement d’autres : un pari entre eux, que tu notes.',
  'Somebody is missing? The seat with the plus finds or adds them.':
    'Il manque quelqu’un ? Le siège avec le plus permet de trouver ou d’ajouter la personne.',
  'Who pays how much?': 'Qui paie combien ?',
  'Everybody says how likely it is, and how much they bet at most. The lowest amount counts for all, so nobody can lose more than they want.':
    'Chacun dit à quel point c’est probable, et combien il mise au plus. Le montant le plus bas vaut pour tout le monde, donc personne ne peut perdre plus qu’il ne veut.',
  'The closer your number is to what happens, the better. The further apart the numbers are, the more is paid.':
    'Plus ton nombre est près de ce qui se passe, mieux c’est. Plus les nombres sont éloignés, plus on paie.',
  'For example: you say {you}%, Ben says {ben}%, and {amount} € are at stake. If it happens, Ben pays you {ifYes} €. If not, you pay Ben {ifNo} €.':
    'Par exemple : tu dis {you} %, Ben dit {ben} %, et {amount} € sont en jeu. Si cela arrive, Ben te paie {ifYes} €. Sinon, tu paies {ifNo} € à Ben.',
  'When do the others see my number?': 'Quand les autres voient-ils mon nombre ?',
  'Only when all have answered. Then the wager starts, and everybody in it sees all numbers and amounts at the same time. So nobody can adapt their number to yours.':
    'Seulement quand tout le monde a répondu. Alors le pari commence, et toutes les personnes qui participent voient tous les nombres et montants en même temps. Personne ne peut donc adapter son nombre au tien.',
  'Until then you can change your answer. After the start it is fixed.':
    'Jusque-là, tu peux changer ta réponse. Après le début, elle est fixée.',
  'What is a guest?': 'Qu’est-ce qu’une personne sans compte ?',
  'Somebody without an account. You type in their name and what they say, or hand them your device. Faces of guests have a dashed edge.':
    'Quelqu’un qui participe sans avoir de compte ici. Tu saisis son nom et ce qu’elle dit, ou tu lui passes ton appareil. Son visage a un bord en pointillé.',
  'Does a guest want to join later? Send them the link from the wager. When they log in with it, their earlier wagers with you come along.':
    'Elle veut avoir un compte plus tard ? Envoie-lui le lien du pari. Quand elle se connecte avec, ses paris précédents avec toi la suivent.',
  'How does a wager end?': 'Comment se termine un pari ?',
  'One of you chooses “Resolve” and says what happened. You do not have to meet for that. With guests only, it counts at once.':
    'L’un de vous choisit « Donner le résultat » et dit ce qui s’est passé. Pas besoin de vous retrouver pour cela. Si les autres n’ont pas de compte, cela compte tout de suite.',
  'Others with an account are asked whether they agree. Whoever does not answer for 7 days agrees. If somebody does not agree, talk about it and propose something else.':
    'On demande aux autres personnes avec un compte si elles sont d’accord. Ne pas répondre pendant 7 jours, c’est être d’accord. Si quelqu’un n’est pas d’accord, parlez-en et proposez autre chose.',
  'Nobody can tell what happened? “No valid result” ends it, and nobody pays.':
    'Personne ne peut dire ce qui s’est passé ? « Pas de résultat valable » y met fin, et personne ne paie.',
  'When does the reminder come?': 'Quand arrive le rappel ?',
  'On the day itself, not after it: you get a mail within about an hour after {time} (12:00 UTC), when the day has begun everywhere on earth. If the result is not known yet, choose a later day, and you are reminded again.':
    'Le jour même, pas après : tu reçois un e-mail environ dans l’heure qui suit {time} (12:00 UTC), quand le jour a commencé partout sur Terre. Si le résultat n’est pas encore connu, choisis un jour plus tard, et tu auras un nouveau rappel.',
  'In a wager, everybody with an account gets one. No mail comes if the result is already there or proposed, if numbers are still missing, or if you choose a day for which that time is over.':
    'Dans un pari, toutes les personnes avec un compte en reçoivent un. Il n’y a pas d’e-mail si le résultat est déjà donné ou proposé, s’il manque encore des nombres, ou si tu choisis un jour pour lequel cette heure est passée.',
  'You can turn these mails off in your {page}. The start page shows in any case what waits for a result, from the beginning of the day.':
    'Tu peux désactiver ces e-mails sur la page {page}. La page d’accueil montre dans tous les cas ce qui attend un résultat, dès le début du jour.',
  'How do we pay each other?': 'Comment se paie-t-on ?',
  'Outside of this app, as you like. {page} shows who owes whom. Whoever gets something marks it as received, then it is done.':
    'En dehors de cette application, comme vous voulez. {page} montre qui doit quoi à qui. La personne qui reçoit quelque chose le marque comme reçu, et c’est réglé.',
  'Can I use it alone?': 'Puis-je l’utiliser tout seul ?',
  'Yes. A prediction is a wager without others and without a stake. Update your number whenever you learn something new, and see later how good you were. You can also turn it into a wager.':
    'Oui. Une prédiction est un pari sans les autres et sans mise. Mets ton nombre à jour quand tu apprends quelque chose, et vois plus tard ce qu’il valait. Tu peux aussi en faire un pari.',
  'Who can see a wager?': 'Qui peut voir un pari ?',
  'The people in it, and the groups that you choose. A group sees the numbers only after the start.':
    'Les personnes qui participent, et les groupes que vous choisissez. Un groupe ne voit les nombres qu’après le début.',
  'You can choose a group only if everybody in the wager belongs to it. A wager never adds anybody to a group.':
    'Tu ne peux choisir un groupe que si toutes les personnes du pari en font partie. Un pari n’ajoute jamais personne à un groupe.',
  'In {page} you make a group, and invite friends in the app or with a link.':
    'Sous {page}, tu crées un groupe et tu invites tes amis dans l’application ou avec un lien.',
  'What does the score say?': 'Que dit le score ?',
  'How far your numbers were from what happened: 0 is perfect, 2 is the worst. Always saying 50% gives 0.5 for a question with two answers. So less than that means that you know something.':
    'À quel point tes nombres étaient loin de ce qui s’est passé : 0 est parfait, 2 est le pire. Toujours dire 50 % donne 0,5 pour une question à deux réponses. Moins que cela veut donc dire que tu sais quelque chose.',
  'One result is mostly luck. After about twenty, the average begins to mean something.':
    'Un seul résultat, c’est surtout de la chance. Après une vingtaine, la moyenne commence à vouloir dire quelque chose.',
  'How do I find an old wager?': 'Comment retrouver un ancien pari ?',
  'With a friend: tap them at the table, and you see what is open and what is over.':
    'Avec un ami : touche-le à la table, et tu vois ce qui est en cours et ce qui est terminé.',
  'Everything else: {page} has it all in one table, with search, filters and statistics. The icon at the top right opens it.':
    'Tout le reste : {page} contient tout dans un tableau, avec recherche, filtres et statistiques. L’icône en haut à droite l’ouvre.',
  'Does it work on all my devices?': 'Est-ce que ça marche sur tous mes appareils ?',
  'Yes, log in with the same email address. Without a connection you can still read, and write down something new. It is sent later.':
    'Oui, connecte-toi avec la même adresse e-mail. Sans connexion, tu peux toujours lire, et noter quelque chose de nouveau. Ce sera envoyé plus tard.',
  'In your {page} you choose keyboard shortcuts, your picture, how days are written, and whether the app starts with the table.':
    'Sur la page {page}, tu choisis les raccourcis clavier, ton image, l’écriture des dates, et si l’application commence par le tableau.',
}
export default help
