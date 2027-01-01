import type { Dictionary } from './de'
import account from './fr/account'
import calculator from './fr/calculator'
import elicit from './fr/elicit'
import help from './fr/help'
import privacy from './fr/privacy'
import server from './fr/server'
import wager from './fr/wager'

const fr: Dictionary = {
  ...account,
  ...calculator,
  ...elicit,
  ...help,
  ...privacy,
  ...server,
  ...wager,
  Language: 'Langue',

  // Used in many places
  '(optional)': '(facultatif)',
  Back: 'Retour',
  Claim: 'Affirmation',
  'Back to overview': 'Retour à l’aperçu',
  Close: 'Fermer',
  Invite: 'Inviter',
  More: 'Plus',
  Save: 'Enregistrer',
  Edit: 'Modifier',
  'What do the others think?': 'Qu’en pensent les autres ?',
  'Tap whoever bets with you.': 'Touche les personnes qui parient avec toi.',
  'You say {numbers}.': 'Tu dis {numbers}.',
  'Change my number, or say why': 'Changer mon nombre, ou l’expliquer',
  'Who takes part': 'Qui participe',
  You: 'Toi',
  Your: 'Tes',
  chosen: 'choisi',
  guest: 'sans compte',
  'Loading…': 'Chargement…',
  'My statistics': 'Mes statistiques',
  'Saving…': 'Enregistrement…',
  'Try again': 'Réessayer',
  'Why?': 'Pourquoi ?',
  'What do you think will happen?': 'Que va-t-il se passer, à ton avis ?',
  'These are only on this device. Open them to save them.':
    'Ceci n’est que sur cet appareil. Ouvre-le pour l’enregistrer.',

  // The start page
  'Hello, {name}': 'Bonjour, {name}',
  'The table': 'La table',
  'New wager': 'Nouveau pari',
  'Your friends': 'Tes amis',
  '{n} open': '{n} en cours',
  'open with {names}': 'en cours avec {names}',
  'questions wait for you': {
    one: 'question t’attend',
    other: 'questions t’attendent',
  },
  Open: 'En cours',
  'For you to do': 'À faire',
  'News of your invitations': 'Nouvelles de tes invitations',
  '{name} does not take part in “{claim}”.': '{name} ne participe pas à « {claim} ».',
  '{name} has not answered in time: “{claim}”.': '{name} n’a pas répondu à temps : « {claim} ».',
  'It is a prediction of yours again.': 'C’est de nouveau une prédiction à toi.',
  'Look at the wager': 'Voir le pari',
  'Invite {name} again': 'Inviter {name} à nouveau',
  'Without you': 'Sans toi',
  'This counts all people.': 'Ceci compte toutes les personnes.',
  '{n} more are hidden, as they are not with {names}.': {
    one: '{n} autre est masqué, car il n’est pas avec {names}.',
    other: '{n} autres sont masqués, car ils ne sont pas avec {names}.',
  },
  '{n} more are hidden, as they have nothing to do with this group.': {
    one: '{n} autre est masqué, car il n’a rien à voir avec ce groupe.',
    other: '{n} autres sont masqués, car ils n’ont rien à voir avec ce groupe.',
  },
  'All results, as a table': 'Tous les résultats, en tableau',
  'With {names}': 'Avec {names}',
  'You were closer to the truth in {won} of {all} wagers between the two of you.':
    'Tu étais plus près de la vérité dans {won} paris sur {all} entre vous deux.',
  'A guest has no account: you type in their numbers.':
    'Une personne sans compte ne saisit rien ici : c’est toi qui saisis ses nombres.',
  Results: 'Résultats',
  'No wagers yet. What do you disagree on?':
    'Pas encore de paris. Sur quoi n’êtes-vous pas d’accord ?',
  'At the table of {groups}, you also see wagers without you.':
    'À la table de {groups}, tu vois aussi les paris sans toi.',
  'Do you know the result?': 'Tu connais le résultat ?',
  Latest: 'Derniers',
  '{name} is blocked.': 'Tu as bloqué {name}.',
  Invitations: 'Invitations',
  '{name} invites you to a wager': '{name} t’invite à un pari',
  '{name} invites you to a group': '{name} t’invite dans un groupe',
  'of {name} to a group': 'de {name}, dans un groupe',
  'Until {time}': 'Jusqu’au {time}',
  'Look at the invitation': 'Voir l’invitation',
  'of {name}': 'de {name}',
  'Select all': 'Tout sélectionner',
  'Mark as read': 'Marquer comme lu',
  'Select: {title}': 'Sélectionner : {title}',
  'No unread notifications.': 'Aucune notification non lue.',
  'Show read notifications': 'Afficher les notifications lues',
  'Hide read notifications': 'Masquer les notifications lues',
  'Read notifications': 'Notifications lues',
  'No read notifications.': 'Aucune notification lue.',
  'They are deleted 30 days after you have read them.':
    'Elles sont supprimées 30 jours après leur lecture.',
  'Nothing waits for you now.': 'Rien ne t’attend pour l’instant.',
  'You expected to know it by now. Say what happened, or choose a later day.':
    'Tu pensais le savoir maintenant. Dis ce qui s’est passé, ou choisis un jour plus tard.',
  'Others with an account have to agree.':
    'Les autres personnes avec un compte doivent être d’accord.',
  'Do you agree?': 'Tu es d’accord ?',
  'Somebody says what happened, or wants to change something. Open it to see what follows.':
    'Quelqu’un dit ce qui s’est passé, ou veut changer quelque chose. Ouvre-le pour voir ce que cela implique.',
  'Open payments': 'Paiements en attente',
  'You owe {n} payments.': {
    one: 'Tu dois {n} paiement.',
    other: 'Tu dois {n} paiements.',
  },
  'You get {n} payments.': {
    one: 'Tu reçois {n} paiement.',
    other: 'Tu reçois {n} paiements.',
  },
  '{n} payments between others wait until you mark them as received.': {
    one: '{n} paiement entre d’autres personnes attend que tu le marques comme reçu.',
    other: '{n} paiements entre d’autres personnes attendent que tu les marques comme reçus.',
  },
  'Show all {n}': 'Tout afficher ({n})',
  'See who pays whom': 'Voir qui paie qui',

  // Friends and groups
  '{n} members': {
    one: '{n} membre',
    other: '{n} membres',
  },
  'Somebody else': 'Quelqu’un d’autre',
  Done: 'Terminé',
  Everyone: 'Tout le monde',
  'Whose table?': 'La table de qui ?',
  'Search groups': 'Chercher des groupes',
  'New group': 'Nouveau groupe',
  'Search, or type a new name': 'Cherche, ou écris un nouveau nom',
  'Add {name} as a guest': 'Ajouter {name} sans compte',
  'Without an account. You enter the number together.':
    'Sans compte. Vous saisissez le nombre ensemble.',
  'For somebody new, type a name, a username or an email address.':
    'Pour une nouvelle personne, écris un nom, un nom d’utilisateur ou une adresse e-mail.',
  'Invite {name} by mail': 'Inviter {name} par e-mail',
  'Invite {name} with a link': 'Inviter {name} avec un lien',
  'Invite the user {name}': 'Inviter {name} (nom d’utilisateur)',

  '{others} and {last}': '{others} et {last}',
  // A new prediction or wager
  'This has no result any more.': 'Ceci n’a plus de résultat.',
  'Where you differ': 'Là où vos avis diffèrent',
  'You all see it much the same way.': 'Vous voyez tous à peu près la même chose.',
  'You and {name} are {points} points apart on “{outcome}”. What does {name} know that you do not?':
    '{name} et toi avez {points} points d’écart sur « {outcome} ». Qu’est-ce que {name} sait que tu ne sais pas ?',
  'What a wager is good for': 'À quoi sert un pari',
  'You can also {start}.': 'Tu peux aussi {start}.',
  'start with an empty form': 'commencer avec un formulaire vide',
  'Say how much is at stake.': 'Dis ce qui est en jeu.',
  'Filled in with the text from a group. Not saved yet.':
    'Rempli avec le texte d’un groupe. Pas encore enregistré.',
  'Filled in with an earlier wager. Change what is different this time. Not saved yet.':
    'Rempli avec un pari précédent. Change ce qui est différent cette fois. Pas encore enregistré.',
  'Filled in with an earlier prediction. Change what is different this time. Not saved yet.':
    'Rempli avec une prédiction précédente. Change ce qui est différent cette fois. Pas encore enregistré.',
  'Not filled in: {names}.': 'Non rempli : {names}.',
  'Filled in with your result from “How sure are you?”. Not saved yet.':
    'Rempli avec ton résultat de « Quelle est ta certitude ? ». Pas encore enregistré.',
  'Save it anyway: it waits on this device and is sent when there is a connection.':
    'Enregistre quand même : cela attend sur cet appareil et part dès qu’il y a une connexion.',
  'This is saved on this device and waits for a connection. If you change something, save it again.':
    'C’est enregistré sur cet appareil et attend une connexion. Si tu changes quelque chose, enregistre à nouveau.',
  'It will snow on New Year’s Eve': 'Il neigera le soir du Nouvel An',
  'How likely is it?': 'Quelle est la probabilité ?',
  'Can I win more with another number?': 'Puis-je gagner plus avec un autre nombre ?',
  'On this day, you are reminded to say what happened.':
    'Ce jour-là, un rappel te demande de dire ce qui s’est passé.',
  'Who bets with you?': 'Qui parie avec toi ?',
  'Tap whoever sees it differently': 'Touche qui n’est pas d’accord',
  'Other outcomes': 'Autres options',
  'Add your name and your number, then share the link with the others.':
    'Ajoute ton nom et ton chiffre, puis partage le lien avec les autres.',
  'After the login, you are back at your invitation.':
    'Après la connexion, tu reviens à ton invitation.',
  'Other outcomes, details': 'Autres options, détails',
  'Your first try was saved, without your last changes.':
    'Ton premier essai a été enregistré, sans tes derniers changements.',
  'Wager with {names}': 'Pari avec {names}',
  'Nobody is chosen, so this is a prediction just for you. You can still bet on it later.':
    'Personne n’est choisi, c’est donc une prédiction rien que pour toi. Tu pourras toujours parier dessus plus tard.',
  'Nobody sees your number before the others have said theirs.':
    'Personne ne voit ton nombre avant que les autres aient donné le leur.',
  'A wager has room for 8 people, you included.':
    'Un pari a de la place pour 8 personnes, toi compris.',
  'What is at stake?': 'Qu’est-ce qui est en jeu ?',
  'Why a stake?': 'Pourquoi une mise ?',
  'Usual amounts': 'Montants habituels',
  'You bet at most': 'Tu mises au plus',
  'Whoever is further off pays the others, up to this amount.':
    'Qui s’est le plus trompé paie les autres, jusqu’à ce montant.',
  'The others choose their own amounts. The lowest one counts for everybody.':
    'Les autres choisissent leur propre montant. Le plus bas vaut pour tout le monde.',
  'Who else can see it?': 'Qui d’autre peut le voir ?',
  '{n} more': '{n} de plus',
  'All members of the group see the wager, its numbers and your note, but only after the start.':
    'Tous les membres du groupe voient le pari, ses nombres et ta note, mais seulement après le début.',
  'Only the people in the wager see it.': 'Seules les personnes qui participent au pari le voient.',
  '{name}’s': '{name} :',
  'Next person': 'Personne suivante',

  // The frame of the site
  'Log in': 'Se connecter',
  Home: 'Accueil',
  Predictions: 'Prédictions',
  Wagers: 'Paris',
  Groups: 'Groupes',
  Stats: 'Stats',
  New: 'Nouveau',
  'Log in again to see this page.': 'Reconnecte-toi pour voir cette page.',
  'Logging out deletes what you wrote in this browser and have not saved.':
    'Se déconnecter efface ce que tu as écrit dans ce navigateur sans l’enregistrer.',
  'Load it': 'Charger',
  'Log in again': 'Se reconnecter',
  'Look at it': 'Voir',
  'Accounts and privacy': 'Comptes et confidentialité',
  Contact: 'Contact',
  'Who runs this site?': 'Qui gère ce site ?',
  'Whoever runs this site does not say who they are.':
    'La personne qui gère ce site ne dit pas qui elle est.',
  'This site is run by {name}.': 'Ce site est géré par {name}.',
  'Write to {email} if you have a question, cannot log in any more, or something is wrong.':
    'Écris à {email} si tu as une question, si tu ne peux plus te connecter ou si quelque chose ne va pas.',
  'How sure are you?': 'Quelle est ta certitude ?',
  'Calculator without an account': 'Calculer sans compte',
  'You have no username yet.': 'Tu n’as pas encore de nom d’utilisateur.',
  'You are not logged in.': 'Tu n’es pas connecté.',
  'Choose a username': 'Choisir un nom d’utilisateur',
  'There is a new version of this app. What you have typed stays.':
    'Il y a une nouvelle version de cette application. Ce que tu as écrit reste.',
  'This browser is logged in as {name} now, no longer as {before}.':
    'Ce navigateur est maintenant connecté en tant que {name}, et plus en tant que {before}.',
  'Your account is deleted, with everything that was in it.':
    'Ton compte est supprimé, avec tout ce qu’il contenait.',
  'Your session has ended.': 'Ta session est terminée.',
  'Something could not be saved.': 'Quelque chose n’a pas pu être enregistré.',
  'My groups': 'Mes groupes',
  Account: 'Compte',
  Menu: 'Menu',
  'All pages': 'Toutes les pages',
  'Logging out…': 'Déconnexion…',
  'Log out': 'Se déconnecter',
  'Keyboard shortcuts': 'Raccourcis clavier',
  Version: 'Version',
  'Report a bug': 'Signaler un problème',
  'Source code on GitHub': 'Code source sur GitHub',
  'Say how sure you are, bet a little with friends, and find out who sees it more clearly.':
    'Dis à quel point tu es sûr, parie un peu avec tes amis et découvre qui y voit le plus clair.',
  'Settle a friendly wager fairly, whatever each side believes.':
    'Un pari amical et équitable, quoi que chacun croie.',
  'Put a number on how likely you think something is, by comparing it with a spinner or a draw of balls.':
    'Mets un nombre sur la probabilité que tu donnes à une chose, en la comparant à une roue ou à un tirage de boules.',
  'Wager Calculator': 'Calculateur de paris',
  'With a free account, everybody enters a hidden number, and you keep your wagers, rankings and statistics.':
    'Avec un compte gratuit, chacun saisit son chiffre en secret, et vous gardez vos paris, classements et statistiques.',
  'Start with friends': 'Commencer avec des amis',
  'See a finished example': 'Voir un exemple terminé',
  'Try it without an account': 'Essayer sans compte',
  'Predictions for 2027': 'Prédictions pour 2027',
  'Pick one, and write down what each of you thinks. Keep the link, and open it again when you know the result.':
    'Choisissez-en une et notez ce que chacun pense. Gardez le lien et rouvrez-le quand vous connaîtrez le résultat.',
  'It rains on Saturday': 'Il pleut samedi',
  'One of us moves house in 2027': 'L’un de nous déménage en 2027',
  'One of the people in this wager has a new main address before 1 January 2028.':
    'Une personne de ce pari a une nouvelle adresse principale avant le 1er janvier 2028.',
  'One of us starts a new job in 2027': 'L’un de nous commence un nouvel emploi en 2027',
  'A new employer, or working for oneself for the first time.':
    'Un nouvel employeur, ou travailler à son compte pour la première fois.',
  'All of us meet at least once in 2027': 'Nous nous retrouvons tous au moins une fois en 2027',
  'Everyone in this wager is in the same room at the same time.':
    'Toutes les personnes de ce pari sont dans la même pièce en même temps.',
  'One of us visits a new country in 2027': 'L’un de nous visite un nouveau pays en 2027',
  'A country where this person has never been. Changing planes does not count.':
    'Un pays où cette personne n’est jamais allée. Une escale ne compte pas.',
  'One of us keeps a New Year’s resolution all year':
    'L’un de nous tient une résolution du Nouvel An toute l’année',
  'The resolution is named now, and kept until 31 December 2027.':
    'La résolution est annoncée maintenant et tenue jusqu’au 31 décembre 2027.',
  'It snows where we live on 24 December 2027': 'Il neige chez nous le 24 décembre 2027',
  'One of us sees snow fall at home, at any time of that day.':
    'L’un de nous voit la neige tomber chez lui, à n’importe quelle heure de ce jour.',
  '2027 will be the warmest year on record': '2027 sera l’année la plus chaude jamais enregistrée',
  'As in the annual report of the Copernicus Climate Change Service, early in 2028.':
    'D’après le rapport annuel du service Copernicus sur le changement climatique, début 2028.',
  'A European team wins the 2027 Women’s World Cup':
    'Une équipe européenne gagne la Coupe du monde féminine 2027',
  'The winner of the final of the FIFA tournament in Brazil.':
    'La gagnante de la finale du tournoi de la FIFA au Brésil.',
  'NASA launches the Artemis III crew in 2027': 'La NASA lance l’équipage d’Artemis III en 2027',
  'The rocket lifts off with astronauts before 1 January 2028.':
    'La fusée décolle avec des astronautes avant le 1er janvier 2028.',
  'One euro is worth more than 1.20 US dollars at the end of 2027':
    'Un euro vaut plus de 1,20 dollar américain à la fin de 2027',
  'The reference rate of the European Central Bank on its last working day of 2027.':
    'Le cours de référence de la Banque centrale européenne à son dernier jour ouvré de 2027.',
  'Betting is a tax on bullshit': 'Parier est un impôt sur les bêtises',
  'Page not found': 'Page introuvable',
  'There is nothing at this address.': 'Il n’y a rien à cette adresse.',
  'Go to the home page': 'Aller à l’accueil',
  'New prediction': 'Nouvelle prédiction',
  'Save to my account': 'Enregistrer dans mon compte',
  Reminders: 'Rappels',
  Invitation: 'Invitation',
  Group: 'Groupe',
  'Copy guest link': 'Copier le lien d’invité',
  'Copy guest link for {name}': 'Copier le lien d’invité pour {name}',
  'Share guest link': 'Partager le lien d’invité',
  'Share guest link for {name}': 'Partager le lien d’invité pour {name}',
  'Guest link for {name}': 'Lien d’invité pour {name}',
  'Copy invitation link': 'Copier le lien d’invitation',
  'Copy invitation link for {name}': 'Copier le lien d’invitation pour {name}',
  'Share invitation link': 'Partager le lien d’invitation',
  'Share invitation link for {name}': 'Partager le lien d’invitation pour {name}',
  'Invitation link for {name}': 'Lien d’invitation pour {name}',
  'Copy public link': 'Copier le lien public',
  'Share public link': 'Partager le lien public',
  'Copy link': 'Copier le lien',
  'Copied.': 'Copié.',
  'Could not copy it. Select it here:': 'Impossible de le copier. Sélectionne-le ici :',
  'This invitation could not be loaded': 'Impossible de charger cette invitation',
  'This link does not work any more': 'Ce lien ne fonctionne plus',
  'An account needs only an email address and costs nothing: see {link}.':
    'Un compte ne demande qu’une adresse e-mail et ne coûte rien : voir {link}.',
  'what is stored, and who can read it': 'ce qui est stocké, et qui peut le lire',
  'Log in or create an account': 'Se connecter ou créer un compte',
  'No connection to the server.': 'Pas de connexion au serveur.',
  'The server has not answered yet.': 'Le serveur n’a pas encore répondu.',
  'Trying…': 'Essai en cours…',
  'This is from {time} and can be out of date.': 'Ceci date du {time} et peut ne plus être à jour.',

  // A guest gets an account
  'One moment…': 'Un instant…',
  '{n} wagers': {
    one: '{n} pari',
    other: '{n} paris',
  },
  'Link {name} to an account': 'Relier {name} à un compte',
  'Send this link to {name} only. Whoever opens it and logs in gets the place of {name} in all your wagers. It works once, until {day}.':
    'Envoie ce lien uniquement à {name}. La personne qui l’ouvre et se connecte prend la place de {name} dans tous tes paris. Il fonctionne une fois, jusqu’au {day}.',
  'It works once, for 7 days. Ask your friend for a new one.':
    'Il fonctionne une fois, pendant 7 jours. Demandes-en un nouveau.',
  'Your wagers with {name}': 'Tes paris avec {name}',
  'You have bet as a guest. With an account, these wagers are yours: you see them at any time, and how good your numbers were.':
    'Tu as parié sans compte. Avec un compte, ces paris sont à toi : tu les vois à tout moment, et tu vois ce que valaient tes nombres.',
  'You see the wagers after you have logged in.': 'Tu verras les paris après la connexion.',
  'These wagers are yours now': 'Ces paris sont maintenant à toi',
  '{name} sees your account in place of the guest. The results count in your statistics.':
    '{name} voit maintenant ton compte à la place de la personne sans compte. Les résultats comptent dans tes statistiques.',
  'Go to the table': 'Aller à la table',
  'Are you {name}?': 'Es-tu {name} ?',
  'You can only accept with one.': 'Tu ne peux accepter qu’avec une connexion.',
  '{name} has bet with you under this name, without an account.':
    '{name} a parié avec toi sous ce nom, sans compte.',
  'You take part in all of these wagers already.': 'Tu participes déjà à tous ces paris.',
  'Your numbers, results and payments in them become part of your account. The people in these wagers see your name. This cannot be undone.':
    'Tes nombres, tes résultats et tes paiements y deviennent une partie de ton compte. Les personnes de ces paris voient ton nom. C’est irréversible.',
  'Yes, these are mine': 'Oui, ils sont à moi',
  'Since {day}': 'Depuis le {day}',
  'These are not mine': 'Ils ne sont pas à moi',
  'Are these not yours?': 'Ils ne sont pas à toi ?',
  'This link stops working, and {name} hears of it. Nothing changes in the wagers.':
    'Ce lien cesse de fonctionner, et {name} en est informé. Rien ne change dans les paris.',
  'You have taken over nothing': 'Tu n’as rien repris',
  'The link does not work any more, and {name} knows that it went to the wrong person. If you have bet with them under another name, ask them for the link of that guest.':
    'Le lien ne fonctionne plus, et {name} sait qu’il est arrivé à la mauvaise personne. Si vous avez parié ensemble sous un autre nom, demande le lien pour ce nom.',
  'Whoever has opened the link for {name} says that these wagers are not theirs.':
    'La personne qui a ouvert le lien pour {name} dit que ces paris ne sont pas à elle.',
  'The link does not work any more. Check to whom you have sent it. For a new one, tap {name} at the table.':
    'Le lien ne fonctionne plus. Vérifie à qui tu l’as envoyé. Pour en créer un nouveau, touche {name} à la table.',

  // Settings
  'How you use the app': 'Ta façon d’utiliser l’application',
  'Keyboard shortcuts are off. You can turn them on under “Account”.':
    'Les raccourcis clavier sont désactivés. Tu peux les activer sous « Compte ».',
  'How days are written': 'Comment les dates s’écrivent',
  Automatic: 'Automatique',
  'Also in the fields in which you enter a day. With “Automatic”, your browser decides how they look.':
    'Aussi dans les champs où tu saisis un jour. Avec « Automatique », ton navigateur décide de leur apparence.',
  'DD.MM.YYYY': 'JJ.MM.AAAA',
  'DD/MM/YYYY': 'JJ/MM/AAAA',
  'MM/DD/YYYY': 'MM/JJ/AAAA',
  'YYYY-MM-DD': 'AAAA-MM-JJ',
  'Open the calendar': 'Ouvrir le calendrier',
  'This is no day. Write it like {example}.': 'Ce n’est pas un jour. Écris-le comme {example}.',
  'Turn on now': 'Activer maintenant',
  'Start with the table of all wagers and predictions':
    'Commencer par le tableau de tous les paris et prédictions',
  'The icon at the top left still leads to the main screen.':
    'L’icône en haut à gauche mène toujours à l’écran principal.',
  'Use keyboard shortcuts': 'Utiliser les raccourcis clavier',
  'Single keys then do something, for example N for a new wager. They do nothing while you type in a field.':
    'Des touches seules font alors quelque chose, par exemple N pour un nouveau pari. Elles ne font rien pendant que tu écris dans un champ.',
  'Show all shortcuts': 'Afficher tous les raccourcis',

  // Statistics
  'On average you are {said}% sure, and right {right}% of the time.':
    'En moyenne, tu es sûr à {said} % et tu as raison dans {right} % des cas.',
  'On average {name} is {said}% sure, and right {right}% of the time.':
    'En moyenne, {name} a {said} % de certitude et a raison dans {right} % des cas.',
  'You are a bit too sure. Leave more room for surprises.':
    'Tu es un peu trop sûr. Laisse plus de place aux surprises.',
  'You know more than you think: you can be more sure.':
    'Tu en sais plus que tu ne le penses : tu peux être plus sûr.',
  'That fits well: your numbers mean what they say.':
    'C’est bien ajusté : tes nombres veulent dire ce qu’ils disent.',
  'You and your friends': 'Toi et tes amis',
  'Whose number was closer to what happened? The other wagers were a tie.':
    'Quel nombre était plus près de ce qui s’est passé ? Les autres paris étaient à égalité.',
  Friend: 'Ami',
  'You were closer': 'Plus près : toi',
  'They were closer': 'Plus près : l’autre',

  // Page of a claim
  'At the table': 'À la table',
  'Search and filter in the table': 'Chercher et filtrer dans le tableau',
  'Who says what': 'Qui dit quoi',
  ready: 'prêt',
  'hm…': 'hm…',
  happened: 'c’est arrivé',
  Log: 'Historique',
  Reasons: 'Raisons',
  '{name} says': '{name} dit',
  'You were closest, with {number} for what happened.':
    'Tu étais le plus près, avec {number} pour ce qui s’est passé.',
  '{names} were closest, with {number} for what happened.':
    '{names} étaient le plus près, avec {number} pour ce qui s’est passé.',
  '{name} was closest, with {number} for what happened.':
    '{name} était le plus près, avec {number} pour ce qui s’est passé.',
  'You gave it only {given}%. What did you miss? A surprise is a good teacher.':
    'Tu n’avais dit que {given} %. Qu’est-ce qui t’a échappé ? Une surprise est un bon professeur.',
  'You gave it {given}%. You were unsure, and that was reasonable.':
    'Tu avais dit {given} %. Tu n’étais pas sûr, et c’était raisonnable.',
  'You gave it {given}%. You saw it coming.': 'Tu avais dit {given} %. Tu l’avais vu venir.',
  'What does the score mean?': 'Que veut dire le score ?',
  Details: 'Détails',
  // The table with everything
  People: 'Personnes',
  Day: 'Jour',
  'Result known': 'Résultat connu',
  'Result expected': 'Résultat attendu',
  Result: 'Résultat',
  'Your score': 'Ton score',
  Number: 'Nombre',
  'Won or lost': 'Gagné ou perdu',
  Columns: 'Colonnes',
  'Columns ({n} compared)': 'Colonnes ({n} en comparaison)',
  'Compare with': 'Comparer avec',
  'Nobody yet: this needs a wager that has started.':
    'Encore personne : il faut un pari qui a commencé.',
  'Up to {n} people, beside your own columns.':
    'Jusqu’à {n} personnes, à côté de tes propres colonnes.',
  'For each person': 'Pour chaque personne',
  'All of these together': 'Toutes ensemble',
  'average of {n}': 'moyenne sur {n}',
  '{won} won, {lost} lost': '{won} gagnés, {lost} perdus',
  'Columns of somebody else, to compare. Several are possible.':
    'Colonnes d’une autre personne, pour comparer. Plusieurs sont possibles.',
  'Only these columns for each person': 'Seulement ces colonnes pour chaque personne',
  'See the details': 'Voir les détails',
  'Width of the details': 'Largeur des détails',
  'Close the details': 'Fermer les détails',
  'Details beside the table': 'Détails à côté du tableau',
  'Open the page': 'Ouvrir la page',
  'Beside others, your score of a wager is that of your number in the wager alone, so that it is fair. Averages are only comparable if they are about the same wagers.':
    'À côté d’autres personnes, ton score d’un pari est celui de ton nombre dans le pari seul, pour que ce soit équitable. Les moyennes ne se comparent que si elles portent sur les mêmes paris.',
  'You win or lose': 'Tu gagnes ou perds',
  'Wagers and predictions': 'Paris et prédictions',
  'What only your groups can see is missing here at the moment.':
    'Ce que seuls tes groupes peuvent voir manque ici pour l’instant.',
  'There is nothing yet. What do you think will happen?':
    'Il n’y a encore rien. Que va-t-il se passer, à ton avis ?',
  'Nothing matches this search.': 'Rien ne correspond à cette recherche.',
  'Scores: 0 is perfect, 2 is the worst. A blind guess between two outcomes gets 0.50. Your earlier numbers count too, for as long as you kept them.':
    'Scores : 0 est parfait, 2 est le pire. Deviner au hasard entre deux options donne 0,50. Tes nombres précédents comptent aussi, pour le temps où tu les as gardés.',
  'Show everything': 'Tout afficher',
  Filters: 'Filtres',
  State: 'État',
  Kind: 'Type',
  'Result due': 'Résultat à donner',
  Finished: 'Terminés',
  All: 'Tout',
  Both: 'Les deux',
  Search: 'Chercher',
  'Claim, outcome or person': 'Affirmation, option ou personne',
  'Sort by': 'Trier par',
  'Last changed': 'Dernière modification',
  'Earliest day first': 'Jour le plus proche d’abord',
  'Latest day first': 'Jour le plus lointain d’abord',
  'Best score first': 'Meilleur score d’abord',
  'Worst score first': 'Pire score d’abord',
  'Most won first': 'Plus grand gain d’abord',
  'Most lost first': 'Plus grande perte d’abord',
  'Fewer filters': 'Moins de filtres',
  'More filters': 'Plus de filtres',
  With: 'Avec',
  everybody: 'tout le monde',
  'Seen by': 'Vu par',
  'no matter who': 'peu importe qui',
  'the public link': 'le lien public',
  'any group': 'n’importe quel groupe',
  'With a public link, or seen by a group': 'Avec un lien public, ou vu par un groupe',
  Whose: 'À qui',
  'mine and those of others': 'les miens et ceux des autres',
  'only mine': 'seulement les miens',
  'only those of others': 'seulement ceux des autres',
  'those that I have left': 'ceux que j’ai quittés',
  From: 'À partir du',
  Before: 'Avant le',
  'Nobody: a prediction': 'Personne : une prédiction',
  'New prediction or wager': 'Nouvelle prédiction ou nouveau pari',
  'How likely is it, in percent?': 'Quelle est la probabilité, en pour cent ?',
  'Who bets with you? (optional)': 'Qui parie avec toi ? (facultatif)',
  'What does {name} say?': 'Que dit {name} ?',
  'How likely is it for {name}, in percent?':
    'Quelle est la probabilité selon {name}, en pour cent ?',
  'Everyone bets at most': 'Chacun mise au plus',
  'Save prediction': 'Enregistrer la prédiction',
  'More fields': 'Plus de champs',
  'Not sure how likely? Find out': 'Tu hésites sur la probabilité ? Trouve-la',
  'No connection: save it anyway. It is sent when the connection is back.':
    'Pas de connexion : enregistre quand même. Ce sera envoyé quand la connexion reviendra.',
  'The state': 'L’état',
  'The kind': 'Le type',
  'With you, or only between others': 'Avec toi, ou seulement entre d’autres',
  'Who takes part. Several are possible.': 'Qui participe. Plusieurs personnes sont possibles.',
  'A group that can see it': 'Un groupe qui peut le voir',
  'The day of the result, or on which it is expected':
    'Le jour du résultat, ou celui où il est attendu',
  'The order. With - the other way round.': 'L’ordre. Avec -, dans l’autre sens.',
  'What can I search for?': 'Que puis-je chercher ?',
  'Type any words of the claim, the outcomes or the names. The filters write these parts for you, and you can type them too:':
    'Écris des mots de l’affirmation, des options ou des noms. Les filtres écrivent ces parties pour toi, et tu peux aussi les écrire :',
  'The address of the page has the search in it, so you can keep it as a bookmark.':
    'L’adresse de la page contient la recherche, tu peux donc la garder en favori.',
  '“{text}” is saved on this device. It is sent when there is a connection.':
    '« {text} » est enregistré sur cet appareil. Ce sera envoyé dès qu’il y aura une connexion.',
  '“{text}” is saved.': '« {text} » est enregistré.',
  '“{text}” is saved. Only you see it.':
    '« {text} » est enregistré. Tu es la seule personne à le voir.',
  '{open} or {bet}': '{open} ou {bet}',
  'Open it': 'Ouvrir',
  'bet on it': 'parier dessus',
  '{found} of {n} entries': {
    one: '{found} entrée sur {n}',
    other: '{found} entrées sur {n}',
  },

  // Predictions and wagers in lists
  'You say {numbers}': 'Tu dis {numbers}',
  'Result: {result}': 'Résultat : {result}',
  'Result expected on {day}': 'Résultat attendu le {day}',
  'Your score: {score}': 'Ton score : {score}',
  'Nothing is shared at the moment. To share something, open a prediction or wager of yours and look under “More”. For a new wager, you can also choose its groups in the form.':
    'Rien n’est partagé pour l’instant. Pour partager, ouvre une de tes prédictions ou un de tes paris et regarde sous « Plus ». Pour un nouveau pari, tu peux aussi choisir ses groupes dans le formulaire.',
  'Shared predictions and wagers': 'Prédictions et paris partagés',
  'Withdrawn predictions': 'Prédictions retirées',
  '{name} withdrew a prediction on {time}. It was shared since {start}.':
    '{name} a retiré une prédiction le {time}. Elle était partagée depuis le {start}.',
  '{names}, since {time}': '{names}, depuis le {time}',
  'With all numbers of {names}': 'Avec tous les nombres de {names}',
  you: 'toi',
  'It waits for answers': 'En attente de réponses',
  Wager: 'Pari',
  Prediction: 'Prédiction',
  'Result disputed': 'Résultat contesté',
  'Your answer is missing': 'Ta réponse manque',
  'Result proposed': 'Résultat proposé',
  'Cancelling proposed': 'Annulation proposée',
  'Change proposed': 'Changement proposé',
  'Question about a group': 'Question sur un groupe',
  Due: 'À donner',
  'Block {name}': 'Bloquer {name}',
  'Block {name}?': 'Bloquer {name} ?',
  Block: 'Bloquer',
  'All their open invitations go from your start page, and you get no mails about new ones. They do not notice. Wagers that you have together go on as before, also with mails and notifications, and a link that they send you still works. You can undo this on your account page.':
    'Toutes ses invitations en attente disparaissent de ta page d’accueil, et tu ne reçois pas d’e-mails sur les nouvelles. Cette personne ne le remarque pas. Vos paris communs continuent comme avant, aussi avec des e-mails et des notifications, et un lien qu’elle t’envoie fonctionne toujours. Tu peux revenir en arrière sur la page de ton compte.',
  'no valid result': 'pas de résultat valable',
  'Waiting for others to answer': 'En attente de la réponse des autres',
  'Deleted account': 'Compte supprimé',
  'You win and lose nothing.': 'Tu ne gagnes et ne perds rien.',
  'You win {amount}.': 'Tu gagnes {amount}.',
  'You lose {amount}.': 'Tu perds {amount}.',

  // The page of an invitation
  'You are invited to a wager': 'On t’invite à un pari',
  'A wager between friends: everybody says how likely something is, and whoever is further off pays the others. This site only does the calculation. No money goes through it.':
    'Un pari entre amis : chacun dit à quel point une chose est probable, et qui s’est le plus trompé paie les autres. Ce site ne fait que le calcul. Aucun argent n’y passe.',
  'You see what it is about after you have logged in.':
    'Tu verras de quoi il s’agit après la connexion.',
  'Invited by email': 'Invité par e-mail',
  'What do you think?': 'Qu’en penses-tu ?',
  'Do not take part': 'Ne pas participer',
  'Do not take part?': 'Ne pas participer ?',
  '{name} sees that you do not take part.': '{name} voit que tu ne participes pas.',
  'Whoever has invited you': 'La personne qui t’a invité',
  'The invitation ends.': 'L’invitation prend fin.',
  'This link stops working.': 'Ce lien cesse de fonctionner.',
  'Your numbers': 'Tes nombres',
  'Sending…': 'Envoi…',
  'Take part': 'Participer',
  'The wager has changed since you have typed your numbers, and nothing was sent. Read it again, and check your numbers before you take part.':
    'Le pari a changé depuis que tu as saisi tes nombres, et rien n’a été envoyé. Relis-le et vérifie tes nombres avant de participer.',
  'Known by {day}': 'Connu d’ici le {day}',
  'You can only take part with one. What you type stays here until you close this tab.':
    'Tu ne peux participer qu’avec une connexion. Ce que tu écris reste ici jusqu’à ce que tu fermes cet onglet.',
  'Nobody sees your numbers, amount and note before the wager starts. Until then you can change them or leave.':
    'Personne ne voit tes nombres, ton montant et ta note avant le début du pari. Jusque-là, tu peux les changer ou te retirer.',
  'When does it start?': 'Quand commence-t-il ?',
  'It starts when nobody is missing any more. An invitation that nobody answers stops counting after 7 days, and whoever has invited can start earlier.':
    'Il commence quand il ne manque plus personne. Une invitation sans réponse ne compte plus après 7 jours, et la personne qui a invité peut commencer plus tôt.',
  'After that, all who take part and the groups see them, and the wager counts.':
    'Ensuite, toutes les personnes qui participent et les groupes les voient, et le pari compte.',
  'After that, all who take part see them, and the wager counts.':
    'Ensuite, toutes les personnes qui participent les voient, et le pari compte.',
  'You take part as {name}.': 'Tu participes en tant que {name}.',
  'you are one of them': 'tu en fais partie',
  'Everybody there, now or later, sees all numbers, notes and amounts, also yours, after the start, and who has to pay. If you take part, you agree to that.':
    'Toutes les personnes du groupe, maintenant ou plus tard, voient après le début tous les nombres, notes et montants, les tiens aussi, et qui doit payer. En participant, tu l’acceptes.',
  'See the whole wager': 'Voir tout le pari',
  Agree: 'D’accord',
  'I do not agree': 'Pas d’accord',
  'Next, you enter what {names} say. Until then, your number and your amount stay hidden.':
    'Ensuite, tu saisis ce que disent {names}. Jusque-là, ton nombre et ton montant restent masqués.',
  'Next, you enter what {names} say, one after the other.':
    'Ensuite, tu saisis ce que disent {names}, l’un après l’autre.',
  'Ask {name}, and type in the answers.': 'Demande à {name} et saisis les réponses.',
  'Or hand over the device, so that both of you answer without knowing the number of the other. That is the most honest way.':
    'Ou passe l’appareil, pour que vous répondiez tous les deux sans connaître le nombre de l’autre. C’est la façon la plus honnête.',
  'Or hand over the device, so that nobody hears the number before all have said theirs.':
    'Ou passe l’appareil, pour que personne n’entende de nombre avant que tout le monde ait donné le sien.',
  'Everyone chooses an amount. The lowest one counts for everybody.':
    'Chacun choisit un montant. Le plus bas vaut pour tout le monde.',
  'Save wager': 'Enregistrer le pari',
  'All time': 'Depuis toujours',
  'Last 12 months': '12 derniers mois',
  'Last 3 months': '3 derniers mois',
  'See these in the table': 'Les voir dans le tableau',
  Table: 'Tableau',
  Statistics: 'Statistiques',
  View: 'Vue',
  'Table or statistics': 'Tableau ou statistiques',
  'Statistics of': 'Statistiques de',
  'Statistics of {name}': 'Statistiques de {name}',
  '{name} (guest)': '{name} (sans compte)',
  'Only numbers in wagers that you can see count here, not the predictions of {name}.':
    'Seuls comptent ici les nombres des paris que tu peux voir, pas les prédictions de {name}.',
  'You have no results here. These people have some:':
    'Tu n’as pas de résultats ici. Ces personnes en ont :',
  '{name} has no results here. These people have some:':
    '{name} n’a pas de résultats ici. Ces personnes en ont :',
  '{name} and the others': '{name} et les autres',
  '{name} was closer': 'Plus près : {name}',
  'The other was closer': 'Plus près : l’autre',
  'Wagers with a number of somebody. The statistics are about them then.':
    'Paris avec un nombre d’une personne. Les statistiques portent alors sur elle.',
  '{n} results': {
    one: '{n} résultat',
    other: '{n} résultats',
  },
  '{found} of {n} results': {
    one: '{found} résultat sur {n}',
    other: '{found} résultats sur {n}',
  },
  // Inviting somebody to a wager
  'If friends of yours have wagers with {name} as a guest too, they can each send a link of their own, also if they use another name.':
    'Si d’autres de tes amis ont aussi des paris avec {name} sans compte, chacun peut envoyer son propre lien, même avec un autre nom.',
  'Invite someone else': 'Inviter quelqu’un d’autre',
  'Make a link': 'Créer un lien',
  'You can only invite somebody with one.': 'Tu ne peux inviter quelqu’un qu’avec une connexion.',
  'Who takes part: {people}.': 'Qui participe : {people}.',
  'Your last numbers are not sent yet. After that, you can add a guest.':
    'Tes derniers nombres ne sont pas encore envoyés. Ensuite, tu pourras ajouter quelqu’un sans compte.',
  Guest: 'Sans compte',
  Username: 'Nom d’utilisateur',
  'Email address': 'Adresse e-mail',
  Name: 'Nom',
  'Whoever has an account sees the invitation in the app, so you need not send a link. For everybody else, there is one: it is for one person and works once. With it, they also take over your wagers with a guest of the same name.':
    'Les personnes qui ont un compte voient l’invitation dans l’application, inutile de leur envoyer un lien. Pour les autres, il y en a un : il est pour une seule personne et fonctionne une fois. Avec lui, elle reprend aussi tes paris avec la personne sans compte du même nom.',
  'With the link, {name} also takes over all your wagers with a guest of this name.':
    'Avec le lien, {name} reprend aussi tous tes paris avec la personne sans compte de ce nom.',
  'What do you call {email}?': 'Comment appelles-tu {email} ?',
  'The others see this name, and not the address.': 'Les autres voient ce nom, et non l’adresse.',
  'Say what you call this person.': 'Dis comment tu appelles cette personne.',
  'The others would see this address. Say what you call this person.':
    'Les autres verraient cette adresse. Dis comment tu appelles cette personne.',
  'Enter their numbers myself': 'Saisir moi-même ses nombres',
  'Enter their numbers myself: {label}': 'Saisir moi-même ses nombres : {label}',
  'Save and start': 'Enregistrer et commencer',
  '{name} takes part as a guest then. The link goes on working: with it, they can take over the wager later.':
    '{name} participe alors sans compte. Le lien continue de fonctionner : il permet de reprendre le pari plus tard.',
  'Nobody is missing any more, so the wager starts, and everybody sees all numbers.':
    'Il ne manque plus personne : le pari commence, et tout le monde voit tous les nombres.',
  '{inviter} has bet with you under this name, without an account. If you take part, these wagers become yours too, and this cannot be undone. If they are not yours, do not take part: the link is for somebody else.':
    '{inviter} a parié avec toi sous ce nom, sans compte. Si tu participes, ces paris deviennent aussi les tiens, et c’est irréversible. S’ils ne sont pas à toi, ne participe pas : le lien est pour quelqu’un d’autre.',
  '{name} sees the invitation in the app.': '{name} voit l’invitation dans l’application.',
  'Send a link as well': 'Envoyer aussi un lien',
  // The picture of the user
  'This file is no picture that your browser can read. Choose another one.':
    'Ce fichier n’est pas une image que ton navigateur peut lire. Choisis-en un autre.',
  'Your picture is saved.': 'Ton image est enregistrée.',
  'Your picture is removed.': 'Ton image est retirée.',
  'Your picture': 'Ton image',
  'Your picture is for people in your groups and wagers, and for those whom you invite.':
    'Ton image est pour les personnes de tes groupes et de tes paris, et pour celles que tu invites.',
  'Change the picture': 'Changer l’image',
  'Choose a picture': 'Choisir une image',
  'Remove the picture': 'Retirer l’image',
  // Why all this?
  'We are often more sure than we should be. Wagers with friends show that in a friendly way, and with practice one gets better. Here is how.':
    'Nous sommes souvent plus sûrs que nous ne devrions l’être. Les paris entre amis le montrent en douceur, et on s’améliore avec la pratique. Voici comment.',
  'What is epistemology?': 'Qu’est-ce que l’épistémologie ?',
  'The part of philosophy that asks what we know, and how.':
    'La partie de la philosophie qui demande ce que nous savons, et comment.',
  'Epistemology asks: what is knowledge, and when is a belief justified? One practical answer is that beliefs are not simply true or false. You hold each one more or less strongly, for example at 70%. Philosophers call this number a credence.':
    'L’épistémologie demande : qu’est-ce que la connaissance, et quand une croyance est-elle justifiée ? Une réponse pratique est que les croyances ne sont pas simplement vraies ou fausses. On y croit plus ou moins fort, par exemple à 70 %. En philosophie, ce nombre s’appelle un degré de croyance.',
  'New evidence moves the number up or down. Bayes’ rule says how far: much if the evidence fits only one of the answers, and little if it fits all of them.':
    'De nouveaux indices font monter ou baisser le nombre. La règle de Bayes dit de combien : beaucoup si l’indice ne va qu’avec une des réponses, peu s’il va avec toutes.',
  'And what do wagers have to do with it? In 1926, the philosopher Frank Ramsey proposed to measure how strongly somebody believes something by the wagers that they would accept. This app does just that. Over time, you also see whether your numbers are calibrated: whether what you call 70% happens in 70% of the cases.':
    'Et quel est le rapport avec les paris ? En 1926, le philosophe Frank Ramsey a proposé de mesurer la force d’une croyance par les paris que l’on accepterait. C’est exactement ce que fait cette application. Avec le temps, tu vois aussi si tes nombres sont bien calibrés : si ce que tu dis à 70 % arrive dans 70 % des cas.',
  'What is epistemic hygiene?': 'Qu’est-ce que l’hygiène épistémique ?',
  'Small habits that keep wrong beliefs away.':
    'De petites habitudes qui tiennent les fausses croyances à distance.',
  'You wash your hands so that you do not get ill, and do not make others ill. Epistemic hygiene is the same for beliefs: with a few habits, you catch fewer wrong ones, and pass on fewer.':
    'Tu te laves les mains pour ne pas tomber malade et ne contaminer personne. L’hygiène épistémique, c’est la même chose pour les croyances : avec quelques habitudes, tu en attrapes moins de fausses, et tu en transmets moins.',
  'Say your number first.': 'Dis d’abord ton nombre.',
  'Whoever hears the others before is pulled towards them. That is why numbers stay hidden here at first.':
    'Entendre les autres avant, c’est se laisser attirer vers eux. C’est pourquoi les nombres restent d’abord masqués ici.',
  'Ask where you know it from.': 'Demande-toi d’où tu le sais.',
  'Have you seen it, or only heard it often? Hearing it five times from the same source counts once.':
    'L’as-tu vu, ou seulement souvent entendu ? L’entendre cinq fois de la même source ne compte qu’une fois.',
  'Look for what speaks against it.': 'Cherche ce qui dit le contraire.',
  'What would you expect to see if you were wrong? Then look for exactly that.':
    'Que verrais-tu si tu avais tort ? Alors cherche exactement cela.',
  'Change your mind in small steps.': 'Change d’avis à petits pas.',
  'From 80% to 65% is no defeat. You only take in what is new.':
    'Passer de 80 % à 65 % n’est pas une défaite. Tu tiens seulement compte de ce qui est nouveau.',
  'Write it down.': 'Écris-le.',
  'Afterwards, we all believe that we knew it before. A saved number does not.':
    'Après coup, nous croyons tous l’avoir su. Un nombre enregistré, non.',
  '{name} has not confirmed it yet': '{name} ne l’a pas encore confirmé',
  'Why all this?': 'Pourquoi tout ça ?',
  'Why all this? In 30 seconds:': 'Pourquoi tout ça ? En 30 secondes :',
  'For the curious': 'Pour les curieux',
  'Read it': 'Lire',
  'Not now': 'Pas maintenant',
  'All of them': 'Toutes',
  'Next: {title}': 'Suite : {title}',
  'You say': 'Tu dis',
  'You believe': 'Tu crois',
  'Of 10 things that you call this likely, about {n} should happen.':
    'Sur 10 choses que tu juges aussi probables, environ {n} devraient arriver.',
  'You say what you believe. No other number gives you more on average.':
    'Tu dis ce que tu crois. Aucun autre nombre ne te rapporte plus en moyenne.',
  'With {stake} at stake, this costs you {cost} on average.':
    'Avec {stake} en jeu, cela te coûte {cost} en moyenne.',
  'Why bet with friends?': 'Pourquoi parier entre amis ?',
  'Talk is cheap. A small stake makes us think.':
    'Parler ne coûte rien. Une petite mise fait réfléchir.',
  'It costs nothing to say “I am sure”. With something at stake, even a cookie, we ask ourselves: am I really?':
    'Dire « j’en suis sûr » ne coûte rien. Quand quelque chose est en jeu, même un cookie, on se demande : vraiment ?',
  'That is the point here. A wager shows who sees something that you do not see, and later who was closer to the truth. The amount does not matter much.':
    'C’est tout l’intérêt ici. Un pari montre qui voit quelque chose que tu ne vois pas, et plus tard qui était plus près de la vérité. Le montant importe peu.',
  'What if there are more than two answers?': 'Et s’il y a plus de deux réponses ?',
  'Then even your favorite is often wrong.': 'Alors même ta favorite est souvent fausse.',
  'Your favorite is the answer that you find most likely. You are wrong if any other answer happens, no matter which.':
    'Ta favorite est la réponse qui te paraît la plus probable. Tu as tort si une autre arrive, peu importe laquelle.',
  'For example, the weather on Sunday: sun 40%, clouds 35%, rain 25%. Sun is your favorite, but in 60% of such cases it is cloudy or it rains. So you expect to be wrong 6 times in 10.':
    'Par exemple, le temps de dimanche : soleil 40 %, nuages 35 %, pluie 25 %. Le soleil est ta favorite, mais dans 60 % de ces cas il y a des nuages ou il pleut. Tu t’attends donc à avoir tort 6 fois sur 10.',
  'That is no mistake. With many answers, one is rarely very sure. Only ask yourself whether it fits: would you be surprised if your favorite did not happen?':
    'Ce n’est pas une erreur. Avec beaucoup de réponses, on est rarement très sûr. Demande-toi seulement si c’est juste : serais-tu surpris si ta favorite n’arrivait pas ?',
  'What does 70% mean?': 'Que veut dire 70 % ?',
  'A number for “maybe” that you can check later.':
    'Un nombre pour « peut-être », que tu peux vérifier plus tard.',
  'One result cannot tell whether a number was good. Many can. If everything that you call 70% happens, you were not sure enough.':
    'Un seul résultat ne dit pas si un nombre était bon. Beaucoup, si. Si tout ce que tu dis à 70 % arrive, tu n’étais pas assez sûr.',
  'How do I find my number?': 'Comment trouver mon nombre ?',
  'Start with how often such things happen.': 'Commence par la fréquence de ce genre de choses.',
  'Look from the outside.': 'Regarde de l’extérieur.',
  'How often do things like this happen? If 3 of the last 10 building projects were ready on time, start near 30%.':
    'À quelle fréquence arrive ce genre de choses ? Si 3 des 10 derniers chantiers ont été finis à temps, commence vers 30 %.',
  'Then look at this case.': 'Puis regarde ce cas précis.',
  'What is different here? Move the number, but only a little.':
    'Qu’est-ce qui est différent ici ? Déplace le nombre, mais juste un peu.',
  'Imagine that you are wrong.': 'Imagine que tu as tort.',
  'If a good reason comes to mind quickly, you are too sure.':
    'Si une bonne raison te vient vite à l’esprit, tu es trop sûr.',
  'Find your number by comparing it with a spinner':
    'Trouver ton nombre en le comparant à une roue',
  'Why is my honest number the best one?': 'Pourquoi mon nombre honnête est-il le meilleur ?',
  'Try it: to say more than you believe costs you.':
    'Essaie : dire plus que ce que tu crois te coûte.',
  'This is what the Brier score does, which decides who gets how much. No trick wins more, only knowing more.':
    'C’est le rôle du score de Brier, qui décide qui reçoit combien. Aucune astuce ne rapporte plus, seulement en savoir plus.',
  'Why not simply even odds?': 'Pourquoi pas simplement un pari à égalité ?',
  'Because two people are rarely equally sure.':
    'Parce que deux personnes sont rarement sûres au même point.',
  'You say 70%, Bob says 45%.': 'Tu dis 70 %, Bob dit 45 %.',
  'Even odds, for 5 €': 'À égalité, pour 5 €',
  'You expect to win 2.00 €, Bob expects only 0.50 €.':
    'Tu t’attends à gagner 2,00 €, Bob seulement 0,50 €.',
  'With your numbers, for up to 10 €': 'Avec vos nombres, pour 10 € au plus',
  'Both of you expect to win the same: 0.63 €.':
    'Vous vous attendez tous les deux à gagner la même chose : 0,63 €.',
  'And if you say 70% and Bob says 90%? With even odds, both want the same side, so there is no wager. Here there is one.':
    'Et si tu dis 70 % et Bob 90 % ? À égalité, vous voulez le même côté, donc pas de pari. Ici, il y en a un.',
  'Why am I too sure?': 'Pourquoi suis-je trop sûr ?',
  'Most people are, above all with hard questions.':
    'La plupart des gens le sont, surtout sur les questions difficiles.',
  'We remember the reasons for our opinion and forget to look for the others. That feels like knowledge.':
    'Nous nous souvenons des raisons de notre opinion et oublions de chercher les autres. Cela ressemble à du savoir.',
  'What helps: quick feedback, many small predictions, and friends who disagree.':
    'Ce qui aide : des retours rapides, beaucoup de petites prédictions et des amis qui ne sont pas d’accord.',
  'See how sure you should be': 'Voir à quel point tu devrais être sûr',
  'What is a good question?': 'Qu’est-ce qu’une bonne question ?',
  'One that nobody needs to argue about later.':
    'Une question sur laquelle personne n’aura à se disputer plus tard.',
  'It has an end.': 'Elle a une fin.',
  'Not “soon”, but “before 1 March”.': 'Pas « bientôt », mais « avant le 1er mars ».',
  'Anybody can check it.': 'Tout le monde peut la vérifier.',
  'Not “the party is good”, but “the last guest leaves after 2 o’clock”.':
    'Pas « la fête est réussie », mais « la dernière personne part après 2 heures ».',
  'You disagree about it.': 'Vous n’êtes pas d’accord dessus.',
  'If all say 95%, look for another question.':
    'Si tout le monde dit 95 %, cherchez une autre question.',
  'Was I wrong?': 'Ai-je eu tort ?',
  'One surprise can be bad luck. Ten are a pattern.':
    'Une surprise peut être de la malchance. Dix forment une tendance.',
  'You said 90% and it did not happen? That alone is no mistake: it should happen 1 time in 10.':
    'Tu as dit 90 % et ce n’est pas arrivé ? En soi, ce n’est pas une erreur : cela doit se produire 1 fois sur 10.',
  'Ask two questions. Did somebody else see it coming, and what did they know? And how often does this happen to you at 90%?':
    'Pose-toi deux questions. Quelqu’un d’autre l’a-t-il vu venir, et que savait cette personne ? Et combien de fois cela t’arrive-t-il à 90 % ?',
  'Is this gambling?': 'Est-ce un jeu d’argent ?',
  'No. Nobody earns money with your wagers.': 'Non. Personne ne gagne d’argent sur vos paris.',
  'Gambling lives from chance, big hopes and a house that always wins. Here there is no house: what one friend loses, another one gets, and no money moves through this site.':
    'Les jeux d’argent vivent du hasard, de grands espoirs et d’une maison qui gagne toujours. Ici, il n’y a pas de maison : ce qu’un ami perd, un autre le reçoit, et aucun argent ne passe par ce site.',
  'Keep the stakes so small that losing is funny. If it is ever hard for you to stop betting, please do not use this app, and talk to somebody about it.':
    'Gardez des mises si petites que perdre reste drôle. Si un jour tu as du mal à arrêter de parier, n’utilise pas cette application, et parles-en à quelqu’un.',
  Main: 'Principal',
  'Menu of {name}': 'Menu de {name}',
  'Show people from': 'Montrer les personnes de',
  everywhere: 'partout',
  'Not in this group': 'Pas dans ce groupe',
  'Not in this group, only chosen for now': 'Pas dans ce groupe, choisi seulement pour l’instant',
  'Why do you think so?': 'Pourquoi le penses-tu ?',
  'When you were this sure before, you were wrong {wrong} of {all} times.':
    'Quand tu étais aussi sûr auparavant, tu as eu tort {wrong} fois sur {all}.',
  'Imagine that you are wrong. What was the reason?':
    'Imagine que tu as tort. Quelle en était la raison ?',
  'No answer is more likely than the others for you. That is as good as tossing a coin.':
    'Pour toi, aucune réponse n’est plus probable que les autres. Autant lancer une pièce.',
  'You expect to be never wrong about this. Really never?':
    'Tu t’attends à ne jamais avoir tort là-dessus. Vraiment jamais ?',
  'Several answers are equally likely for you, and none is more likely.':
    'Pour toi, plusieurs réponses sont aussi probables, et aucune ne l’est davantage.',
  'What does “wrong” mean here?': 'Que veut dire « tort » ici ?',
  'You expect that your most likely answer is wrong about {n} times in 10.':
    'Tu t’attends à ce que ta réponse la plus probable soit fausse environ {n} fois sur 10.',
  'You expect to be wrong almost half of the time.':
    'Tu t’attends à avoir tort presque une fois sur deux.',
  'You expect to be wrong about 1 time in 3.': 'Tu t’attends à avoir tort environ 1 fois sur 3.',
  'You expect to be wrong about 1 time in {n}.':
    'Tu t’attends à avoir tort environ 1 fois sur {n}.',
  '{names} are not in your group, so no group is chosen. A wager does not add anybody to a group.':
    {
      one: '{names} n’est pas dans ton groupe, donc aucun groupe n’est choisi. Un pari n’ajoute personne à un groupe.',
      other:
        '{names} ne sont pas dans ton groupe, donc aucun groupe n’est choisi. Un pari n’ajoute personne à un groupe.',
    },
  'When do you expect the result?': 'Quand attends-tu le résultat ?',
  '7 days earlier': '7 jours plus tôt',
  '1 day earlier': '1 jour plus tôt',
  '1 day later': '1 jour plus tard',
  '7 days later': '7 jours plus tard',
  'Usual days': 'Jours habituels',
  'In a week': 'Dans une semaine',
  'In a month': 'Dans un mois',
  'In a year': 'Dans un an',
  'No idea': 'Aucune idée',
  'Back to the form': 'Retour au formulaire',
  'Between {names}': 'Entre {names}',
  'Say what the wager is about.': 'Dis sur quoi porte le pari.',
  'Wager between {names}': 'Pari entre {names}',
  'Tap a friend to bet with them': 'Touche un ami pour parier ensemble',
  'Begin with something whose result you will know soon. Then you see how good your prediction was. Nobody here to bet with? Start with a prediction of your own.':
    'Commence par quelque chose dont tu connaîtras bientôt le résultat. Tu verras ainsi ce que valait ta prédiction. Personne ici avec qui parier ? Commence par une prédiction à toi.',
  'Each of them chooses an amount. The lowest one counts for everybody.':
    'Chaque personne choisit un montant. Le plus bas vaut pour tout le monde.',
  'Nobody is chosen. Tap yourself for a prediction, and others too for a wager.':
    'Personne n’est choisi. Touche-toi pour une prédiction, et d’autres aussi pour un pari.',
  'A wager needs two people. Tap yourself or somebody else.':
    'Un pari demande deux personnes. Touche-toi ou touche quelqu’un d’autre.',
  '{names} have accounts and bet there. Tap yourself to bet with them.': {
    one: '{names} a un compte et parie là-bas. Touche-toi pour parier ensemble.',
    other: '{names} ont un compte et parient là-bas. Touche-toi pour parier ensemble.',
  },
}

export default fr
