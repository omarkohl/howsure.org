/**
 * What the server says when it refuses something. It only speaks English, and `translated` looks here. A value that the
 * server has put into the text is `{_a}`, `{_b}` and so on.
 */
const server = {
  // Who, and from where
  'This is the address of this account already.': 'C’est déjà l’adresse de ce compte.',
  'This address has an account of its own. Use another one, or let its owner delete that account first.':
    'Cette adresse a son propre compte. Utilises-en une autre, ou fais d’abord supprimer ce compte.',
  'Only an admin of this site can do this.': 'Seul un admin de ce site peut faire cela.',
  'There is no such group.': 'Ce groupe n’existe pas.',
  'Choose a username first.': 'Choisis d’abord un nom d’utilisateur.',
  'This is not an email address.': 'Ce n’est pas une adresse e-mail.',
  'This is the address of your account already.': 'C’est déjà l’adresse de ton compte.',
  'This address has got an account of its own in the meantime. Log in with it to delete that one, or use another address.':
    'Cette adresse a reçu son propre compte entre-temps. Connecte-toi avec pour le supprimer, ou utilise une autre adresse.',
  'There were 3 mails to this address within an hour. Use the last one, or try again later.':
    '3 e-mails ont été envoyés à cette adresse en une heure. Utilise le dernier, ou réessaie plus tard.',
  'Too many mails were asked for from your connection. Try again in an hour.':
    'Trop d’e-mails ont été demandés depuis ta connexion. Réessaie dans une heure.',
  'This site cannot send more mails today. Try again tomorrow.':
    'Ce site ne peut plus envoyer d’e-mails aujourd’hui. Réessaie demain.',
  'The mail could not be sent. Check the address, or try again later.':
    'L’e-mail n’a pas pu être envoyé. Vérifie l’adresse, ou réessaie plus tard.',
  'This mail is too old, was used already, or the code was wrong too often. Ask for a new one.':
    'Cet e-mail est trop ancien, a déjà servi, ou le code était faux trop souvent. Demandes-en un nouveau.',
  'The code is not right. That was the last try: ask for a new mail.':
    'Le code n’est pas bon. C’était le dernier essai : demande un nouvel e-mail.',
  'The code is not right. You have one more try.': 'Le code n’est pas bon. Il te reste un essai.',
  'The code is not right. You have {_a} more tries.':
    'Le code n’est pas bon. Il te reste {_a} essais.',
  'This link does not work any more.': 'Ce lien ne fonctionne plus.',
  'This link does not work any more. Ask for a new one.':
    'Ce lien ne fonctionne plus. Demandes-en un nouveau.',
  'This browser is logged in to another account now. Nothing was changed.':
    'Ce navigateur est maintenant connecté à un autre compte. Rien n’a été changé.',
  'This page is older than the server. Load it again: what you have typed stays.':
    'Cette page est plus ancienne que le serveur. Recharge-la : ce que tu as écrit reste.',
  'Use 3 to 20 characters: a-z, 0-9, - and _.': 'Utilise de 3 à 20 caractères : a-z, 0-9, - et _.',
  'The name must have 1 to 50 visible characters.':
    'Le nom doit avoir de 1 à 50 caractères visibles.',
  'This name is taken.': 'Ce nom est déjà pris.',
  'You have changed your username 3 times within a day. Try again tomorrow.':
    'Tu as changé ton nom d’utilisateur 3 fois en un jour. Réessaie demain.',
  'There is no such language.': 'Cette langue n’existe pas.',
  'There is no such unit.': 'Cette unité n’existe pas.',
  'There is no such amount.': 'Ce montant n’existe pas.',
  'There is no such date format.': 'Ce format de date n’existe pas.',
  'This picture cannot be used. Choose another one.':
    'Cette image ne peut pas être utilisée. Choisis-en une autre.',
  'You cannot block yourself.': 'Tu ne peux pas te bloquer toi-même.',

  // Requests
  'The body must be application/json.': 'Le contenu doit être application/json.',
  'This is too much text. Make it shorter.': 'C’est trop de texte. Raccourcis-le.',
  'The app and the server do not have the same version. Load the page again.':
    'L’application et le serveur n’ont pas la même version. Recharge la page.',
  'This request comes from another site.': 'Cette requête vient d’un autre site.',
  'The database does not answer.': 'La base de données ne répond pas.',
  'Something went wrong on the server.': 'Un problème est survenu sur le serveur.',
  'This does not exist, or it is not shared with you.':
    'Ceci n’existe pas, ou n’est pas partagé avec toi.',
  'You are not allowed to do this.': 'Tu n’as pas le droit de faire cela.',
  'This was changed in the meantime. Nothing was saved.':
    'Ceci a changé entre-temps. Rien n’a été enregistré.',
  'This was made in the future.': 'Ceci a été fait dans le futur.',
  'This was made before 1970.': 'Ceci a été fait avant 1970.',
  'The kind of the list is not known.': 'Le type de la liste n’est pas connu.',

  // Claims
  'The claim is longer than {_a} characters.': 'L’affirmation dépasse {_a} caractères.',
  'The details are longer than {_a} characters.': 'Les détails dépassent {_a} caractères.',
  'The note is longer than {_a} characters.': 'La note dépasse {_a} caractères.',
  'The expected date is not a date.': 'La date attendue n’est pas une date.',
  'A claim has {_a} to {_b} outcomes.': 'Une affirmation a de {_a} à {_b} options.',
  'The name of an outcome is longer than {_a} characters.':
    'Le nom d’une option dépasse {_a} caractères.',
  'Each outcome needs a number.': 'Chaque option a besoin d’un nombre.',
  'Each number must be between 0% and 100%.': 'Chaque nombre doit être entre 0 % et 100 %.',
  'This outcome does not belong to the claim.': 'Cette option n’appartient pas à l’affirmation.',
  'New numbers belong into a new entry.': 'De nouveaux nombres vont dans une nouvelle entrée.',
  'Other outcomes need new numbers.': 'D’autres options demandent de nouveaux nombres.',
  'Outcomes that stay keep their order, new ones come after them.':
    'Les options qui restent gardent leur ordre, les nouvelles viennent après.',
  'Outcomes can only be added or removed before there is a second entry or a wager.':
    'On ne peut ajouter ou retirer des options qu’avant une deuxième entrée ou un pari.',
  'This is the only entry. Delete the whole prediction instead.':
    'C’est la seule entrée. Supprime plutôt toute la prédiction.',
  'You have made a copy of this. Private numbers belong there now.':
    'Tu en as fait une copie. Les nombres privés vont maintenant là-bas.',
  'The version of the claim is missing.': 'La version de l’affirmation manque.',

  // Wagers
  'The unit of the wager is not known.': 'L’unité du pari n’est pas connue.',
  'A wager needs {_a} to {_b} people.': 'Un pari demande de {_a} à {_b} personnes.',
  'A wager needs {_a} to {_b} people, open invitations included.':
    'Un pari demande de {_a} à {_b} personnes, invitations en attente comprises.',
  'Only one of the people is you.': 'Une seule des personnes, c’est toi.',
  'Each person needs a name.': 'Chaque personne a besoin d’un nom.',
  'Each guest needs a name.': 'Chaque personne sans compte a besoin d’un nom.',
  'The name of a person is longer than {_a} characters.':
    'Le nom d’une personne dépasse {_a} caractères.',
  'The name of a guest is longer than {_a} characters.':
    'Le nom d’une personne sans compte dépasse {_a} caractères.',
  'A guest cannot have the name {_a}, as that is you.':
    'Une personne sans compte ne peut pas s’appeler {_a}, car c’est toi.',
  'Somebody else has the name {_a}. Nobody could tell who has to pay.':
    'Quelqu’un d’autre s’appelle {_a}. Personne ne saurait qui doit payer.',
  'You can only enter numbers for yourself and your guests.':
    'Tu ne peux saisir des nombres que pour toi et pour les personnes sans compte que tu as ajoutées.',
  'You have no wager with a guest of this name.':
    'Tu n’as aucun pari avec une personne sans compte de ce nom.',
  'This is a wager already.': 'C’est déjà un pari.',
  'This is not a wager.': 'Ce n’est pas un pari.',
  'This is part of the wager. It cannot be deleted.':
    'Ceci fait partie du pari. On ne peut pas le supprimer.',
  'Others with an account take part, so you cannot decide this alone.':
    'D’autres personnes avec un compte participent, tu ne peux donc pas décider sans elles.',
  'This waits for people. It has to start or end first.':
    'Ceci attend des personnes. Il faut d’abord commencer ou arrêter.',
  'This has started or ended in the meantime. Nothing was saved.':
    'Ceci a commencé ou pris fin entre-temps. Rien n’a été enregistré.',
  'At least two people have to be ready.': 'Au moins deux personnes doivent être prêtes.',
  'This round cannot be cancelled.': 'Ce pari ne peut pas être annulé.',
  'There is no such round.': 'Ce pari n’existe pas.',
  'The payments of this wager have changed in the meantime. This change was not saved.':
    'Les paiements de ce pari ont changé entre-temps. Ce changement n’a pas été enregistré.',

  // Invitations
  'This person answers for themselves.': 'Cette personne répond elle-même.',
  'It is not known how to invite this person.': 'On ne sait pas comment inviter cette personne.',
  'It is not known what you expect.': 'On ne sait pas ce que tu attends.',
  'This invitation does not work any more.': 'Cette invitation ne fonctionne plus.',
  'You can give 20 invitations a day, renewed ones included. Try again tomorrow.':
    'Tu peux envoyer 20 invitations par jour, y compris les renouvelées. Réessaie demain.',
  'Nobody has this username.': 'Personne n’a ce nom d’utilisateur.',
  'Nobody has the username {_a}.': 'Personne n’a le nom d’utilisateur {_a}.',
  'You have typed 20 usernames today that nobody has. Try again tomorrow, or invite with a link.':
    'Aujourd’hui, tu as écrit 20 noms d’utilisateur que personne n’a. Réessaie demain, ou invite avec un lien.',
  'You take part already.': 'Tu participes déjà.',
  'This link is for your guest. Send it to them.':
    'Ce lien est pour la personne sans compte que tu as ajoutée. Envoie-le-lui.',

  // The result
  'There is a result already. Remove it first.': 'Il y a déjà un résultat. Retire-le d’abord.',
  'The day of the result is not a date.': 'Le jour du résultat n’est pas une date.',
  'The day of the result is in the future.': 'Le jour du résultat est dans le futur.',
  'The day of the result is over, but its end is missing.':
    'Le jour du résultat est passé, mais sa fin manque.',
  'The day of the result and its end do not fit together.':
    'Le jour du résultat et sa fin ne vont pas ensemble.',

  // Questions to all
  'It is not known what you propose.': 'On ne sait pas ce que tu proposes.',
  'This is the result already.': 'C’est déjà le résultat.',
  'Say whether you agree.': 'Dis si tu es d’accord.',
  'You can change the text without asking anybody.':
    'Tu peux changer le texte sans demander à personne.',
  'It is not known what you have seen.': 'On ne sait pas ce que tu as vu.',
  'The outcomes stay the same, only their names can change.':
    'Les options restent les mêmes, seuls leurs noms peuvent changer.',
  'This is the text already.': 'C’est déjà le texte.',
  'Somebody has said what happened. First all have to agree about that.':
    'Quelqu’un a dit ce qui s’est passé. Il faut d’abord que tout le monde se mette d’accord là-dessus.',
  'It is proposed to cancel a round. First that has to be decided.':
    'Il est proposé d’annuler un pari. Il faut d’abord décider cela.',
  'It is proposed to change the text. First that has to be decided.':
    'Il est proposé de changer le texte. Il faut d’abord décider cela.',
  'There is a public link already.': 'Il y a déjà un lien public.',
  'The notes of others cannot be public.': 'Les notes des autres ne peuvent pas être publiques.',
  'It is proposed who sees the wager. First that has to be decided.':
    'Il est proposé qui voit le pari. Il faut d’abord décider cela.',
  'This was decided, withdrawn or replaced in the meantime. Nothing was changed.':
    'Ceci a été décidé, retiré ou remplacé entre-temps. Rien n’a été changé.',

  // Groups
  '{_a} is in the group already.': '{_a} est déjà dans le groupe.',
  '{_a} is invited already.': '{_a} a déjà une invitation.',
  'The name is longer than {_a} characters.': 'Le nom dépasse {_a} caractères.',
  'The group does not see this wager.': 'Le groupe ne voit pas ce pari.',
  'The group sees this wager already.': 'Le groupe voit déjà ce pari.',
  'This group does not exist, or you are not in it.':
    'Ce groupe n’existe pas, ou tu n’en fais pas partie.',
  'The others have not agreed that this group sees the wager. Make a copy to share your own numbers.':
    'Les autres n’ont pas accepté que ce groupe voie le pari. Fais une copie pour partager tes propres nombres.',
  'Only an admin of the group can do this.': 'Seul un admin du groupe peut faire cela.',
  'This person is not in the group.': 'Cette personne n’est pas dans le groupe.',
  'This group has 100 members already. That is the most.':
    'Ce groupe a déjà 100 membres. C’est le maximum.',
  'You are in 50 groups already. That is the most.':
    'Tu es déjà dans 50 groupes. C’est le maximum.',
  'There were 12 mails to this address within a day. Use the last one, or try again tomorrow.':
    '12 e-mails ont été envoyés à cette adresse en un jour. Utilise le dernier, ou réessaie demain.',
  'You have sent enough mails for today. Send the link yourself, for example in a chat.':
    'Tu as envoyé assez d’e-mails pour aujourd’hui. Envoie le lien toi-même, par exemple par messagerie.',
  'This address has got enough mails for today. Send the link yourself, for example in a chat.':
    'Cette adresse a reçu assez d’e-mails pour aujourd’hui. Envoie le lien toi-même, par exemple par messagerie.',
  'This person wants no mails from here. Send them the link yourself.':
    'Cette personne ne veut pas d’e-mails d’ici. Envoie-lui le lien toi-même.',
  'This browser cannot get notifications from here.':
    'Ce navigateur ne peut pas recevoir de notifications d’ici.',
} as const

export default server
