/** Account, groups, statistics, payments, login, and saving a wager of the calculator */
const account = {
  // Account
  'Your name is {name} now.': 'Ton nom est maintenant {name}.',
  'You have no name now, only your username.':
    'Tu n’as plus de nom, seulement ton nom d’utilisateur.',
  'Site admin': 'Administration du site',
  'You cannot change something here without it.': 'Sans connexion, tu ne peux rien changer ici.',
  'New accounts': 'Nouveaux comptes',
  'In total': 'Au total',
  'How much the site is used': 'À quel point le site est utilisé',
  '{active} of {accounts} accounts were here in the last 30 days and are still logged in.':
    '{active} comptes sur {accounts} sont passés ici au cours des 30 derniers jours et sont toujours connectés.',
  'Accepted invitations to wagers: {count}': 'Invitations à des paris acceptées : {count}',
  'Accounts in two or more wagers: {count}': 'Comptes dans au moins deux paris : {count}',
  'What was made in each month': 'Ce qui a été créé chaque mois',
  Month: 'Mois',
  'What was deleted does not count any more, also not in earlier months.':
    'Ce qui a été supprimé ne compte plus, même dans les mois précédents.',
  '{username} logs in with {email} now, and is logged out on all devices.':
    '{username} se connecte maintenant avec {email} et est déconnecté sur tous ses appareils.',
  'The notice to the old address has not gone out yet.':
    'L’avis à l’ancienne adresse n’est pas encore parti.',
  'Somebody has lost their mailbox': 'Quelqu’un a perdu sa boîte mail',
  '{username} gets the address {email}.': '{username} reçoit l’adresse {email}.',
  'Whoever has the new address gets the whole account, with all private predictions. First make sure who is asking, and that the address is right: let them write to you from it, and call them.':
    'La personne qui a la nouvelle adresse reçoit tout le compte, avec toutes les prédictions privées. Vérifie d’abord qui le demande, et que l’adresse est juste : demande un message envoyé depuis cette adresse, et appelle la personne.',
  'We send a code to your own address. After the change, the old address gets a notice, if it still works.':
    'Nous envoyons un code à ta propre adresse. Après le changement, l’ancienne adresse reçoit un avis, si elle fonctionne encore.',
  '{username} is an admin of this group now.': '{username} est maintenant admin de ce groupe.',
  'The admins of a group do not answer': 'Les admins d’un groupe ne répondent pas',
  'Make another member an admin. Ask them for the address of the page of the group.':
    'Nomme admin un autre membre. Demande-lui l’adresse de la page du groupe.',
  'Address of the group': 'Adresse du groupe',
  'Username of the member': 'Nom d’utilisateur du membre',
  'Your username is {username} now.': 'Ton nom d’utilisateur est maintenant {username}.',
  'Your address is changed. From now on, the mails to log in go to {address}. Your other devices are logged out.':
    'Ton adresse a changé. Désormais, les e-mails de connexion vont à {address}. Tes autres appareils sont déconnectés.',
  'Delete account': 'Supprimer le compte',
  'You cannot delete the account without it.':
    'Sans connexion, tu ne peux pas supprimer le compte.',
  'You cannot change something here, or log out, without it.':
    'Sans connexion, tu ne peux rien changer ici, ni te déconnecter.',
  'Name, shown instead of your username': 'Nom, affiché à la place de ton nom d’utilisateur',
  'None yet': 'Pas encore',
  'None yet.': 'Pas encore.',
  'Change name': 'Changer le nom',
  Change: 'Changer',
  'Add name': 'Ajouter un nom',
  Add: 'Ajouter',
  'Username, nobody else has the same one': 'Nom d’utilisateur, personne d’autre n’a le même',
  'Change username': 'Changer le nom d’utilisateur',
  'Choose one': 'En choisir un',
  'Email address, only you see it': 'Adresse e-mail, toi seul la vois',
  'Change email address': 'Changer l’adresse e-mail',
  Mails: 'E-mails',
  'Logging out deletes this.': 'Se déconnecter efface ceci.',
  'Your data': 'Tes données',
  'One file with everything that this site has stored about you.':
    'Un fichier avec tout ce que ce site a stocké sur toi.',
  'Send me a mail when the day has come on which I expect a result, one for each prediction or wager':
    'M’envoyer un e-mail le jour où j’attends un résultat, un par prédiction ou pari',
  'You get a mail when a result is expected.': 'Tu reçois un e-mail quand un résultat est attendu.',
  'You get no mails about expected results any more.':
    'Tu ne reçois plus d’e-mails sur les résultats attendus.',
  'Send me a mail when somebody invites me to a wager':
    'M’envoyer un e-mail quand quelqu’un m’invite à un pari',
  'You get a mail when somebody invites you.': 'Tu reçois un e-mail quand quelqu’un t’invite.',
  'You get no mails about invitations any more. Your start page still shows them.':
    'Tu ne reçois plus d’e-mails sur les invitations. Ta page d’accueil les montre toujours.',
  'Send me a mail when somebody proposes the result of a wager in which I take part, another text for it or who sees it, and a reminder if I do not answer':
    'M’envoyer un e-mail quand quelqu’un propose le résultat d’un pari auquel je participe, un autre texte ou qui le voit, et un rappel si je ne réponds pas',
  'You get a mail when somebody proposes a result or asks something else about a wager.':
    'Tu reçois un e-mail quand quelqu’un propose un résultat ou pose une autre question sur un pari.',
  'You get no mails about results and other questions any more. Your start page still shows them. If you do not answer for 7 days, that can count as a yes.':
    'Tu ne reçois plus d’e-mails sur les résultats et les autres questions. Ta page d’accueil les montre toujours. Si tu ne réponds pas pendant 7 jours, cela peut compter comme un oui.',

  // Blocked people
  'Say whom you want to block.': 'Dis qui tu veux bloquer.',
  '{username} is blocked.': 'Tu as bloqué {username}.',
  '{username} is not blocked any more.': 'Tu ne bloques plus {username}.',
  'Blocked people': 'Personnes bloquées',
  'Their invitations do not appear on your start page, and you get no mails about them. They do not notice. Wagers that you have together go on as before, also with mails and notifications, and a link that they send you still works.':
    'Leurs invitations n’apparaissent pas sur ta page d’accueil, et tu ne reçois pas d’e-mails à leur sujet. Ces personnes ne le remarquent pas. Vos paris communs continuent comme avant, aussi avec des e-mails et des notifications, et un lien qu’elles t’envoient fonctionne toujours.',
  'You have blocked nobody.': 'Tu n’as bloqué personne.',
  Blocked: 'Bloquées',
  'Unblock {username}': 'Débloquer {username}',
  Unblock: 'Débloquer',
  'Username to block': 'Nom d’utilisateur à bloquer',

  // Statistics
  'Do things happen as often as you say?':
    'Les choses arrivent-elles aussi souvent que tu le dis ?',
  'Do things happen as often as {name} says?':
    'Les choses arrivent-elles aussi souvent que le dit {name} ?',
  'Does {name} get better?': '{name} s’améliore ?',
  'The numbers are spread out too much to tell yet. This needs at least three results with similar numbers.':
    'Les nombres sont trop dispersés pour le dire. Il faut au moins trois résultats avec des nombres proches.',
  'On the line, things called 70% likely happened 70% of the time. Below it, they happened less often than that, above it more often.':
    'Sur la ligne, ce qui était dit à 70 % est arrivé dans 70 % des cas. En dessous, c’est arrivé moins souvent, au-dessus plus souvent.',
  'What was said against what happened. The table below has the same numbers.':
    'Ce qui était dit face à ce qui s’est passé. Le tableau ci-dessous contient les mêmes nombres.',
  Said: 'Dit',
  'It happened': 'C’est arrivé',
  'What was said against what happened': 'Ce qui était dit face à ce qui s’est passé',
  'On average': 'En moyenne',
  Happened: 'Arrivé',
  'With two outcomes, “Yes 8%” counts as “No 92%”.':
    'Avec deux options, « Oui 8 % » compte comme « Non 92 % ».',
  'If you changed your mind, each number counts for as long as you kept it.':
    'Si tu as changé d’avis, chaque nombre compte pour le temps où tu l’as gardé.',
  'Groups with fewer than 3 results are left out.':
    'Les groupes de moins de 3 résultats ne sont pas affichés.',
  'Do you get better?': 'T’améliores-tu ?',
  'The higher, the better: 0 is perfect. The results are in the order in which they were known.':
    'Plus c’est haut, mieux c’est : 0 est parfait. Les résultats sont dans l’ordre où ils ont été connus.',
  'The scores, one result after the other. The table with the same wagers and predictions has the numbers.':
    'Les scores, un résultat après l’autre. Le tableau avec les mêmes paris et prédictions contient les nombres.',
  '{claim}{day} · average {value}': '{claim}{day} · moyenne {value}',
  'one result': 'un résultat',
  'average of the last {WINDOW}': 'moyenne des {WINDOW} derniers',
  'blind guess: {value}': 'au hasard : {value}',
  'Nothing is finished yet. As soon as one of your predictions has a result, you see here how good it was.':
    'Rien n’est encore terminé. Dès qu’une de tes prédictions a un résultat, tu vois ici ce qu’elle valait.',
  'With fewer than {n}, the numbers still say more about luck than about skill.':
    'Avec moins de {n}, les nombres en disent plus sur la chance que sur le talent.',
  'There is no score: these results were known before your first number, or your numbers count in your own copy.':
    'Il n’y a pas de score : ces résultats étaient connus avant ton premier nombre, ou tes nombres comptent dans ta propre copie.',
  'Average score': 'Score moyen',
  'Lead over a blind guess': 'Avance sur le hasard',
  '100% is perfect, 0% is as good as guessing.':
    '100 % est parfait, 0 % ne vaut pas mieux que deviner.',
  'Your favorite happened': 'Ta favorite est arrivée',
  'The favorite happened': 'La favorite est arrivée',
  '{right} of {claims} times. It got {percent} on average.':
    '{right} fois sur {claims}. Elle avait {percent} en moyenne.',
  '{right} of {claims} times. You gave it {percent} on average.':
    '{right} fois sur {claims}. Tu lui donnais {percent} en moyenne.',
  'There never was one: the most likely outcomes were equally likely.':
    'Il n’y en a jamais eu : les options les plus probables étaient à égalité.',
  'Changing your mind': 'Changer d’avis',
  'The scores of your first and of your last numbers, for the {n} claims that you updated.': {
    one: 'Les scores de tes premiers et de tes derniers nombres, pour {n} affirmation que tu as mise à jour.',
    other:
      'Les scores de tes premiers et de tes derniers nombres, pour les {n} affirmations que tu as mises à jour.',
  },
  'Update your numbers when you learn something new. Then you see here whether that helps.':
    'Mets tes nombres à jour quand tu apprends quelque chose. Tu verras ici si cela aide.',
  'The score is the Brier score: 0 is perfect, 2 is the worst.':
    'Le score est le score de Brier : 0 est parfait, 2 est le pire.',
  'In each claim, a number counts for as long as you kept it.':
    'Dans chaque affirmation, un nombre compte pour le temps où tu l’as gardé.',
  'A blind guess gives every outcome the same probability.':
    'Deviner au hasard donne la même probabilité à chaque option.',
  'You are a bit too sure.': 'Tu es un peu trop sûr.',
  '{name} is a bit too sure.': '{name} a un peu trop d’assurance.',
  '{name} could be more sure.': '{name} pourrait avoir plus d’assurance.',
  'You could be more sure.': 'Tu pourrais être plus sûr.',
  'That fits well.': 'C’est bien ajusté.',
  'It made no difference.': 'Cela n’a rien changé.',
  'It helped.': 'Cela a aidé.',
  'It did not help.': 'Cela n’a pas aidé.',
  'Your best calls': 'Tes meilleures prédictions',
  'The best calls': 'Les meilleures prédictions',
  'The biggest surprises': 'Les plus grandes surprises',
  'Your biggest surprises': 'Tes plus grandes surprises',
  'What the wagers brought': 'Ce que les paris ont rapporté',
  'Wins, losses and the balance': 'Gains, pertes et solde',
  Balance: 'Solde',
  Won: 'Gagné',
  Lost: 'Perdu',
  'The same as a blind guess.': 'Pareil que deviner au hasard.',
  'Better than a blind guess, which gets {guess}.':
    'Mieux que deviner au hasard, qui obtient {guess}.',
  'Worse than a blind guess, which gets {guess}.':
    'Moins bien que deviner au hasard, qui obtient {guess}.',

  // Mail address, login and deletion
  'You cannot change the address without it.': 'Sans connexion, tu ne peux pas changer l’adresse.',
  'Checking…': 'Vérification…',
  'Change address': 'Changer l’adresse',
  'Send again or change the address': 'Renvoyer ou changer l’adresse',
  'We send a code to your present address, then one to the new address. Nothing changes until you have entered both here.':
    'Nous envoyons un code à ton adresse actuelle, puis un autre à la nouvelle. Rien ne change tant que tu n’as pas saisi les deux ici.',
  'First the code from your present address. Then we send one to the new address.':
    'D’abord le code de ton adresse actuelle. Ensuite, nous en envoyons un à la nouvelle.',
  'Now the code from your new address.': 'Maintenant le code de ta nouvelle adresse.',
  'New email address': 'Nouvelle adresse e-mail',
  'Send code': 'Envoyer le code',
  'You cannot change the name without it.': 'Sans connexion, tu ne peux pas changer le nom.',
  Code: 'Code',
  'We sent a mail to {address}.': 'Nous avons envoyé un e-mail à {address}.',
  'Enter the 6 digits, or open the link in it.':
    'Saisis les 6 chiffres, ou ouvre le lien qu’il contient.',
  'Enter the 6 digits.': 'Saisis les 6 chiffres.',
  'Enter the 6 digits from the mail.': 'Saisis les 6 chiffres de l’e-mail.',
  'It can take a minute; look in the spam folder too.':
    'Cela peut prendre une minute ; regarde aussi dans les indésirables.',
  'This deletes your username, your email address, and all your predictions and wagers, also those with guests. It happens at once, and nobody can bring them back. A wager that others with an account take part in stays for them, without your name and notes. Your numbers stay in it if it has started. Backups of this site can hold them for some time longer. So can your other devices, until you log out there.':
    'Ceci supprime ton nom d’utilisateur, ton adresse e-mail et tous tes paris et prédictions, aussi ceux avec des personnes sans compte. C’est immédiat, et personne ne peut les récupérer. Un pari auquel participent d’autres personnes avec un compte reste pour elles, sans ton nom ni tes notes. Tes nombres y restent s’il a commencé. Les sauvegardes de ce site peuvent les contenir encore un certain temps. Tes autres appareils aussi, jusqu’à ce que tu t’y déconnectes.',
  'Your groups go on without you. If you are the only admin of one, whoever has been in it for the longest time becomes admin. A group with nobody else is deleted.':
    'Tes groupes continuent sans toi. Si tu es seul admin d’un groupe, la personne qui en fait partie depuis le plus longtemps le devient. Un groupe sans personne d’autre est supprimé.',
  'You can make a new account with the same address. But nobody can take your username again, not even you, so that nobody is mistaken for you.':
    'Tu peux créer un nouveau compte avec la même adresse. Mais personne ne peut reprendre ton nom d’utilisateur, pas même toi, pour que personne ne soit pris pour toi.',
  'This goes too.': 'Ceci disparaît aussi.',
  'Do you want to keep a copy? Download it first.':
    'Veux-tu garder une copie ? Télécharge-la d’abord.',
  'To go on, you need a code that we send to your address.':
    'Pour continuer, il te faut un code que nous envoyons à ton adresse.',
  'Deleting…': 'Suppression…',
  'Delete my account': 'Supprimer mon compte',
  'Send again': 'Renvoyer',
  'Send me a code': 'M’envoyer un code',
  'Preparing…': 'Préparation…',
  'Download everything': 'Tout télécharger',
  'Log out on all devices': 'Se déconnecter sur tous les appareils',
  'You cannot log in without it.':
    'Sans connexion à Internet, tu ne peux pas te connecter à ton compte.',
  'We send you a mail with a code. You need no password. If you have no account yet, this creates one: see what it stores and {link}.':
    'Nous t’envoyons un e-mail avec un code. Pas besoin de mot de passe. Si tu n’as pas encore de compte, cela en crée un : vois ce qu’il stocke et {link}.',
  'who can read it': 'qui peut le lire',
  'Send mail': 'Envoyer l’e-mail',
  'Enter the code of the last mail': 'Saisir le code du dernier e-mail',
  'Look into your mail': 'Regarde tes e-mails',
  'Your wager is only in this browser: to save it, log in here, not on another device.':
    'Ton pari n’est que dans ce navigateur : pour l’enregistrer, connecte-toi ici, pas sur un autre appareil.',
  'Your prediction is only in this browser: to save it, log in here, not on another device.':
    'Ta prédiction n’est que dans ce navigateur : pour l’enregistrer, connecte-toi ici, pas sur un autre appareil.',
  'Your result is only in this browser: to save it, log in here, not on another device.':
    'Ton résultat n’est que dans ce navigateur : pour l’enregistrer, connecte-toi ici, pas sur un autre appareil.',
  'You opened the link from your mail.': 'Tu as ouvert le lien de ton e-mail.',
  'Checking the link…': 'Vérification du lien…',
  'You are logged in as {username} now.': 'Tu es maintenant connecté en tant que {username}.',
  'Log in as {email}': 'Se connecter en tant que {email}',
  'You are logged in as {email}. You do not want an account? {link}':
    'Tu es connecté en tant que {email}. Tu ne veux pas de compte ? {link}',
  'Log out or delete the account': 'Se déconnecter ou supprimer le compte',
  '3 to 20 characters: a-z, 0-9, - and _. Nobody else has the same one. Other people never see your email address.':
    'De 3 à 20 caractères : a-z, 0-9, - et _. Personne d’autre n’a le même. Les autres ne voient jamais ton adresse e-mail.',
  'Nobody can take “{replaces}” again after a change, not even you. So nobody is mistaken for you.':
    'Après un changement, personne ne peut reprendre « {replaces} », pas même toi. Ainsi, personne n’est pris pour toi.',
  'You can change it later.': 'Tu pourras le changer plus tard.',
  'Your name': 'Ton nom',
  'What your friends call you, such as Bob. It shows instead of your username, and others can have the same one.':
    'Comme tes amis t’appellent, par exemple Bob. Il s’affiche à la place de ton nom d’utilisateur, et d’autres peuvent avoir le même.',
  'The account has changed in the meantime.': 'Le compte a changé entre-temps.',

  // Links in mails that turn them off
  'Turn off reminders?': 'Désactiver les rappels ?',
  'You get a mail when the day has come on which you expect a result. Without these mails, your start page still shows what waits for you.':
    'Tu reçois un e-mail le jour où tu attends un résultat. Sans ces e-mails, ta page d’accueil montre toujours ce qui t’attend.',
  'Reminders are off': 'Les rappels sont désactivés',
  'You get no more mails about expected results.':
    'Tu ne reçois plus d’e-mails sur les résultats attendus.',
  'Turn off mails about invitations?': 'Désactiver les e-mails sur les invitations ?',
  'You get a mail when somebody invites you to a wager or a group. Without these mails, your start page still shows them.':
    'Tu reçois un e-mail quand quelqu’un t’invite à un pari ou dans un groupe. Sans ces e-mails, ta page d’accueil les montre toujours.',
  'Mails about invitations are off': 'Les e-mails sur les invitations sont désactivés',
  'You get no more mails about invitations. Your start page still shows them.':
    'Tu ne reçois plus d’e-mails sur les invitations. Ta page d’accueil les montre toujours.',
  'Turn off mails about results and other questions?':
    'Désactiver les e-mails sur les résultats et les autres questions ?',
  'You get a mail when somebody proposes the result of a wager in which you take part, another text for it or who sees it, and a reminder if you do not answer. Without these mails, your start page still shows them. If you do not answer for 7 days, that can count as a yes.':
    'Tu reçois un e-mail quand quelqu’un propose le résultat d’un pari auquel tu participes, un autre texte ou qui le voit, et un rappel si tu ne réponds pas. Sans ces e-mails, ta page d’accueil le montre toujours. Si tu ne réponds pas pendant 7 jours, cela peut compter comme un oui.',
  'Mails about results and other questions are off':
    'Les e-mails sur les résultats et les autres questions sont désactivés',
  'You get no more mails about results and other questions. Look at your start page from time to time: if you do not answer for 7 days, that can count as a yes.':
    'Tu ne reçois plus d’e-mails sur les résultats et les autres questions. Regarde ta page d’accueil de temps en temps : si tu ne réponds pas pendant 7 jours, cela peut compter comme un oui.',
  'You can turn the mails on again on your {accountPage}.':
    'Tu peux réactiver les e-mails sur la {accountPage}.',
  'Turning off…': 'Désactivation…',
  'Turn off': 'Désactiver',
  'A part of the link is missing.': 'Il manque une partie du lien.',
  'You can also turn them off on your {accountPage}.':
    'Tu peux aussi les désactiver sur la {accountPage}.',
  'account page': 'page de ton compte',

  // Shortcuts and lists
  'Next in the list': 'Suivant dans la liste',
  'Previous in the list': 'Précédent dans la liste',
  'Resolve the chosen one': 'Donner le résultat de l’élément choisi',
  'Open ones': 'Ceux en cours',
  'Those whose result is due': 'Ceux dont le résultat est à donner',
  'Finished ones': 'Ceux qui sont terminés',
  'Only predictions': 'Seulement les prédictions',
  'Only wagers': 'Seulement les paris',
  'Next field': 'Champ suivant',
  Ctrl: 'Ctrl',
  'Save, from any field': 'Enregistrer, depuis n’importe quel champ',
  'Change the number': 'Changer le nombre',
  Esc: 'Échap',
  'Leave the field, for the other shortcuts': 'Quitter le champ, pour les autres raccourcis',
  'New wager or prediction': 'Nouveau pari ou nouvelle prédiction',
  'Go to Home': 'Aller à l’accueil',
  'Go to the table with everything': 'Aller au tableau complet',
  'Go to my groups': 'Aller à mes groupes',
  'Go to my statistics': 'Aller à mes statistiques',
  'Go to open payments': 'Aller aux paiements en attente',
  'Go to my account': 'Aller à mon compte',
  'Show this help': 'Afficher cette aide',
  'On this page': 'Sur cette page',
  'In forms': 'Dans les formulaires',
  Everywhere: 'Partout',
  'Single keys do nothing while you type in a field.':
    'Les touches seules ne font rien pendant que tu écris dans un champ.',
  'You can turn them off under “Account”.': 'Tu peux les désactiver sous « Compte ».',
  'They are off: turn them on under “Account”.':
    'Ils sont désactivés : active-les sous « Compte ».',
  'Open or close the form': 'Ouvrir ou fermer le formulaire',

  // People in the forms
  'People of earlier wagers': 'Personnes des paris précédents',
  'How sure is {name}?': 'Quelle est la certitude de {name} ?',
  '{name} does not take part.': '{name} ne participe pas.',
  '{name}: does not take part': '{name} : ne participe pas',
  '{name}: takes part': '{name} : participe',
  'Does not take part': 'Ne participe pas',
  'Takes part': 'Participe',
  '{name} bets at most': '{name} mise au plus',
  'New people': 'Nouvelles personnes',
  'Person {value}': 'Personne {value}',
  'Name of the new person': 'Nom de la nouvelle personne',
  'How sure are they?': 'Quelle est sa certitude ?',
  '+ Another person': '+ Une autre personne',

  // Groups
  'The group is there. Now you can invite people.':
    'Le groupe est créé. Tu peux maintenant inviter des gens.',
  'You are in the group now.': 'Tu es maintenant dans le groupe.',
  'You are in this group already.': 'Tu es déjà dans ce groupe.',
  'You have left the group.': 'Tu as quitté le groupe.',
  'The group is deleted.': 'Le groupe est supprimé.',
  'The link of a group works for 7 days, and one that is for you alone works once. This one is too old or was used, or an admin has ended it, or a part of it is missing.':
    'Le lien d’un groupe fonctionne 7 jours, et un lien pour toi seul fonctionne une fois. Celui-ci est trop ancien ou a déjà servi, ou un admin l’a arrêté, ou il en manque une partie.',
  'Ask an admin of the group for a new one if you want to join.':
    'Demandes-en un nouveau à un admin du groupe si tu veux le rejoindre.',
  'You are invited to a group': 'On t’invite dans un groupe',
  'On this site, people write down how likely they think something is, and bet on it with their friends.':
    'Sur ce site, on note à quel point une chose paraît probable, et on parie dessus entre amis.',
  'You see which group it is, and who is in it, after you have logged in.':
    'Tu verras de quel groupe il s’agit, et qui en fait partie, après la connexion.',
  'You are invited to the group “{name}”': 'On t’invite dans le groupe « {name} »',
  'You can only join with one.': 'Tu ne peux le rejoindre qu’avec une connexion.',
  'Who is in it': 'Qui en fait partie',
  Members: 'Membres',
  'Everybody in the group, now and later, can see your name and username: {name}. You can leave at any time.':
    'Toutes les personnes du groupe, maintenant et plus tard, peuvent voir ton nom et ton nom d’utilisateur : {name}. Tu peux le quitter à tout moment.',
  'Joining…': 'Un instant, tu rejoins le groupe…',
  'Join the group': 'Rejoindre le groupe',
  'If you do not want to join, there is nothing to do.':
    'Si tu ne veux pas le rejoindre, tu n’as rien à faire.',
  'Name of the group': 'Nom du groupe',
  'There is no such group, or you are not in it. {link}.':
    'Ce groupe n’existe pas, ou tu n’en fais pas partie. {link}.',
  'Go to your groups': 'Aller à tes groupes',
  'The group has a new name.': 'Le groupe a un nouveau nom.',
  'You cannot change the group without it.': 'Sans connexion, tu ne peux pas changer le groupe.',
  'Parts of the group': 'Parties du groupe',
  Shared: 'Partagé',
  Rankings: 'Classements',
  'Rename the group': 'Renommer le groupe',
  'Only an admin can invite people to this group.':
    'Seul un admin peut inviter des gens dans ce groupe.',
  'There is a new link. Send it to the people whom you want in the group.':
    'Il y a un nouveau lien. Envoie-le aux personnes que tu veux dans le groupe.',
  'Invite with a link': 'Inviter avec un lien',
  'Invite friends': 'Inviter des amis',
  'Whom do you want in the group?': 'Qui veux-tu dans le groupe ?',
  'With a username, they see the invitation in the app. For everybody else there is a link: it is for one person and works once.':
    'Avec un nom d’utilisateur, la personne voit l’invitation dans l’application. Pour les autres, il y a un lien : il est pour une seule personne et fonctionne une fois.',
  'The link for {name} is below. Send it to them.':
    'Le lien pour {name} est ci-dessous. Envoie-le à cette personne.',
  '{name} is not invited any more.': '{name} n’a plus d’invitation.',
  Invited: 'Invités',
  'Invited until {time}': 'Invitation jusqu’au {time}',
  'Has not joined': 'N’a pas rejoint le groupe',
  'You have answered it, or it was withdrawn or is older than 7 days, or you have blocked whoever has sent it. Perhaps the group is gone.':
    'Tu y as répondu, ou elle a été retirée ou a plus de 7 jours, ou tu as bloqué la personne qui l’a envoyée. Peut-être que le groupe n’existe plus.',
  'Do not join': 'Ne pas rejoindre',
  'Do not join?': 'Ne pas rejoindre ?',
  'The admins of the group see that you have not joined. The invitation ends.':
    'Les admins du groupe voient que tu ne l’as pas rejoint. L’invitation prend fin.',
  'You have not joined the group': 'Tu n’as pas rejoint le groupe',
  'If you change your mind, ask for a new invitation. {link}':
    'Si tu changes d’avis, demande une nouvelle invitation. {link}',
  'The link works for several people until {time}. Whoever has it can join.':
    'Le lien fonctionne pour plusieurs personnes jusqu’au {time}. Toute personne qui l’a peut rejoindre le groupe.',
  'Replacing…': 'Remplacement…',
  'Replace the link': 'Remplacer le lien',
  'Everybody with the link can join, for 7 days. There is none at the moment.':
    'Toute personne qui a le lien peut rejoindre le groupe, pendant 7 jours. Il n’y en a pas pour l’instant.',
  'Replace the link?': 'Remplacer le lien ?',
  'You get a new one for 7 days. The present link does not work any more.':
    'Tu en reçois un nouveau pour 7 jours. Le lien actuel ne fonctionne plus.',
  Replace: 'Remplacer',
  '{fullName} is an admin now.': '{fullName} est maintenant admin.',
  '{fullName} is not in the group any more.': '{fullName} n’est plus dans le groupe.',
  Admin: 'Admin',
  'Make {fullName} an admin': 'Nommer {fullName} admin',
  'Make admin': 'Nommer admin',
  'Remove {fullName}': 'Retirer {fullName}',
  Remove: 'Retirer',
  'Make {name} an admin?': 'Nommer {name} admin ?',
  'Admins rename the group, invite and remove people, also you, and make others admin. You cannot take this back, only remove the person.':
    'Les admins renomment le groupe, invitent et retirent des personnes, toi aussi, et nomment d’autres admins. Tu ne peux pas revenir en arrière, seulement retirer la personne.',
  'Remove {name}?': 'Retirer {name} ?',
  'They do not see the group any more, and find out when they look for it. The group does not see any more what they have shared.':
    'Cette personne ne voit plus le groupe, et s’en aperçoit en le cherchant. Le groupe ne voit plus ce qu’elle a partagé.',
  'The link ends too, or they could come back with it. For others, make a new one.':
    'Le lien prend fin aussi, sinon il permettrait de revenir. Pour d’autres personnes, crées-en un nouveau.',
  'Leaving…': 'Départ…',
  'Leave the group': 'Quitter le groupe',
  'Leave {name}?': 'Quitter {name} ?',
  'Leave and delete': 'Quitter et supprimer',
  'You cannot make a group without it.': 'Sans connexion, tu ne peux pas créer de groupe.',
  'You are in no group yet.': 'Tu n’es encore dans aucun groupe.',
  'You are an admin.': 'Tu es admin.',
  'Then you invite friends in the app, and others with a link. To join a group of somebody else, ask them for an invitation.':
    'Ensuite, tu invites tes amis dans l’application, et d’autres personnes avec un lien. Pour rejoindre le groupe de quelqu’un d’autre, demande-lui une invitation.',
  'Create group': 'Créer le groupe',
  'The group needs a name.': 'Le groupe a besoin d’un nom.',
  'In a group, people show each other their predictions and wagers, and compare how good they are. The others see only what is shared with the group.':
    'Dans un groupe, on se montre ses prédictions et ses paris, et on compare ce qu’ils valent. Les autres ne voient que ce qui est partagé avec le groupe.',
  'Nobody else is in it. The group is deleted, and nobody can bring it back.':
    'Personne d’autre n’en fait partie. Le groupe est supprimé, et personne ne peut le récupérer.',
  'The others do not see any more what you have shared.':
    'Les autres ne voient plus ce que tu as partagé.',
  '{name}, who has been in it for the longest time, becomes admin.':
    '{name}, qui en fait partie depuis le plus longtemps, devient admin.',
  '{name} becomes admin.': '{name} devient admin.',
  'You do not see the group any more, and need a link or an invitation to come back.':
    'Tu ne vois plus le groupe, et il te faut un lien ou une invitation pour revenir.',
  'The rankings need a connection.': 'Les classements ont besoin d’une connexion.',
  'This year ({year})': 'Cette année ({year})',
  'How much better somebody’s Brier score is than the average of the others in the same wager. More is better, and 0 is as good as the others. Guests do not count.':
    'De combien le score de Brier d’une personne est meilleur que la moyenne des autres dans le même pari. Plus, c’est mieux, et 0 vaut autant que les autres. Les personnes sans compte ne comptent pas.',
  'The average Brier score: 0 is perfect, 2 is the worst, so less is better. People set most of these results alone. Numbers that somebody shares from a wager count too.':
    'Le score de Brier moyen : 0 est parfait, 2 est le pire, donc moins, c’est mieux. La plupart de ces résultats sont fixés par une seule personne. Les nombres d’un pari que quelqu’un partage comptent aussi.',
  'A wager or prediction counts if it was shared with the group before its result was known.':
    'Un pari ou une prédiction compte si le partage avec le groupe a eu lieu avant que le résultat soit connu.',
  '{children} A place needs at least {minimum} {things}, as fewer say more about luck.':
    '{children} Pour un classement, il faut au moins {minimum} {things}, car avec moins, c’est surtout la chance qui parle.',
  wagers: 'paris',
  predictions: 'prédictions',
  Place: 'Rang',
  Score: 'Score',
  '{count} of {minimum}': '{count} sur {minimum}',

  // Invitations
  'This invitation does not work any more': 'Cette invitation ne fonctionne plus',
  'You have answered it, or it was withdrawn or is older than 7 days, or you have blocked whoever has sent it. Perhaps the wager has started already.':
    'Tu y as répondu, ou elle a été retirée ou a plus de 7 jours, ou tu as bloqué la personne qui l’a envoyée. Peut-être que le pari a déjà commencé.',
  'Each link is for one person, works once and for 7 days. This one was used, is too old, or was withdrawn. Perhaps the wager has started already, or a part of the link is missing.':
    'Chaque lien est pour une personne, fonctionne une fois et pendant 7 jours. Celui-ci a servi, est trop ancien ou a été retiré. Peut-être que le pari a déjà commencé, ou qu’il manque une partie du lien.',
  'Ask for a new link if you want to take part.': 'Demande un nouveau lien si tu veux participer.',
  'Your numbers are not saved. You had typed:':
    'Tes nombres ne sont pas enregistrés. Tu avais écrit :',
  'You do not take part': 'Tu ne participes pas',
  'If you change your mind, ask for a new link. {link}':
    'Si tu changes d’avis, demande un nouveau lien. {link}',
  '{username} is blocked': 'Tu as bloqué {username}',
  'You do not take part. {username} does not notice that you have blocked them. You can undo it on your {link}. {link2}':
    'Tu ne participes pas. {username} ne remarque pas le blocage. Tu peux revenir en arrière sur la {link}. {link2}',
  'This link is for somebody else': 'Ce lien est pour quelqu’un d’autre',
  'You take part already': 'Tu participes déjà',
  'You have made this invitation. Send the link to the person whom you want to invite.':
    'C’est toi qui as créé cette invitation. Envoie le lien à la personne que tu veux inviter.',
  'Each person needs a link of their own.': 'Chaque personne a besoin de son propre lien.',
  'This is what you typed here last. Compare it with your numbers in the wager:':
    'Voici ce que tu as écrit ici en dernier. Compare-le avec tes nombres dans le pari :',
  'Up to {amount}': 'Jusqu’à {amount}',
  'Waiting for {names}': 'En attente de {names}',
  'Nobody is missing': 'Il ne manque personne',
  'All numbers stay hidden until everybody is ready.':
    'Tous les nombres restent masqués jusqu’à ce que tout le monde soit prêt.',
  'Nobody sees the numbers, amounts and notes of the others before the start.':
    'Personne ne voit les nombres, montants et notes des autres avant le début.',
  'You can change your own numbers until then. New private numbers are possible again after the start, so that nobody takes them for the answer.':
    'Jusque-là, tu peux changer tes propres nombres. De nouveaux nombres privés sont possibles après le début, pour que personne ne les prenne pour ta réponse.',
  'Your last numbers are not sent yet. Until they are, you cannot start the wager or withdraw an invitation, as it would start with the old ones.':
    'Tes derniers nombres ne sont pas encore envoyés. En attendant, tu ne peux ni commencer le pari ni retirer une invitation, car il commencerait avec les anciens.',
  'Withdraw the wager': 'Retirer le pari',
  'Ready, numbers hidden': 'Prêt, nombres masqués',
  'Bets up to {amount}': 'Mise jusqu’à {amount}',
  'Ready. Only you see this.': 'Prêt. Toi seul vois ceci.',
  'Ready. Only you see this, as you have typed it.':
    'Prêt. Toi seul vois ceci, car c’est toi qui l’as saisi.',
  'No numbers yet': 'Pas encore de nombres',
  'Not taking part': 'Ne participe pas',
  'The link works until {time}.': 'Le lien fonctionne jusqu’au {time}.',
  'You see the link when there is a connection.':
    'Tu verras le lien quand il y aura une connexion.',
  'New invitation link for {label}': 'Nouveau lien d’invitation pour {label}',
  'New invitation link': 'Nouveau lien d’invitation',
  'Withdraw the invitation of {label}': 'Retirer l’invitation de {label}',
  'Start a new one': 'En commencer une nouvelle',

  // Payments
  'It may be marked as received.': 'C’est peut-être marqué comme reçu.',
  'It may still be marked as received.': 'C’est peut-être encore marqué comme reçu.',
  '1 of {length} payments may be marked as received.':
    '1 paiement sur {length} est peut-être marqué comme reçu.',
  'Marked: at least {done} of {all} payments.': 'Marqués : au moins {done} paiements sur {all}.',
  'Marked: {done} of {all} payments.': 'Marqués : {done} paiements sur {all}.',
  'Still marked: at most {done} of {all} payments.':
    'Encore marqués : au plus {done} paiements sur {all}.',
  'Still marked: {done} of {all} payments.': 'Encore marqués : {done} paiements sur {all}.',
  'What wagers with a result have left to pay. You pay each other outside of this site.':
    'Ce qu’il reste à payer pour les paris avec un résultat. Vous vous payez entre vous, en dehors de ce site.',
  'You need a connection to mark a payment.': 'Il te faut une connexion pour marquer un paiement.',
  'Undone: not marked as received any more.': 'Annulé : ce n’est plus marqué comme reçu.',
  Undo: 'Annuler',
  'No payment is open. After the result of a wager, you see here who pays whom.':
    'Aucun paiement en attente. Après le résultat d’un pari, tu vois ici qui paie qui.',
  'You owe': 'Tu dois',
  'Have you paid? Then you are done: whoever gets it confirms it here. For somebody without an account, whoever has made the wager does it.':
    'Tu as payé ? Alors c’est fini pour toi : la personne qui reçoit le confirme ici. Pour une personne sans compte, c’est celle qui a créé le pari qui le fait.',
  'Have you paid? Then you are done: whoever gets it confirms it here.':
    'Tu as payé ? Alors c’est fini pour toi : la personne qui reçoit le confirme ici.',
  'You get': 'Tu reçois',
  'Mark what you have received. The others see that they have paid.':
    'Marque ce que tu as reçu. Les autres voient que leur paiement est arrivé.',
  'Between others': 'Entre d’autres personnes',
  'Whoever gets these has no account. You have made the wager, so you mark what has arrived.':
    'La personne qui reçoit ceci n’a pas de compte. Tu as créé le pari, c’est donc toi qui marques ce qui est arrivé.',
  'Marked: {paysInWords} {amount}.': 'Marqué : {paysInWords} {amount}.',
  'Marked: {paysInWords} {total}.': 'Marqué : {paysInWords} {total}.',
  'All {value}: {transferInWords}': 'Tout, {value} : {transferInWords}',
  'All {value}': 'Tout, {value}',
  '{amount} from {name}': '{amount} de {name}',
  '{amount} to {name}': '{amount} à {name}',
  '{amount} from {name} to {name2}': '{amount} de {name} à {name2}',
  Paid: 'Payé',
  Received: 'Reçu',
  '{name} (without an account)': '{name} (sans compte)',

  // Saving a wager of the calculator
  'Not saved, only in this link': 'Pas enregistré, seulement dans ce lien',
  'Log in to save it': 'Connecte-toi pour l’enregistrer',
  'There is no wager in this link. {link}': 'Il n’y a pas de pari dans ce lien. {link}',
  'Nothing can be saved now. The address of this page holds the whole wager: you can come back later.':
    'Rien ne peut être enregistré pour l’instant. L’adresse de cette page contient tout le pari : tu peux revenir plus tard.',
  'This wager cannot be saved yet:': 'Ce pari ne peut pas encore être enregistré :',
  'Change it in the calculator': 'Le changer dans le calculateur',
  'Which one are you?': 'Qui es-tu ?',
  'The others become guests: they need no account, and you say what happened.':
    'Les autres participent sans compte : inutile d’en avoir un, et c’est toi qui dis ce qui s’est passé.',
  'None of them': 'Aucune de ces personnes',
  'I only write down a wager of others. It does not count in my statistics.':
    'Je note seulement un pari d’autres personnes. Il ne compte pas dans mes statistiques.',
  'The guests': 'Les invités',
  'The result {name} is saved too.': 'Le résultat {name} est enregistré aussi.',
  'The others': 'Les autres',
  'Who is {name}?': 'Qui est {name} ?',
  'A new guest': 'Une nouvelle personne',
  'Your guests': 'Personnes sans compte que tu connais déjà',
  'Your last wager with them: {text}': 'Votre dernier pari : {text}',
  'Name of the new guest': 'Nom de la nouvelle personne',
  'You have a guest called {name} already. Choose them in the list, or type another name.':
    'Tu as déjà quelqu’un sans compte qui s’appelle {name}. Choisis cette personne dans la liste ou saisis un autre nom.',
  'Known since {day}, entered {day2}': 'Connu depuis le {day}, saisi le {day2}',
  Rounding: 'Arrondi',
  'Your account keeps two decimals. This is rounded for {names}, as you see above.':
    'Ton compte garde deux décimales. C’est arrondi pour {names}, comme tu le vois ci-dessus.',
  'It changes no payout.': 'Cela ne change aucun paiement.',
  'It changes payouts by up to {value}.': 'Cela change les paiements de {value} au plus.',
  'The result {name} is saved too. It counts for the wager, but not for your own score, as it was known before your numbers.':
    'Le résultat {name} est enregistré aussi. Il compte pour le pari, mais pas pour ton propre score, car il était connu avant tes nombres.',
  'The result {name} is saved too. It counts for the wager and for your own score.':
    'Le résultat {name} est enregistré aussi. Il compte pour le pari et pour ton propre score.',
  'Choose which one you are.': 'Choisis qui tu es.',
  'Back to the calculator': 'Retour au calculateur',
  '{inWords} · up to {amount}': '{inWords} · jusqu’à {amount}',
  '{children} {link}, or save again to have both.':
    '{children} {link}, ou enregistre à nouveau pour avoir les deux.',

  // What is not saved or sent yet, in words
  'Not saved yet': 'Pas encore enregistré',
  'Discard “{titleOf}”': 'Jeter « {titleOf} »',
  '5 less': '5 de moins',
  '1 less': '1 de moins',
  '1 more': '1 de plus',
  '5 more': '5 de plus',
  'Clear form': 'Tout effacer',
  'Clear the form?': 'Effacer le formulaire ?',
  'Everything that you have entered here goes. You cannot undo this.':
    'Tout ce que tu as saisi ici disparaît. C’est irréversible.',
  'Discard this prediction?': 'Jeter cette prédiction ?',
  '“{titleOf}” was never saved. You cannot undo this.':
    '« {titleOf} » n’a jamais été enregistré. C’est irréversible.',
  'A prediction without a text': 'Une prédiction sans texte',
  Why: 'Pourquoi',
  'New numbers': 'Nouveaux nombres',
  'What has changed': 'Ce qui a changé',
  Numbers: 'Nombres',
  'Nothing is different': 'Rien n’est différent',
  '{bet}; invited: {invited}': '{bet} ; invités : {invited}',
  'Groups that see it': 'Groupes qui le voient',
  'Numbers for the wager': 'Nombres pour le pari',
  '{label}, known since {day}': '{label}, connu depuis le {day}',
  'The server cannot be reached. Check your connection.':
    'Impossible de joindre le serveur. Vérifie ta connexion.',
  'The wager has started or ended in the meantime.': 'Le pari a commencé ou pris fin entre-temps.',
  'The wager has not started: you are not in one of its groups any more, or the prediction is gone.':
    'Le pari n’a pas commencé : tu n’es plus dans un de ses groupes, ou la prédiction n’existe plus.',
  '{message} This is not on this device yet: without a connection you can read what is open, and what you have opened before.':
    '{message} Ceci n’est pas encore sur cet appareil : sans connexion, tu peux lire ce qui est en cours et ce que tu as déjà ouvert.',
  None: 'Aucun',
  'Does not count: the result was known already.': 'Ne compte pas : le résultat était déjà connu.',
  'Counts for the wager, but not for your own score: the result was known already.':
    'Compte pour le pari, mais pas pour ton propre score : le résultat était déjà connu.',

  // What is wrong in a form
  '{what} has {length} characters. At most {most} are possible.':
    '{what} : {length} caractères. Le maximum est {most}.',
  'The claim is empty.': 'L’affirmation est vide.',
  'The claim': 'L’affirmation',
  'The text in “Details”': 'Le texte dans « Détails »',
  'Choose the stakes: the present ones are not known.':
    'Choisis ce qui est en jeu : ce qui est indiqué n’est pas reconnu.',
  'A wager needs 2 to 8 participants.': 'Un pari demande de 2 à 8 personnes.',
  '{name} needs a max bet of at least 0.01.':
    '{name} a besoin d’une mise maximale d’au moins 0,01.',
  'The max bet of {name} is more than 99,999,999.99.':
    'La mise maximale de {name} dépasse 99 999 999,99.',
  'The predictions of {name} must be between 0% and 100%.':
    'Les prédictions de {name} doivent être entre 0 % et 100 %.',
  'The predictions of {name} add up to {value}%, not to 100%.':
    'Les prédictions de {name} font {value} % au total, pas 100 %.',
  'A wager needs 2 to 8 outcomes.': 'Un pari demande de 2 à 8 options.',
  'Outcome {value} has no name.': 'L’option {value} n’a pas de nom.',
  'The name of outcome {value}': 'Le nom de l’option {value}',
  'Two outcomes are called “{twin}”.': 'Deux options s’appellent « {twin} ».',
  '{name} would be a guest, but that is what you are called.':
    '{name} participerait sans compte, mais c’est ton propre nom.',
  '{nameOf} has no name.': '{nameOf} n’a pas de nom.',
  'The name {name} has {length} characters. At most 50 are possible.':
    'Le nom {name} a {length} caractères. Le maximum est 50.',
  'Two guests are called {value}. Nobody could tell who has to pay.':
    'Deux personnes sans compte s’appellent {value}. Personne ne saurait qui doit payer.',
  'Say whom you want to invite.': 'Dis qui tu veux inviter.',
  'You cannot invite yourself.': 'Tu ne peux pas t’inviter toi-même.',
  '{typed} is not a username. If you do not know it, use the email address, or add them as a guest.':
    '{typed} n’est pas un nom d’utilisateur. Si tu ne le connais pas, utilise l’adresse e-mail, ou ajoute la personne sans compte.',
  '{typed} is not an email address.': '{typed} n’est pas une adresse e-mail.',
  'A name is longer than 50 characters.': 'Un nom dépasse 50 caractères.',
  'The amount must be between 0.01 and 99,999,999.99.':
    'Le montant doit être entre 0,01 et 99 999 999,99.',
  'The other person needs a name.': 'L’autre personne a besoin d’un nom.',
  'Each of the others needs a name.': 'Chacune des autres personnes a besoin d’un nom.',
  'Two people have the same name. Nobody could tell who has to pay.':
    'Deux personnes ont le même nom. Personne ne saurait qui doit payer.',
  'Another person cannot have your name.': 'Une autre personne ne peut pas avoir ton nom.',
  'You have the same person twice.': 'La même personne y est deux fois.',
  'The claim is longer than 500 characters.': 'L’affirmation dépasse 500 caractères.',
  'The details are longer than 5000 characters.': 'Les détails dépassent 5000 caractères.',
  'An outcome has no name.': 'Une option n’a pas de nom.',
  'The name of an outcome is longer than 100 characters.':
    'Le nom d’une option dépasse 100 caractères.',
  'Two outcomes have the same name.': 'Deux options ont le même nom.',
  'The numbers must add up to 100%.': 'Les nombres doivent faire 100 % au total.',
  'The note is longer than 2000 characters.': 'La note dépasse 2000 caractères.',
  '{title} – HowSure Tools': '{title} – HowSure Tools',
  'HowSure Tools': 'HowSure Tools',
  // Notifications
  Notifications: 'Notifications',
  'new notifications': 'nouvelles notifications',
  'Reminder: your answer is missing': 'Rappel : ta réponse manque',
  '{name} proposes to change who sees the wager': '{name} propose de changer qui voit le pari',
  'This device gets no notifications any more.': 'Cet appareil ne reçoit plus de notifications.',
  'This device gets notifications now.': 'Cet appareil reçoit maintenant des notifications.',
  'Notifications on this device, also while the site is closed':
    'Notifications sur cet appareil, même quand le site est fermé',
  'They say who it is from and what waits for you, not the claim. Logging out ends them on this device.':
    'Elles disent de qui cela vient et ce qui t’attend, pas l’affirmation. En te déconnectant, elles s’arrêtent sur cet appareil.',
  'Your browser blocks notifications from this site. You can change that in its settings.':
    'Ton navigateur bloque les notifications de ce site. Tu peux changer cela dans ses réglages.',
  'This browser cannot get notifications from here. On an iPhone or iPad, first add the site to the home screen.':
    'Ce navigateur ne peut pas recevoir de notifications d’ici. Sur un iPhone ou un iPad, ajoute d’abord le site à l’écran d’accueil.',
} as const

export default account
