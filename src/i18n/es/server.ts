/**
 * What the server says when it refuses something. It only speaks English, and `translated` looks here. A value that the
 * server has put into the text is `{_a}`, `{_b}` and so on.
 */
const server = {
  // Who, and from where
  'This is the address of this account already.': 'Esta ya es la dirección de esta cuenta.',
  'This address has an account of its own. Use another one, or let its owner delete that account first.':
    'Esta dirección tiene una cuenta propia. Usa otra, o haz que se borre primero esa cuenta.',
  'Only an admin of this site can do this.': 'Solo un admin de este sitio puede hacer esto.',
  'There is no such group.': 'Este grupo no existe.',
  'Choose a username first.': 'Elige primero un nombre de usuario.',
  'This is not an email address.': 'Esto no es un correo electrónico.',
  'This is the address of your account already.': 'Esta ya es la dirección de tu cuenta.',
  'This address has got an account of its own in the meantime. Log in with it to delete that one, or use another address.':
    'Mientras tanto, esta dirección ha recibido una cuenta propia. Inicia sesión con ella para borrar esa cuenta, o usa otra dirección.',
  'There were 3 mails to this address within an hour. Use the last one, or try again later.':
    'Se enviaron 3 correos a esta dirección en una hora. Usa el último o inténtalo más tarde.',
  'Too many mails were asked for from your connection. Try again in an hour.':
    'Se han pedido demasiados correos desde tu conexión. Inténtalo dentro de una hora.',
  'This site cannot send more mails today. Try again tomorrow.':
    'Este sitio no puede enviar más correos hoy. Inténtalo mañana.',
  'The mail could not be sent. Check the address, or try again later.':
    'No se pudo enviar el correo. Comprueba la dirección o inténtalo más tarde.',
  'This mail is too old, was used already, or the code was wrong too often. Ask for a new one.':
    'Este correo es demasiado antiguo, ya se usó, o el código se escribió mal demasiadas veces. Pide uno nuevo.',
  'The code is not right. That was the last try: ask for a new mail.':
    'El código no es correcto. Era el último intento: pide un correo nuevo.',
  'The code is not right. You have one more try.': 'El código no es correcto. Te queda un intento.',
  'The code is not right. You have {_a} more tries.':
    'El código no es correcto. Te quedan {_a} intentos.',
  'This link does not work any more.': 'Este enlace ya no funciona.',
  'This link does not work any more. Ask for a new one.':
    'Este enlace ya no funciona. Pide uno nuevo.',
  'This browser is logged in to another account now. Nothing was changed.':
    'Este navegador tiene ahora la sesión de otra cuenta. No se ha cambiado nada.',
  'This page is older than the server. Load it again: what you have typed stays.':
    'Esta página es más antigua que el servidor. Vuelve a cargarla: lo que has escrito se conserva.',
  'Use 3 to 20 characters: a-z, 0-9, - and _.': 'Usa de 3 a 20 caracteres: a-z, 0-9, - y _.',
  'The name must have 1 to 50 visible characters.':
    'El nombre debe tener de 1 a 50 caracteres visibles.',
  'This name is taken.': 'Este nombre ya está ocupado.',
  'You have changed your username 3 times within a day. Try again tomorrow.':
    'Has cambiado tu nombre de usuario 3 veces en un día. Inténtalo mañana.',
  'There is no such language.': 'Este idioma no existe.',
  'There is no such unit.': 'Esta unidad no existe.',
  'There is no such amount.': 'Esta cantidad no existe.',
  'There is no such date format.': 'Este formato de fecha no existe.',
  'This picture cannot be used. Choose another one.': 'Esta imagen no se puede usar. Elige otra.',
  'You cannot block yourself.': 'No puedes bloquearte a ti.',

  // Requests
  'The body must be application/json.': 'El contenido debe ser application/json.',
  'This is too much text. Make it shorter.': 'Es demasiado texto. Acórtalo.',
  'The app and the server do not have the same version. Load the page again.':
    'La aplicación y el servidor no tienen la misma versión. Vuelve a cargar la página.',
  'This request comes from another site.': 'Esta petición viene de otro sitio.',
  'The database does not answer.': 'La base de datos no responde.',
  'Something went wrong on the server.': 'Algo ha fallado en el servidor.',
  'This does not exist, or it is not shared with you.': 'Esto no existe, o no se comparte contigo.',
  'You are not allowed to do this.': 'No tienes permiso para hacer esto.',
  'This was changed in the meantime. Nothing was saved.':
    'Esto ha cambiado mientras tanto. No se ha guardado nada.',
  'This was made in the future.': 'Esto se hizo en el futuro.',
  'This was made before 1970.': 'Esto se hizo antes de 1970.',
  'The kind of the list is not known.': 'No se conoce el tipo de lista.',

  // Claims
  'The claim is longer than {_a} characters.': 'La afirmación tiene más de {_a} caracteres.',
  'The details are longer than {_a} characters.': 'Los detalles tienen más de {_a} caracteres.',
  'The note is longer than {_a} characters.': 'La nota tiene más de {_a} caracteres.',
  'The expected date is not a date.': 'La fecha esperada no es una fecha.',
  'A claim has {_a} to {_b} outcomes.': 'Una afirmación tiene de {_a} a {_b} opciones.',
  'The name of an outcome is longer than {_a} characters.':
    'El nombre de una opción tiene más de {_a} caracteres.',
  'Each outcome needs a number.': 'Cada opción necesita un número.',
  'Each number must be between 0% and 100%.': 'Cada número debe estar entre 0 % y 100 %.',
  'This outcome does not belong to the claim.': 'Esta opción no es de la afirmación.',
  'New numbers belong into a new entry.': 'Los números nuevos van en una entrada nueva.',
  'Other outcomes need new numbers.': 'Otras opciones necesitan números nuevos.',
  'Outcomes that stay keep their order, new ones come after them.':
    'Las opciones que se quedan conservan su orden, las nuevas van detrás.',
  'Outcomes can only be added or removed before there is a second entry or a wager.':
    'Solo se pueden añadir o quitar opciones antes de que haya una segunda entrada o una apuesta.',
  'This is the only entry. Delete the whole prediction instead.':
    'Esta es la única entrada. Borra la predicción entera.',
  'You have made a copy of this. Private numbers belong there now.':
    'Has hecho una copia de esto. Los números privados van ahora allí.',
  'The version of the claim is missing.': 'Falta la versión de la afirmación.',

  // Wagers
  'The unit of the wager is not known.': 'No se conoce la unidad de la apuesta.',
  'A wager needs {_a} to {_b} people.': 'Una apuesta necesita de {_a} a {_b} personas.',
  'A wager needs {_a} to {_b} people, open invitations included.':
    'Una apuesta necesita de {_a} a {_b} personas, contando las invitaciones abiertas.',
  'Only one of the people is you.': 'Solo una de las personas eres tú.',
  'Each person needs a name.': 'Cada persona necesita un nombre.',
  'Each guest needs a name.': 'Cada persona sin cuenta necesita un nombre.',
  'The name of a person is longer than {_a} characters.':
    'El nombre de una persona tiene más de {_a} caracteres.',
  'The name of a guest is longer than {_a} characters.':
    'El nombre de una persona sin cuenta tiene más de {_a} caracteres.',
  'A guest cannot have the name {_a}, as that is you.':
    'Una persona sin cuenta no puede llamarse {_a}, porque así te llamas tú.',
  'Somebody else has the name {_a}. Nobody could tell who has to pay.':
    'Otra persona se llama {_a}. Nadie sabría quién tiene que pagar.',
  'You can only enter numbers for yourself and your guests.':
    'Solo puedes escribir números tuyos y de las personas sin cuenta que has añadido.',
  'You have no wager with a guest of this name.':
    'No tienes ninguna apuesta con una persona sin cuenta que se llame así.',
  'This is a wager already.': 'Esto ya es una apuesta.',
  'This is not a wager.': 'Esto no es una apuesta.',
  'This is part of the wager. It cannot be deleted.':
    'Esto forma parte de la apuesta. No se puede borrar.',
  'Others with an account take part, so you cannot decide this alone.':
    'Participan otras personas con cuenta, así que no puedes decidirlo por tu cuenta.',
  'This waits for people. It has to start or end first.':
    'Esto espera a otras personas. Primero tiene que empezar o terminar.',
  'This has started or ended in the meantime. Nothing was saved.':
    'Esto ha empezado o terminado mientras tanto. No se ha guardado nada.',
  'At least two people have to be ready.': 'Al menos dos personas tienen que estar listas.',
  'This round cannot be cancelled.': 'Esta apuesta no se puede cancelar.',
  'There is no such round.': 'Esta apuesta no existe.',
  'The payments of this wager have changed in the meantime. This change was not saved.':
    'Los pagos de esta apuesta han cambiado mientras tanto. Este cambio no se ha guardado.',

  // Invitations
  'This person answers for themselves.': 'Esta persona responde por su cuenta.',
  'It is not known how to invite this person.': 'No se sabe cómo invitar a esta persona.',
  'It is not known what you expect.': 'No se sabe qué esperas.',
  'This invitation does not work any more.': 'Esta invitación ya no funciona.',
  'You can give 20 invitations a day, renewed ones included. Try again tomorrow.':
    'Puedes enviar 20 invitaciones al día, contando las renovadas. Inténtalo mañana.',
  'Nobody has this username.': 'Nadie tiene este nombre de usuario.',
  'Nobody has the username {_a}.': 'Nadie tiene el nombre de usuario {_a}.',
  'You have typed 20 usernames today that nobody has. Try again tomorrow, or invite with a link.':
    'Hoy has escrito 20 nombres de usuario que nadie tiene. Inténtalo mañana o invita con un enlace.',
  'You take part already.': 'Ya participas.',
  'This link is for your guest. Send it to them.':
    'Este enlace es para la persona sin cuenta que has añadido. Envíaselo.',

  // The result
  'There is a result already. Remove it first.': 'Ya hay un resultado. Quítalo primero.',
  'The day of the result is not a date.': 'El día del resultado no es una fecha.',
  'The day of the result is in the future.': 'El día del resultado está en el futuro.',
  'The day of the result is over, but its end is missing.':
    'El día del resultado ha pasado, pero falta su final.',
  'The day of the result and its end do not fit together.':
    'El día del resultado y su final no encajan.',

  // Questions to all
  'It is not known what you propose.': 'No se sabe qué propones.',
  'This is the result already.': 'Este ya es el resultado.',
  'Say whether you agree.': 'Di si estás de acuerdo.',
  'You can change the text without asking anybody.':
    'Puedes cambiar el texto sin preguntar a nadie.',
  'It is not known what you have seen.': 'No se sabe qué has visto.',
  'The outcomes stay the same, only their names can change.':
    'Las opciones siguen siendo las mismas, solo pueden cambiar sus nombres.',
  'This is the text already.': 'Este ya es el texto.',
  'Somebody has said what happened. First all have to agree about that.':
    'Alguien ha dicho qué pasó. Primero todos tienen que ponerse de acuerdo sobre eso.',
  'It is proposed to cancel a round. First that has to be decided.':
    'Se propone cancelar una apuesta. Primero hay que decidir eso.',
  'It is proposed to change the text. First that has to be decided.':
    'Se propone cambiar el texto. Primero hay que decidir eso.',
  'There is a public link already.': 'Ya hay un enlace público.',
  'The notes of others cannot be public.': 'Las notas de otras personas no pueden ser públicas.',
  'It is proposed who sees the wager. First that has to be decided.':
    'Se propone quién ve la apuesta. Primero hay que decidir eso.',
  'This was decided, withdrawn or replaced in the meantime. Nothing was changed.':
    'Esto se decidió, se retiró o se reemplazó mientras tanto. No se ha cambiado nada.',

  // Groups
  '{_a} is in the group already.': '{_a} ya está en el grupo.',
  '{_a} is invited already.': '{_a} ya tiene una invitación.',
  'The name is longer than {_a} characters.': 'El nombre tiene más de {_a} caracteres.',
  'The group does not see this wager.': 'El grupo no ve esta apuesta.',
  'The group sees this wager already.': 'El grupo ya ve esta apuesta.',
  'This group does not exist, or you are not in it.': 'Este grupo no existe, o no estás en él.',
  'The others have not agreed that this group sees the wager. Make a copy to share your own numbers.':
    'Los demás no han aceptado que este grupo vea la apuesta. Haz una copia para compartir tus propios números.',
  'Only an admin of the group can do this.': 'Solo un admin del grupo puede hacer esto.',
  'This person is not in the group.': 'Esta persona no está en el grupo.',
  'This group has 100 members already. That is the most.':
    'Este grupo ya tiene 100 integrantes. Es el máximo.',
  'You are in 50 groups already. That is the most.': 'Ya estás en 50 grupos. Es el máximo.',
  'There were 12 mails to this address within a day. Use the last one, or try again tomorrow.':
    'Se enviaron 12 correos a esta dirección en un día. Usa el último o inténtalo mañana.',
  'You have sent enough mails for today. Send the link yourself, for example in a chat.':
    'Has enviado suficientes correos por hoy. Envía tú el enlace, por ejemplo en un chat.',
  'This address has got enough mails for today. Send the link yourself, for example in a chat.':
    'Esta dirección ha recibido suficientes correos por hoy. Envía tú el enlace, por ejemplo en un chat.',
  'This person wants no mails from here. Send them the link yourself.':
    'Esta persona no quiere correos de aquí. Envíale tú el enlace.',
  'This browser cannot get notifications from here.':
    'Este navegador no puede recibir notificaciones desde aquí.',
} as const

export default server
