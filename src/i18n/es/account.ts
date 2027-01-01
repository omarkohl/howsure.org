/** Account, groups, statistics, payments, login, and saving a wager of the calculator */
const account = {
  // Account
  'Your name is {name} now.': 'Ahora tu nombre es {name}.',
  'You have no name now, only your username.': 'Ahora no tienes nombre, solo tu nombre de usuario.',
  'Site admin': 'Administrar el sitio',
  'You cannot change something here without it.': 'Sin ella no puedes cambiar nada aquí.',
  'New accounts': 'Cuentas nuevas',
  'In total': 'En total',
  'How much the site is used': 'Cuánto se usa el sitio',
  '{active} of {accounts} accounts were here in the last 30 days and are still logged in.':
    '{active} de {accounts} cuentas estuvieron aquí en los últimos 30 días y siguen con la sesión iniciada.',
  'Accepted invitations to wagers: {count}': 'Invitaciones a apuestas aceptadas: {count}',
  'Accounts in two or more wagers: {count}': 'Cuentas en dos o más apuestas: {count}',
  'What was made in each month': 'Lo que se creó cada mes',
  Month: 'Mes',
  'What was deleted does not count any more, also not in earlier months.':
    'Lo que se borró ya no cuenta, tampoco en los meses anteriores.',
  '{username} logs in with {email} now, and is logged out on all devices.':
    '{username} inicia sesión ahora con {email}, y su sesión se ha cerrado en todos los dispositivos.',
  'The notice to the old address has not gone out yet.':
    'El aviso a la dirección anterior todavía no ha salido.',
  'Somebody has lost their mailbox': 'Alguien ha perdido su buzón de correo',
  '{username} gets the address {email}.': '{username} recibe la dirección {email}.',
  'Whoever has the new address gets the whole account, with all private predictions. First make sure who is asking, and that the address is right: let them write to you from it, and call them.':
    'Quien tenga la dirección nueva recibe toda la cuenta, con todas las predicciones privadas. Asegúrate primero de quién lo pide y de que la dirección es correcta: que te escriba desde ella, y llama a esa persona.',
  'We send a code to your own address. After the change, the old address gets a notice, if it still works.':
    'Enviamos un código a tu propia dirección. Después del cambio, la dirección anterior recibe un aviso, si todavía funciona.',
  '{username} is an admin of this group now.': '{username} ahora es admin de este grupo.',
  'The admins of a group do not answer': 'Los admins de un grupo no responden',
  'Make another member an admin. Ask them for the address of the page of the group.':
    'Nombra admin a otra persona del grupo. Pídele la dirección de la página del grupo.',
  'Address of the group': 'Dirección del grupo',
  'Username of the member': 'Nombre de usuario de esa persona',
  'Your username is {username} now.': 'Ahora tu nombre de usuario es {username}.',
  'Your address is changed. From now on, the mails to log in go to {address}. Your other devices are logged out.':
    'Tu dirección ha cambiado. A partir de ahora, los correos para iniciar sesión van a {address}. En tus otros dispositivos se ha cerrado la sesión.',
  'Delete account': 'Borrar la cuenta',
  'You cannot delete the account without it.': 'Sin ella no puedes borrar la cuenta.',
  'You cannot change something here, or log out, without it.':
    'Sin ella no puedes cambiar nada aquí ni cerrar sesión.',
  'Name, shown instead of your username': 'Nombre, se muestra en lugar de tu nombre de usuario',
  'None yet': 'Ninguno todavía',
  'None yet.': 'Ninguno todavía.',
  'Change name': 'Cambiar el nombre',
  Change: 'Cambiar',
  'Add name': 'Añadir un nombre',
  Add: 'Añadir',
  'Username, nobody else has the same one': 'Nombre de usuario, nadie más tiene el mismo',
  'Change username': 'Cambiar el nombre de usuario',
  'Choose one': 'Elegir uno',
  'Email address, only you see it': 'Correo electrónico, solo lo ves tú',
  'Change email address': 'Cambiar el correo electrónico',
  Mails: 'Correos',
  'Logging out deletes this.': 'Al cerrar sesión se borra esto.',
  'Your data': 'Tus datos',
  'One file with everything that this site has stored about you.':
    'Un archivo con todo lo que este sitio ha guardado sobre ti.',
  'Send me a mail when the day has come on which I expect a result, one for each prediction or wager':
    'Enviarme un correo cuando llegue el día en que espero un resultado, uno por cada predicción o apuesta',
  'You get a mail when a result is expected.': 'Recibes un correo cuando se espera un resultado.',
  'You get no mails about expected results any more.':
    'Ya no recibes correos sobre resultados esperados.',
  'Send me a mail when somebody invites me to a wager':
    'Enviarme un correo cuando alguien me invite a una apuesta',
  'You get a mail when somebody invites you.': 'Recibes un correo cuando alguien te invita.',
  'You get no mails about invitations any more. Your start page still shows them.':
    'Ya no recibes correos sobre invitaciones. Tu página de inicio las sigue mostrando.',
  'Send me a mail when somebody proposes the result of a wager in which I take part, another text for it or who sees it, and a reminder if I do not answer':
    'Enviarme un correo cuando alguien proponga el resultado de una apuesta en la que participo, otro texto o quién la ve, y un recordatorio si no respondo',
  'You get a mail when somebody proposes a result or asks something else about a wager.':
    'Recibes un correo cuando alguien propone un resultado o pregunta otra cosa sobre una apuesta.',
  'You get no mails about results and other questions any more. Your start page still shows them. If you do not answer for 7 days, that can count as a yes.':
    'Ya no recibes correos sobre resultados y otras preguntas. Tu página de inicio los sigue mostrando. Si no respondes en 7 días, puede contar como un sí.',

  // Blocked people
  'Say whom you want to block.': 'Di a quién quieres bloquear.',
  '{username} is blocked.': 'Has bloqueado a {username}.',
  '{username} is not blocked any more.': 'Ya no bloqueas a {username}.',
  'Blocked people': 'Personas bloqueadas',
  'Their invitations do not appear on your start page, and you get no mails about them. They do not notice. Wagers that you have together go on as before, also with mails and notifications, and a link that they send you still works.':
    'Sus invitaciones no aparecen en tu página de inicio, y no recibes correos sobre ellas. No se dan cuenta. Las apuestas que tienen en común siguen como antes, también con correos y notificaciones, y un enlace que te envíen sigue funcionando.',
  'You have blocked nobody.': 'No has bloqueado a nadie.',
  Blocked: 'Bloqueadas',
  'Unblock {username}': 'Desbloquear a {username}',
  Unblock: 'Desbloquear',
  'Username to block': 'Nombre de usuario que quieres bloquear',

  // Statistics
  'Do things happen as often as you say?': '¿Pasan las cosas tan a menudo como dices?',
  'Do things happen as often as {name} says?': '¿Pasan las cosas tan a menudo como dice {name}?',
  'Does {name} get better?': '¿Mejora {name}?',
  'The numbers are spread out too much to tell yet. This needs at least three results with similar numbers.':
    'Los números están demasiado dispersos para saberlo. Hacen falta al menos tres resultados con números parecidos.',
  'On the line, things called 70% likely happened 70% of the time. Below it, they happened less often than that, above it more often.':
    'En la línea, lo que se dijo con un 70 % pasó el 70 % de las veces. Por debajo pasó menos a menudo, por encima más a menudo.',
  'What was said against what happened. The table below has the same numbers.':
    'Lo que se dijo frente a lo que pasó. La tabla de abajo tiene los mismos números.',
  Said: 'Dicho',
  'It happened': 'Pasó',
  'What was said against what happened': 'Lo que se dijo frente a lo que pasó',
  'On average': 'De media',
  Happened: 'Pasó',
  'With two outcomes, “Yes 8%” counts as “No 92%”.':
    'Con dos opciones, «Sí 8 %» cuenta como «No 92 %».',
  'If you changed your mind, each number counts for as long as you kept it.':
    'Si cambiaste de opinión, cada número cuenta por el tiempo que lo mantuviste.',
  'Groups with fewer than 3 results are left out.':
    'Los grupos con menos de 3 resultados no se muestran.',
  'Do you get better?': '¿Mejoras?',
  'The higher, the better: 0 is perfect. The results are in the order in which they were known.':
    'Cuanto más alto, mejor: 0 es perfecto. Los resultados están en el orden en que se conocieron.',
  'The scores, one result after the other. The table with the same wagers and predictions has the numbers.':
    'Las puntuaciones, resultado a resultado. La tabla con las mismas apuestas y predicciones tiene los números.',
  '{claim}{day} · average {value}': '{claim}{day} · media {value}',
  'one result': 'un resultado',
  'average of the last {WINDOW}': 'media de los últimos {WINDOW}',
  'blind guess: {value}': 'a ciegas: {value}',
  'Nothing is finished yet. As soon as one of your predictions has a result, you see here how good it was.':
    'Aún no ha terminado nada. En cuanto una de tus predicciones tenga un resultado, verás aquí lo buena que fue.',
  'With fewer than {n}, the numbers still say more about luck than about skill.':
    'Con menos de {n}, los números dicen más sobre la suerte que sobre la habilidad.',
  'There is no score: these results were known before your first number, or your numbers count in your own copy.':
    'No hay puntuación: estos resultados se conocían antes de tu primer número, o tus números cuentan en tu propia copia.',
  'Average score': 'Puntuación media',
  'Lead over a blind guess': 'Ventaja sobre adivinar a ciegas',
  '100% is perfect, 0% is as good as guessing.': '100 % es perfecto, 0 % es como adivinar.',
  'Your favorite happened': 'Tu favorita se cumplió',
  'The favorite happened': 'La favorita se cumplió',
  '{right} of {claims} times. It got {percent} on average.':
    '{right} de {claims} veces. Le dio un {percent} de media.',
  '{right} of {claims} times. You gave it {percent} on average.':
    '{right} de {claims} veces. Le diste un {percent} de media.',
  'There never was one: the most likely outcomes were equally likely.':
    'Nunca hubo una: las opciones más probables eran igual de probables.',
  'Changing your mind': 'Cambiar de opinión',
  'The scores of your first and of your last numbers, for the {n} claims that you updated.': {
    one: 'Las puntuaciones de tus primeros y de tus últimos números, en la {n} afirmación que actualizaste.',
    other:
      'Las puntuaciones de tus primeros y de tus últimos números, en las {n} afirmaciones que actualizaste.',
  },
  'Update your numbers when you learn something new. Then you see here whether that helps.':
    'Actualiza tus números cuando sepas algo nuevo. Así verás aquí si ayuda.',
  'The score is the Brier score: 0 is perfect, 2 is the worst.':
    'La puntuación es la de Brier: 0 es perfecto, 2 es lo peor.',
  'In each claim, a number counts for as long as you kept it.':
    'En cada afirmación, un número cuenta por el tiempo que lo mantuviste.',
  'A blind guess gives every outcome the same probability.':
    'Adivinar a ciegas da a todas las opciones la misma probabilidad.',
  'You are a bit too sure.': 'Tienes un poco de exceso de confianza.',
  '{name} is a bit too sure.': '{name} tiene un poco de exceso de confianza.',
  '{name} could be more sure.': '{name} podría confiar más.',
  'You could be more sure.': 'Podrías confiar más.',
  'That fits well.': 'Encaja bien.',
  'It made no difference.': 'No cambió nada.',
  'It helped.': 'Ayudó.',
  'It did not help.': 'No ayudó.',
  'Your best calls': 'Tus mejores aciertos',
  'The best calls': 'Los mejores aciertos',
  'The biggest surprises': 'Las mayores sorpresas',
  'Your biggest surprises': 'Tus mayores sorpresas',
  'What the wagers brought': 'Lo que dejaron las apuestas',
  'Wins, losses and the balance': 'Ganancias, pérdidas y saldo',
  Balance: 'Saldo',
  Won: 'Ganado',
  Lost: 'Perdido',
  'The same as a blind guess.': 'Igual que adivinar a ciegas.',
  'Better than a blind guess, which gets {guess}.':
    'Mejor que adivinar a ciegas, que obtiene {guess}.',
  'Worse than a blind guess, which gets {guess}.':
    'Peor que adivinar a ciegas, que obtiene {guess}.',

  // Mail address, login and deletion
  'You cannot change the address without it.': 'Sin ella no puedes cambiar la dirección.',
  'Checking…': 'Comprobando…',
  'Change address': 'Cambiar la dirección',
  'Send again or change the address': 'Enviar otra vez o cambiar la dirección',
  'We send a code to your present address, then one to the new address. Nothing changes until you have entered both here.':
    'Enviamos un código a tu dirección actual y luego otro a la nueva. No cambia nada hasta que hayas escrito los dos aquí.',
  'First the code from your present address. Then we send one to the new address.':
    'Primero el código de tu dirección actual. Luego enviamos uno a la nueva.',
  'Now the code from your new address.': 'Ahora el código de tu dirección nueva.',
  'New email address': 'Nuevo correo electrónico',
  'Send code': 'Enviar código',
  'You cannot change the name without it.': 'Sin ella no puedes cambiar el nombre.',
  Code: 'Código',
  'We sent a mail to {address}.': 'Hemos enviado un correo a {address}.',
  'Enter the 6 digits, or open the link in it.':
    'Escribe los 6 dígitos o abre el enlace que contiene.',
  'Enter the 6 digits.': 'Escribe los 6 dígitos.',
  'Enter the 6 digits from the mail.': 'Escribe los 6 dígitos del correo.',
  'It can take a minute; look in the spam folder too.':
    'Puede tardar un minuto; mira también en la carpeta de spam.',
  'This deletes your username, your email address, and all your predictions and wagers, also those with guests. It happens at once, and nobody can bring them back. A wager that others with an account take part in stays for them, without your name and notes. Your numbers stay in it if it has started. Backups of this site can hold them for some time longer. So can your other devices, until you log out there.':
    'Esto borra tu nombre de usuario, tu correo electrónico y todas tus predicciones y apuestas, también las que tienes con personas sin cuenta. Ocurre al instante y nadie puede recuperarlas. Una apuesta en la que participan otras personas con cuenta se queda para ellas, sin tu nombre ni tus notas. Tus números siguen en ella si ya empezó. Las copias de seguridad de este sitio pueden conservarlos algún tiempo más. También tus otros dispositivos, hasta que cierres sesión en ellos.',
  'Your groups go on without you. If you are the only admin of one, whoever has been in it for the longest time becomes admin. A group with nobody else is deleted.':
    'Tus grupos siguen sin ti. Si en alguno solo tú eres admin, pasa a serlo quien lleve más tiempo en él. Un grupo sin nadie más se borra.',
  'You can make a new account with the same address. But nobody can take your username again, not even you, so that nobody is mistaken for you.':
    'Puedes crear una cuenta nueva con la misma dirección. Pero nadie puede volver a usar tu nombre de usuario, ni siquiera tú, para que no confundan a nadie contigo.',
  'This goes too.': 'Esto también se borra.',
  'Do you want to keep a copy? Download it first.':
    '¿Quieres conservar una copia? Descárgala primero.',
  'To go on, you need a code that we send to your address.':
    'Para continuar necesitas un código que enviamos a tu dirección.',
  'Deleting…': 'Borrando…',
  'Delete my account': 'Borrar mi cuenta',
  'Send again': 'Enviar otra vez',
  'Send me a code': 'Enviarme un código',
  'Preparing…': 'Preparando…',
  'Download everything': 'Descargar todo',
  'Log out on all devices': 'Cerrar sesión en todos los dispositivos',
  'You cannot log in without it.': 'Sin ella no puedes iniciar sesión.',
  'We send you a mail with a code. You need no password. If you have no account yet, this creates one: see what it stores and {link}.':
    'Te enviamos un correo con un código. No necesitas contraseña. Si aún no tienes cuenta, así se crea una: mira qué guarda y {link}.',
  'who can read it': 'quién puede leerlo',
  'Send mail': 'Enviar correo',
  'Enter the code of the last mail': 'Escribir el código del último correo',
  'Look into your mail': 'Mira tu correo',
  'Your wager is only in this browser: to save it, log in here, not on another device.':
    'Tu apuesta solo está en este navegador: para guardarla, inicia sesión aquí, no en otro dispositivo.',
  'Your prediction is only in this browser: to save it, log in here, not on another device.':
    'Tu predicción solo está en este navegador: para guardarla, inicia sesión aquí, no en otro dispositivo.',
  'Your result is only in this browser: to save it, log in here, not on another device.':
    'Tu resultado solo está en este navegador: para guardarlo, inicia sesión aquí, no en otro dispositivo.',
  'You opened the link from your mail.': 'Has abierto el enlace de tu correo.',
  'Checking the link…': 'Comprobando el enlace…',
  'You are logged in as {username} now.': 'Has iniciado sesión como {username}.',
  'Log in as {email}': 'Iniciar sesión como {email}',
  'You are logged in as {email}. You do not want an account? {link}':
    'Has iniciado sesión como {email}. ¿No quieres una cuenta? {link}',
  'Log out or delete the account': 'Cerrar sesión o borrar la cuenta',
  '3 to 20 characters: a-z, 0-9, - and _. Nobody else has the same one. Other people never see your email address.':
    'De 3 a 20 caracteres: a-z, 0-9, - y _. Nadie más tiene el mismo. Las demás personas nunca ven tu correo electrónico.',
  'Nobody can take “{replaces}” again after a change, not even you. So nobody is mistaken for you.':
    'Nadie podrá usar «{replaces}» después de un cambio, ni siquiera tú. Así no confunden a nadie contigo.',
  'You can change it later.': 'Puedes cambiarlo más tarde.',
  'Your name': 'Tu nombre',
  'What your friends call you, such as Bob. It shows instead of your username, and others can have the same one.':
    'Como te llaman tus amistades, por ejemplo Bob. Se muestra en lugar de tu nombre de usuario, y otras personas pueden tener el mismo.',
  'The account has changed in the meantime.': 'La cuenta ha cambiado mientras tanto.',

  // Links in mails that turn them off
  'Turn off reminders?': '¿Desactivar los recordatorios?',
  'You get a mail when the day has come on which you expect a result. Without these mails, your start page still shows what waits for you.':
    'Recibes un correo cuando llega el día en que esperas un resultado. Sin estos correos, tu página de inicio sigue mostrando lo que te espera.',
  'Reminders are off': 'Los recordatorios están desactivados',
  'You get no more mails about expected results.':
    'Ya no recibirás correos sobre resultados esperados.',
  'Turn off mails about invitations?': '¿Desactivar los correos sobre invitaciones?',
  'You get a mail when somebody invites you to a wager or a group. Without these mails, your start page still shows them.':
    'Recibes un correo cuando alguien te invita a una apuesta o a un grupo. Sin estos correos, tu página de inicio las sigue mostrando.',
  'Mails about invitations are off': 'Los correos sobre invitaciones están desactivados',
  'You get no more mails about invitations. Your start page still shows them.':
    'Ya no recibirás correos sobre invitaciones. Tu página de inicio las sigue mostrando.',
  'Turn off mails about results and other questions?':
    '¿Desactivar los correos sobre resultados y otras preguntas?',
  'You get a mail when somebody proposes the result of a wager in which you take part, another text for it or who sees it, and a reminder if you do not answer. Without these mails, your start page still shows them. If you do not answer for 7 days, that can count as a yes.':
    'Recibes un correo cuando alguien propone el resultado de una apuesta en la que participas, otro texto o quién la ve, y un recordatorio si no respondes. Sin estos correos, tu página de inicio lo sigue mostrando. Si no respondes en 7 días, puede contar como un sí.',
  'Mails about results and other questions are off':
    'Los correos sobre resultados y otras preguntas están desactivados',
  'You get no more mails about results and other questions. Look at your start page from time to time: if you do not answer for 7 days, that can count as a yes.':
    'Ya no recibirás correos sobre resultados y otras preguntas. Mira tu página de inicio de vez en cuando: si no respondes en 7 días, puede contar como un sí.',
  'You can turn the mails on again on your {accountPage}.':
    'Puedes volver a activar los correos en la {accountPage}.',
  'Turning off…': 'Desactivando…',
  'Turn off': 'Desactivar',
  'A part of the link is missing.': 'Falta una parte del enlace.',
  'You can also turn them off on your {accountPage}.':
    'También puedes desactivarlos en la {accountPage}.',
  'account page': 'página de tu cuenta',

  // Shortcuts and lists
  'Next in the list': 'Siguiente de la lista',
  'Previous in the list': 'Anterior de la lista',
  'Resolve the chosen one': 'Resolver lo elegido',
  'Open ones': 'Sin resolver',
  'Those whose result is due': 'Las que esperan un resultado',
  'Finished ones': 'Terminadas',
  'Only predictions': 'Solo predicciones',
  'Only wagers': 'Solo apuestas',
  'Next field': 'Campo siguiente',
  Ctrl: 'Ctrl',
  'Save, from any field': 'Guardar, desde cualquier campo',
  'Change the number': 'Cambiar el número',
  Esc: 'Esc',
  'Leave the field, for the other shortcuts': 'Salir del campo, para los demás atajos',
  'New wager or prediction': 'Nueva apuesta o predicción',
  'Go to Home': 'Ir al inicio',
  'Go to the table with everything': 'Ir a la tabla con todo',
  'Go to my groups': 'Ir a mis grupos',
  'Go to my statistics': 'Ir a mis estadísticas',
  'Go to open payments': 'Ir a los pagos pendientes',
  'Go to my account': 'Ir a mi cuenta',
  'Show this help': 'Mostrar esta ayuda',
  'On this page': 'En esta página',
  'In forms': 'En formularios',
  Everywhere: 'En todas partes',
  'Single keys do nothing while you type in a field.':
    'Las teclas sueltas no hacen nada mientras escribes en un campo.',
  'You can turn them off under “Account”.': 'Puedes desactivarlos en «Cuenta».',
  'They are off: turn them on under “Account”.': 'Están desactivados: actívalos en «Cuenta».',
  'Open or close the form': 'Abrir o cerrar el formulario',

  // People in the forms
  'People of earlier wagers': 'Personas de apuestas anteriores',
  'How sure is {name}?': '¿Cuánta seguridad tiene {name}?',
  '{name} does not take part.': '{name} no participa.',
  '{name}: does not take part': '{name}: no participa',
  '{name}: takes part': '{name}: participa',
  'Does not take part': 'No participa',
  'Takes part': 'Participa',
  '{name} bets at most': '{name} apuesta como máximo',
  'New people': 'Personas nuevas',
  'Person {value}': 'Persona {value}',
  'Name of the new person': 'Nombre de la nueva persona',
  'How sure are they?': '¿Cuánta seguridad tiene?',
  '+ Another person': '+ Otra persona',

  // Groups
  'The group is there. Now you can invite people.':
    'El grupo está creado. Ahora puedes invitar a gente.',
  'You are in the group now.': 'Ahora estás en el grupo.',
  'You are in this group already.': 'Ya estás en este grupo.',
  'You have left the group.': 'Has abandonado el grupo.',
  'The group is deleted.': 'El grupo se ha borrado.',
  'The link of a group works for 7 days, and one that is for you alone works once. This one is too old or was used, or an admin has ended it, or a part of it is missing.':
    'El enlace de un grupo funciona 7 días, y uno que es solo para ti funciona una vez. Este es demasiado antiguo o ya se usó, o un admin lo ha anulado, o le falta una parte.',
  'Ask an admin of the group for a new one if you want to join.':
    'Pide uno nuevo a un admin del grupo si quieres unirte.',
  'You are invited to a group': 'Te han invitado a un grupo',
  'On this site, people write down how likely they think something is, and bet on it with their friends.':
    'En este sitio, la gente anota lo probable que le parece algo y apuesta sobre ello con sus amistades.',
  'You see which group it is, and who is in it, after you have logged in.':
    'Verás qué grupo es y quién está en él después de iniciar sesión.',
  'You are invited to the group “{name}”': 'Te han invitado al grupo «{name}»',
  'You can only join with one.': 'Solo puedes unirte si tienes una.',
  'Who is in it': 'Quién está en él',
  Members: 'Integrantes',
  'Everybody in the group, now and later, can see your name and username: {name}. You can leave at any time.':
    'Todas las personas del grupo, ahora y más tarde, pueden ver tu nombre y tu nombre de usuario: {name}. Puedes abandonarlo en cualquier momento.',
  'Joining…': 'Uniéndote…',
  'Join the group': 'Unirme al grupo',
  'If you do not want to join, there is nothing to do.':
    'Si no quieres unirte, no tienes que hacer nada.',
  'Name of the group': 'Nombre del grupo',
  'There is no such group, or you are not in it. {link}.':
    'Este grupo no existe, o no estás en él. {link}.',
  'Go to your groups': 'Ir a tus grupos',
  'The group has a new name.': 'El grupo tiene un nombre nuevo.',
  'You cannot change the group without it.': 'Sin ella no puedes cambiar el grupo.',
  'Parts of the group': 'Partes del grupo',
  Shared: 'Compartido',
  Rankings: 'Clasificaciones',
  'Rename the group': 'Cambiar el nombre del grupo',
  'Only an admin can invite people to this group.':
    'Solo un admin puede invitar a gente a este grupo.',
  'There is a new link. Send it to the people whom you want in the group.':
    'Hay un enlace nuevo. Envíalo a las personas que quieras en el grupo.',
  'Invite with a link': 'Invitar con un enlace',
  'Invite friends': 'Invitar a amistades',
  'Whom do you want in the group?': '¿A quién quieres en el grupo?',
  'With a username, they see the invitation in the app. For everybody else there is a link: it is for one person and works once.':
    'Con un nombre de usuario, ven la invitación en la aplicación. Para todos los demás hay un enlace: es para una sola persona y funciona una vez.',
  'The link for {name} is below. Send it to them.': 'El enlace para {name} está abajo. Envíaselo.',
  '{name} is not invited any more.': '{name} ya no tiene invitación.',
  Invited: 'Con invitación',
  'Invited until {time}': 'Con invitación hasta el {time}',
  'Has not joined': 'No se ha unido',
  'You have answered it, or it was withdrawn or is older than 7 days, or you have blocked whoever has sent it. Perhaps the group is gone.':
    'Ya la has respondido, o se retiró o tiene más de 7 días, o has bloqueado a quien la envió. Quizás el grupo ya no existe.',
  'Do not join': 'No unirme',
  'Do not join?': '¿No unirte?',
  'The admins of the group see that you have not joined. The invitation ends.':
    'Los admins del grupo ven que no te has unido. La invitación termina.',
  'You have not joined the group': 'No te has unido al grupo',
  'If you change your mind, ask for a new invitation. {link}':
    'Si cambias de opinión, pide otra invitación. {link}',
  'The link works for several people until {time}. Whoever has it can join.':
    'El enlace funciona para varias personas hasta el {time}. Quien lo tenga puede unirse.',
  'Replacing…': 'Reemplazando…',
  'Replace the link': 'Reemplazar el enlace',
  'Everybody with the link can join, for 7 days. There is none at the moment.':
    'Cualquiera que tenga el enlace puede unirse, durante 7 días. Ahora mismo no hay ninguno.',
  'Replace the link?': '¿Reemplazar el enlace?',
  'You get a new one for 7 days. The present link does not work any more.':
    'Recibes uno nuevo por 7 días. El enlace actual deja de funcionar.',
  Replace: 'Reemplazar',
  '{fullName} is an admin now.': '{fullName} ahora es admin.',
  '{fullName} is not in the group any more.': '{fullName} ya no está en el grupo.',
  Admin: 'Admin',
  'Make {fullName} an admin': 'Nombrar admin a {fullName}',
  'Make admin': 'Nombrar admin',
  'Remove {fullName}': 'Quitar a {fullName}',
  Remove: 'Quitar',
  'Make {name} an admin?': '¿Nombrar admin a {name}?',
  'Admins rename the group, invite and remove people, also you, and make others admin. You cannot take this back, only remove the person.':
    'Los admins cambian el nombre del grupo, invitan y quitan a personas, también a ti, y nombran a otros admins. No puedes retirarlo, solo quitar a la persona.',
  'Remove {name}?': '¿Quitar a {name}?',
  'They do not see the group any more, and find out when they look for it. The group does not see any more what they have shared.':
    'Deja de ver el grupo, y lo descubre cuando lo busque. El grupo deja de ver lo que ha compartido.',
  'The link ends too, or they could come back with it. For others, make a new one.':
    'El enlace también termina, o podría volver con él. Para otras personas, crea uno nuevo.',
  'Leaving…': 'Abandonando…',
  'Leave the group': 'Abandonar el grupo',
  'Leave {name}?': '¿Abandonar {name}?',
  'Leave and delete': 'Abandonar y borrar',
  'You cannot make a group without it.': 'Sin ella no puedes crear un grupo.',
  'You are in no group yet.': 'Aún no estás en ningún grupo.',
  'You are an admin.': 'Eres admin.',
  'Then you invite friends in the app, and others with a link. To join a group of somebody else, ask them for an invitation.':
    'Luego invitas a tus amistades en la aplicación, y a otras personas con un enlace. Para unirte a un grupo de otra persona, pídele una invitación.',
  'Create group': 'Crear grupo',
  'The group needs a name.': 'El grupo necesita un nombre.',
  'In a group, people show each other their predictions and wagers, and compare how good they are. The others see only what is shared with the group.':
    'En un grupo, las personas se muestran sus predicciones y apuestas y comparan lo buenas que son. Los demás solo ven lo que se comparte con el grupo.',
  'Nobody else is in it. The group is deleted, and nobody can bring it back.':
    'No hay nadie más en él. El grupo se borra, y nadie puede recuperarlo.',
  'The others do not see any more what you have shared.':
    'Los demás dejan de ver lo que has compartido.',
  '{name}, who has been in it for the longest time, becomes admin.':
    '{name}, que lleva más tiempo en él, pasa a ser admin.',
  '{name} becomes admin.': '{name} pasa a ser admin.',
  'You do not see the group any more, and need a link or an invitation to come back.':
    'Dejas de ver el grupo, y necesitas un enlace o una invitación para volver.',
  'The rankings need a connection.': 'Las clasificaciones necesitan una conexión.',
  'This year ({year})': 'Este año ({year})',
  'How much better somebody’s Brier score is than the average of the others in the same wager. More is better, and 0 is as good as the others. Guests do not count.':
    'Cuánto mejor es la puntuación de Brier de alguien que la media de los demás en la misma apuesta. Más es mejor, y 0 es igual que los demás. Las personas sin cuenta no cuentan.',
  'The average Brier score: 0 is perfect, 2 is the worst, so less is better. People set most of these results alone. Numbers that somebody shares from a wager count too.':
    'La puntuación de Brier media: 0 es perfecto, 2 es lo peor, así que menos es mejor. La mayoría de estos resultados los fija cada cual por su cuenta. Los números que alguien comparte de una apuesta también cuentan.',
  'A wager or prediction counts if it was shared with the group before its result was known.':
    'Una apuesta o predicción cuenta si se compartió con el grupo antes de conocerse su resultado.',
  '{children} A place needs at least {minimum} {things}, as fewer say more about luck.':
    '{children} Para un puesto hacen falta al menos {minimum} {things}, porque menos dicen más sobre la suerte.',
  wagers: 'apuestas',
  predictions: 'predicciones',
  Place: 'Puesto',
  Score: 'Puntuación',
  '{count} of {minimum}': '{count} de {minimum}',

  // Invitations
  'This invitation does not work any more': 'Esta invitación ya no funciona',
  'You have answered it, or it was withdrawn or is older than 7 days, or you have blocked whoever has sent it. Perhaps the wager has started already.':
    'Ya la has respondido, o se retiró o tiene más de 7 días, o has bloqueado a quien la envió. Quizás la apuesta ya ha empezado.',
  'Each link is for one person, works once and for 7 days. This one was used, is too old, or was withdrawn. Perhaps the wager has started already, or a part of the link is missing.':
    'Cada enlace es para una persona, funciona una vez y durante 7 días. Este ya se usó, es demasiado antiguo o se retiró. Quizás la apuesta ya ha empezado, o falta una parte del enlace.',
  'Ask for a new link if you want to take part.': 'Pide otro enlace si quieres participar.',
  'Your numbers are not saved. You had typed:': 'Tus números no están guardados. Habías escrito:',
  'You do not take part': 'No participas',
  'If you change your mind, ask for a new link. {link}':
    'Si cambias de opinión, pide otro enlace. {link}',
  '{username} is blocked': 'Has bloqueado a {username}',
  'You do not take part. {username} does not notice that you have blocked them. You can undo it on your {link}. {link2}':
    'No participas. {username} no se da cuenta del bloqueo. Puedes deshacerlo en la {link}. {link2}',
  'This link is for somebody else': 'Este enlace es para otra persona',
  'You take part already': 'Ya participas',
  'You have made this invitation. Send the link to the person whom you want to invite.':
    'Has creado tú esta invitación. Envía el enlace a la persona a la que quieres invitar.',
  'Each person needs a link of their own.': 'Cada persona necesita su propio enlace.',
  'This is what you typed here last. Compare it with your numbers in the wager:':
    'Esto es lo último que escribiste aquí. Compáralo con tus números en la apuesta:',
  'Up to {amount}': 'Hasta {amount}',
  'Waiting for {names}': 'A la espera de {names}',
  'Nobody is missing': 'No falta nadie',
  'All numbers stay hidden until everybody is ready.':
    'Todos los números siguen ocultos hasta que todos estén listos.',
  'Nobody sees the numbers, amounts and notes of the others before the start.':
    'Nadie ve los números, cantidades y notas de los demás antes del inicio.',
  'You can change your own numbers until then. New private numbers are possible again after the start, so that nobody takes them for the answer.':
    'Hasta entonces puedes cambiar tus propios números. Después del inicio puedes volver a escribir números privados, para que nadie los confunda con la respuesta.',
  'Your last numbers are not sent yet. Until they are, you cannot start the wager or withdraw an invitation, as it would start with the old ones.':
    'Tus últimos números aún no se han enviado. Hasta entonces no puedes empezar la apuesta ni retirar una invitación, porque empezaría con los anteriores.',
  'Withdraw the wager': 'Retirar la apuesta',
  'Ready, numbers hidden': 'Todo listo, números ocultos',
  'Bets up to {amount}': 'Apuesta hasta {amount}',
  'Ready. Only you see this.': 'Todo listo. Solo tú ves esto.',
  'Ready. Only you see this, as you have typed it.':
    'Todo listo. Solo tú ves esto, porque lo has escrito tú.',
  'No numbers yet': 'Aún sin números',
  'Not taking part': 'No participa',
  'The link works until {time}.': 'El enlace funciona hasta el {time}.',
  'You see the link when there is a connection.': 'Verás el enlace cuando haya conexión.',
  'New invitation link for {label}': 'Nuevo enlace de invitación para {label}',
  'New invitation link': 'Nuevo enlace de invitación',
  'Withdraw the invitation of {label}': 'Retirar la invitación de {label}',
  'Start a new one': 'Empezar una nueva',

  // Payments
  'It may be marked as received.': 'Quizás ya esté marcado como recibido.',
  'It may still be marked as received.': 'Quizás siga marcado como recibido.',
  '1 of {length} payments may be marked as received.':
    'Quizás 1 de {length} pagos ya esté marcado como recibido.',
  'Marked: at least {done} of {all} payments.': 'Marcados: al menos {done} de {all} pagos.',
  'Marked: {done} of {all} payments.': 'Marcados: {done} de {all} pagos.',
  'Still marked: at most {done} of {all} payments.':
    'Aún marcados: como máximo {done} de {all} pagos.',
  'Still marked: {done} of {all} payments.': 'Aún marcados: {done} de {all} pagos.',
  'What wagers with a result have left to pay. You pay each other outside of this site.':
    'Lo que falta por pagar de las apuestas con resultado. Se pagan entre ustedes, fuera de este sitio.',
  'You need a connection to mark a payment.': 'Necesitas conexión para marcar un pago.',
  'Undone: not marked as received any more.': 'Deshecho: ya no está marcado como recibido.',
  Undo: 'Deshacer',
  'No payment is open. After the result of a wager, you see here who pays whom.':
    'No hay pagos pendientes. Después del resultado de una apuesta, verás aquí quién paga a quién.',
  'You owe': 'Debes',
  'Have you paid? Then you are done: whoever gets it confirms it here. For somebody without an account, whoever has made the wager does it.':
    '¿Has pagado? Entonces has terminado: quien lo recibe lo confirma aquí. Por alguien sin cuenta, lo hace quien ha creado la apuesta.',
  'Have you paid? Then you are done: whoever gets it confirms it here.':
    '¿Has pagado? Entonces has terminado: quien lo recibe lo confirma aquí.',
  'You get': 'Recibes',
  'Mark what you have received. The others see that they have paid.':
    'Marca lo que has recibido. Los demás ven que han pagado.',
  'Between others': 'Entre otras personas',
  'Whoever gets these has no account. You have made the wager, so you mark what has arrived.':
    'Quien recibe esto no tiene cuenta. Has creado tú la apuesta, así que marcas lo que ha llegado.',
  'Marked: {paysInWords} {amount}.': 'Marcado: {paysInWords} {amount}.',
  'Marked: {paysInWords} {total}.': 'Marcado: {paysInWords} {total}.',
  'All {value}: {transferInWords}': 'Todo, {value}: {transferInWords}',
  'All {value}': 'Todo, {value}',
  '{amount} from {name}': '{amount} de {name}',
  '{amount} to {name}': '{amount} para {name}',
  '{amount} from {name} to {name2}': '{amount} de {name} para {name2}',
  Paid: 'Pagado',
  Received: 'Recibido',
  '{name} (without an account)': '{name} (sin cuenta)',

  // Saving a wager of the calculator
  'Not saved, only in this link': 'Sin guardar, solo en este enlace',
  'Log in to save it': 'Inicia sesión para guardarla',
  'There is no wager in this link. {link}': 'No hay ninguna apuesta en este enlace. {link}',
  'Nothing can be saved now. The address of this page holds the whole wager: you can come back later.':
    'Ahora no se puede guardar nada. La dirección de esta página contiene toda la apuesta: puedes volver más tarde.',
  'This wager cannot be saved yet:': 'Esta apuesta aún no se puede guardar:',
  'Change it in the calculator': 'Cambiarla en la calculadora',
  'Which one are you?': '¿Quién eres tú?',
  'The others become guests: they need no account, and you say what happened.':
    'Las demás personas participan sin cuenta: no necesitan una, y tú dices qué pasó.',
  'None of them': 'Ninguna de estas personas',
  'I only write down a wager of others. It does not count in my statistics.':
    'Solo anoto una apuesta de otras personas. No cuenta en mis estadísticas.',
  'The guests': 'Los invitados',
  'The result {name} is saved too.': 'El resultado {name} también se guarda.',
  'The others': 'Las demás personas',
  'Who is {name}?': '¿Quién es {name}?',
  'A new guest': 'Una persona nueva',
  'Your guests': 'Personas sin cuenta que ya conoces',
  'Your last wager with them: {text}': 'Vuestra última apuesta: {text}',
  'Name of the new guest': 'Nombre de la persona nueva',
  'You have a guest called {name} already. Choose them in the list, or type another name.':
    'Ya tienes a alguien sin cuenta que se llama {name}. Elige a esa persona en la lista o escribe otro nombre.',
  'Known since {day}, entered {day2}': 'Conocido desde el {day}, registrado el {day2}',
  Rounding: 'Redondeo',
  'Your account keeps two decimals. This is rounded for {names}, as you see above.':
    'Tu cuenta conserva dos decimales. Se redondea para {names}, como ves arriba.',
  'It changes no payout.': 'No cambia ningún pago.',
  'It changes payouts by up to {value}.': 'Cambia los pagos en hasta {value}.',
  'The result {name} is saved too. It counts for the wager, but not for your own score, as it was known before your numbers.':
    'El resultado {name} también se guarda. Cuenta para la apuesta, pero no para tu propia puntuación, porque se conocía antes de tus números.',
  'The result {name} is saved too. It counts for the wager and for your own score.':
    'El resultado {name} también se guarda. Cuenta para la apuesta y para tu propia puntuación.',
  'Choose which one you are.': 'Elige quién eres.',
  'Back to the calculator': 'Volver a la calculadora',
  '{inWords} · up to {amount}': '{inWords} · hasta {amount}',
  '{children} {link}, or save again to have both.':
    '{children} {link}, o guarda otra vez para tener las dos.',

  // What is not saved or sent yet, in words
  'Not saved yet': 'Aún sin guardar',
  'Discard “{titleOf}”': 'Descartar «{titleOf}»',
  '5 less': '5 menos',
  '1 less': '1 menos',
  '1 more': '1 más',
  '5 more': '5 más',
  'Clear form': 'Vaciar',
  'Clear the form?': '¿Vaciar el formulario?',
  'Everything that you have entered here goes. You cannot undo this.':
    'Se borra todo lo que has escrito aquí. No se puede deshacer.',
  'Discard this prediction?': '¿Descartar esta predicción?',
  '“{titleOf}” was never saved. You cannot undo this.':
    '«{titleOf}» nunca se guardó. No se puede deshacer.',
  'A prediction without a text': 'Una predicción sin texto',
  Why: 'Por qué',
  'New numbers': 'Números nuevos',
  'What has changed': 'Qué ha cambiado',
  Numbers: 'Números',
  'Nothing is different': 'Nada es distinto',
  '{bet}; invited: {invited}': '{bet}; con invitación: {invited}',
  'Groups that see it': 'Grupos que la ven',
  'Numbers for the wager': 'Números para la apuesta',
  '{label}, known since {day}': '{label}, conocido desde el {day}',
  'The server cannot be reached. Check your connection.':
    'No se puede contactar con el servidor. Comprueba tu conexión.',
  'The wager has started or ended in the meantime.':
    'La apuesta ha empezado o terminado mientras tanto.',
  'The wager has not started: you are not in one of its groups any more, or the prediction is gone.':
    'La apuesta no ha empezado: ya no estás en uno de sus grupos, o la predicción ya no existe.',
  '{message} This is not on this device yet: without a connection you can read what is open, and what you have opened before.':
    '{message} Esto aún no está en este dispositivo: sin conexión puedes leer lo que está sin resolver y lo que has abierto antes.',
  None: 'Ninguna',
  'Does not count: the result was known already.': 'No cuenta: el resultado ya se conocía.',
  'Counts for the wager, but not for your own score: the result was known already.':
    'Cuenta para la apuesta, pero no para tu propia puntuación: el resultado ya se conocía.',

  // What is wrong in a form
  '{what} has {length} characters. At most {most} are possible.':
    '{what} tiene {length} caracteres. Como máximo puede tener {most}.',
  'The claim is empty.': 'La afirmación está vacía.',
  'The claim': 'La afirmación',
  'The text in “Details”': 'El texto en «Detalles»',
  'Choose the stakes: the present ones are not known.':
    'Elige lo que está en juego: lo actual no se reconoce.',
  'A wager needs 2 to 8 participants.': 'Una apuesta necesita de 2 a 8 participantes.',
  '{name} needs a max bet of at least 0.01.':
    '{name} necesita una apuesta máxima de al menos 0,01.',
  'The max bet of {name} is more than 99,999,999.99.':
    'La apuesta máxima de {name} es de más de 99.999.999,99.',
  'The predictions of {name} must be between 0% and 100%.':
    'Las predicciones de {name} deben estar entre 0 % y 100 %.',
  'The predictions of {name} add up to {value}%, not to 100%.':
    'Las predicciones de {name} suman {value} %, no 100 %.',
  'A wager needs 2 to 8 outcomes.': 'Una apuesta necesita de 2 a 8 opciones.',
  'Outcome {value} has no name.': 'La opción {value} no tiene nombre.',
  'The name of outcome {value}': 'El nombre de la opción {value}',
  'Two outcomes are called “{twin}”.': 'Hay dos opciones que se llaman «{twin}».',
  '{name} would be a guest, but that is what you are called.':
    '{name} participaría sin cuenta, pero así te llamas tú.',
  '{nameOf} has no name.': '{nameOf} no tiene nombre.',
  'The name {name} has {length} characters. At most 50 are possible.':
    'El nombre {name} tiene {length} caracteres. Como máximo puede tener 50.',
  'Two guests are called {value}. Nobody could tell who has to pay.':
    'Hay dos personas sin cuenta que se llaman {value}. Nadie sabría quién tiene que pagar.',
  'Say whom you want to invite.': 'Di a quién quieres invitar.',
  'You cannot invite yourself.': 'No puedes invitarte a ti.',
  '{typed} is not a username. If you do not know it, use the email address, or add them as a guest.':
    '{typed} no es un nombre de usuario. Si no lo sabes, usa el correo electrónico o añade a la persona sin cuenta.',
  '{typed} is not an email address.': '{typed} no es un correo electrónico.',
  'A name is longer than 50 characters.': 'Un nombre tiene más de 50 caracteres.',
  'The amount must be between 0.01 and 99,999,999.99.':
    'La cantidad debe estar entre 0,01 y 99.999.999,99.',
  'The other person needs a name.': 'La otra persona necesita un nombre.',
  'Each of the others needs a name.': 'Cada una de las demás personas necesita un nombre.',
  'Two people have the same name. Nobody could tell who has to pay.':
    'Dos personas tienen el mismo nombre. Nadie sabría quién tiene que pagar.',
  'Another person cannot have your name.': 'Otra persona no puede tener tu nombre.',
  'You have the same person twice.': 'Has puesto dos veces a la misma persona.',
  'The claim is longer than 500 characters.': 'La afirmación tiene más de 500 caracteres.',
  'The details are longer than 5000 characters.': 'Los detalles tienen más de 5000 caracteres.',
  'An outcome has no name.': 'Una opción no tiene nombre.',
  'The name of an outcome is longer than 100 characters.':
    'El nombre de una opción tiene más de 100 caracteres.',
  'Two outcomes have the same name.': 'Dos opciones tienen el mismo nombre.',
  'The numbers must add up to 100%.': 'Los números deben sumar 100 %.',
  'The note is longer than 2000 characters.': 'La nota tiene más de 2000 caracteres.',
  '{title} – HowSure Tools': '{title} – HowSure Tools',
  'HowSure Tools': 'HowSure Tools',
  // Notifications
  Notifications: 'Notificaciones',
  'new notifications': 'notificaciones nuevas',
  'Reminder: your answer is missing': 'Recordatorio: falta tu respuesta',
  '{name} proposes to change who sees the wager': '{name} propone cambiar quién ve la apuesta',
  'This device gets no notifications any more.': 'Este dispositivo ya no recibe notificaciones.',
  'This device gets notifications now.': 'Este dispositivo recibe notificaciones ahora.',
  'Notifications on this device, also while the site is closed':
    'Notificaciones en este dispositivo, también con el sitio cerrado',
  'They say who it is from and what waits for you, not the claim. Logging out ends them on this device.':
    'Dicen de quién viene y qué te espera, no la afirmación. Al cerrar sesión terminan en este dispositivo.',
  'Your browser blocks notifications from this site. You can change that in its settings.':
    'Tu navegador bloquea las notificaciones de este sitio. Puedes cambiarlo en sus ajustes.',
  'This browser cannot get notifications from here. On an iPhone or iPad, first add the site to the home screen.':
    'Este navegador no puede recibir notificaciones desde aquí. En un iPhone o iPad, añade primero el sitio a la pantalla de inicio.',
} as const

export default account
