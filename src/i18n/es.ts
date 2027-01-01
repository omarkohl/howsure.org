import type { Dictionary } from './de'
import account from './es/account'
import calculator from './es/calculator'
import elicit from './es/elicit'
import help from './es/help'
import privacy from './es/privacy'
import server from './es/server'
import wager from './es/wager'

const es: Dictionary = {
  ...account,
  ...calculator,
  ...elicit,
  ...help,
  ...privacy,
  ...server,
  ...wager,
  Language: 'Idioma',

  // Used in many places
  '(optional)': '(opcional)',
  Back: 'Atrás',
  Claim: 'Afirmación',
  'Back to overview': 'Volver al resumen',
  Close: 'Cerrar',
  Invite: 'Invitar',
  More: 'Más',
  Save: 'Guardar',
  Edit: 'Editar',
  'What do the others think?': '¿Qué piensan los demás?',
  'Tap whoever bets with you.': 'Toca a quien apueste contigo.',
  'You say {numbers}.': 'Dices {numbers}.',
  'Change my number, or say why': 'Cambiar mi número o explicarlo',
  'Who takes part': 'Quién participa',
  You: 'Tú',
  Your: 'Tu',
  chosen: 'elegido',
  guest: 'sin cuenta',
  'Loading…': 'Cargando…',
  'My statistics': 'Mis estadísticas',
  'Saving…': 'Guardando…',
  'Try again': 'Reintentar',
  'Why?': '¿Por qué?',
  'What do you think will happen?': '¿Qué crees que pasará?',
  'These are only on this device. Open them to save them.':
    'Estos solo están en este dispositivo. Ábrelos para guardarlos.',

  // The start page
  'Hello, {name}': 'Hola, {name}',
  'The table': 'La mesa',
  'New wager': 'Nueva apuesta',
  'Your friends': 'Tus amistades',
  '{n} open': '{n} sin resolver',
  'open with {names}': 'sin resolver con {names}',
  'questions wait for you': {
    one: 'pregunta te espera',
    other: 'preguntas te esperan',
  },
  Open: 'Sin resolver',
  'For you to do': 'Tienes pendiente',
  'News of your invitations': 'Novedades de tus invitaciones',
  '{name} does not take part in “{claim}”.': '{name} no participa en «{claim}».',
  '{name} has not answered in time: “{claim}”.': '{name} no ha respondido a tiempo: «{claim}».',
  'It is a prediction of yours again.': 'Vuelve a ser una predicción tuya.',
  'Look at the wager': 'Ver la apuesta',
  'Invite {name} again': 'Invitar a {name} otra vez',
  'Without you': 'Sin ti',
  'This counts all people.': 'Esto cuenta a todas las personas.',
  '{n} more are hidden, as they are not with {names}.': {
    one: 'Hay {n} más oculta, porque no es con {names}.',
    other: 'Hay {n} más ocultas, porque no son con {names}.',
  },
  '{n} more are hidden, as they have nothing to do with this group.': {
    one: 'Hay {n} más oculta, porque no tiene que ver con este grupo.',
    other: 'Hay {n} más ocultas, porque no tienen que ver con este grupo.',
  },
  'All results, as a table': 'Todos los resultados, en una tabla',
  'With {names}': 'Con {names}',
  'You were closer to the truth in {won} of {all} wagers between the two of you.':
    'En {won} de {all} apuestas entre ustedes, tú estuviste más cerca de la verdad.',
  'A guest has no account: you type in their numbers.':
    'Quien no tiene cuenta no entra aquí: tú escribes sus números.',
  Results: 'Resultados',
  'No wagers yet. What do you disagree on?': 'Aún no hay apuestas. ¿En qué no están de acuerdo?',
  'At the table of {groups}, you also see wagers without you.':
    'En la mesa de {groups} también ves apuestas sin ti.',
  'Do you know the result?': '¿Conoces el resultado?',
  Latest: 'Lo último',
  '{name} is blocked.': 'Has bloqueado a {name}.',
  Invitations: 'Invitaciones',
  '{name} invites you to a wager': '{name} te invita a una apuesta',
  '{name} invites you to a group': '{name} te invita a un grupo',
  'of {name} to a group': 'de {name} a un grupo',
  'Until {time}': 'Hasta el {time}',
  'Look at the invitation': 'Ver la invitación',
  'of {name}': 'de {name}',
  'Select all': 'Seleccionar todo',
  'Mark as read': 'Marcar como leído',
  'Select: {title}': 'Seleccionar: {title}',
  'No unread notifications.': 'No hay notificaciones sin leer.',
  'Show read notifications': 'Mostrar notificaciones leídas',
  'Hide read notifications': 'Ocultar notificaciones leídas',
  'Read notifications': 'Notificaciones leídas',
  'No read notifications.': 'No hay notificaciones leídas.',
  'They are deleted 30 days after you have read them.': 'Se eliminan 30 días después de leerlas.',
  'Nothing waits for you now.': 'Ahora no hay nada pendiente.',
  'You expected to know it by now. Say what happened, or choose a later day.':
    'Esperabas saberlo ya. Di qué pasó o elige un día posterior.',
  'Others with an account have to agree.':
    'Las demás personas con cuenta tienen que estar de acuerdo.',
  'Do you agree?': '¿Estás de acuerdo?',
  'Somebody says what happened, or wants to change something. Open it to see what follows.':
    'Alguien dice qué pasó o quiere cambiar algo. Ábrelo para ver qué implica.',
  'Open payments': 'Pagos pendientes',
  'You owe {n} payments.': {
    one: 'Debes {n} pago.',
    other: 'Debes {n} pagos.',
  },
  'You get {n} payments.': {
    one: 'Recibes {n} pago.',
    other: 'Recibes {n} pagos.',
  },
  '{n} payments between others wait until you mark them as received.': {
    one: '{n} pago entre otras personas espera a que lo marques como recibido.',
    other: '{n} pagos entre otras personas esperan a que los marques como recibidos.',
  },
  'Show all {n}': 'Mostrar todos ({n})',
  'See who pays whom': 'Ver quién paga a quién',

  // Friends and groups
  '{n} members': {
    one: '{n} integrante',
    other: '{n} integrantes',
  },
  'Somebody else': 'Otra persona',
  Done: 'Listo',
  Everyone: 'Todos',
  'Whose table?': '¿La mesa de quién?',
  'Search groups': 'Buscar grupos',
  'New group': 'Nuevo grupo',
  'Search, or type a new name': 'Busca o escribe un nombre nuevo',
  'Add {name} as a guest': 'Añadir a {name} sin cuenta',
  'Without an account. You enter the number together.': 'Sin cuenta. Escriben el número juntos.',
  'For somebody new, type a name, a username or an email address.':
    'Para alguien nuevo, escribe un nombre, un nombre de usuario o un correo electrónico.',
  'Invite {name} by mail': 'Invitar a {name} por correo',
  'Invite {name} with a link': 'Invitar a {name} con un enlace',
  'Invite the user {name}': 'Invitar a {name}, con cuenta',

  '{others} and {last}': '{others} y {last}',
  // A new prediction or wager
  'This has no result any more.': 'Esto ya no tiene resultado.',
  'Where you differ': 'En qué difieren',
  'You all see it much the same way.': 'Todos lo ven más o menos igual.',
  'You and {name} are {points} points apart on “{outcome}”. What does {name} know that you do not?':
    'Entre {name} y tú hay {points} puntos de diferencia en «{outcome}». ¿Qué sabe {name} que tú no sabes?',
  'What a wager is good for': 'Para qué sirve una apuesta',
  'You can also {start}.': 'También puedes {start}.',
  'start with an empty form': 'empezar con un formulario vacío',
  'Say how much is at stake.': 'Di cuánto está en juego.',
  'Filled in with the text from a group. Not saved yet.':
    'Rellenado con el texto de un grupo. Aún no está guardado.',
  'Filled in with an earlier wager. Change what is different this time. Not saved yet.':
    'Rellenado con una apuesta anterior. Cambia lo que sea distinto esta vez. Aún no está guardado.',
  'Filled in with an earlier prediction. Change what is different this time. Not saved yet.':
    'Rellenado con una predicción anterior. Cambia lo que sea distinto esta vez. Aún no está guardado.',
  'Not filled in: {names}.': 'Sin rellenar: {names}.',
  'Filled in with your result from “How sure are you?”. Not saved yet.':
    'Rellenado con tu resultado de «¿Cuánta seguridad tienes?». Aún no está guardado.',
  'Save it anyway: it waits on this device and is sent when there is a connection.':
    'Guárdalo igualmente: espera en este dispositivo y se envía cuando haya conexión.',
  'This is saved on this device and waits for a connection. If you change something, save it again.':
    'Está guardado en este dispositivo y espera una conexión. Si cambias algo, guárdalo otra vez.',
  'It will snow on New Year’s Eve': 'Nevará en Nochevieja',
  'How likely is it?': '¿Qué probabilidad tiene?',
  'Can I win more with another number?': '¿Puedo ganar más con otro número?',
  'On this day, you are reminded to say what happened.':
    'Ese día te recordamos que digas qué pasó.',
  'Who bets with you?': '¿Quién apuesta contigo?',
  'Tap whoever sees it differently': 'Toca a quien lo vea de otra manera',
  'Other outcomes': 'Otras opciones',
  'Add your name and your number, then share the link with the others.':
    'Añade tu nombre y tu número y comparte el enlace con los demás.',
  'After the login, you are back at your invitation.':
    'Después de iniciar sesión, volverás a tu invitación.',
  'Other outcomes, details': 'Otras opciones, detalles',
  'Your first try was saved, without your last changes.':
    'Tu primer intento se guardó, sin tus últimos cambios.',
  'Wager with {names}': 'Apostar con {names}',
  'Nobody is chosen, so this is a prediction just for you. You can still bet on it later.':
    'No has elegido a nadie, así que es una predicción solo para ti. Podrás apostar sobre ella más tarde.',
  'Nobody sees your number before the others have said theirs.':
    'Nadie ve tu número antes de que los demás hayan dicho el suyo.',
  'A wager has room for 8 people, you included.':
    'En una apuesta caben 8 personas, contigo incluida.',
  'What is at stake?': '¿Qué está en juego?',
  'Why a stake?': '¿Por qué poner algo en juego?',
  'Usual amounts': 'Cantidades habituales',
  'You bet at most': 'Apuestas como máximo',
  'Whoever is further off pays the others, up to this amount.':
    'Quien se aleje más paga a los demás, hasta esta cantidad.',
  'The others choose their own amounts. The lowest one counts for everybody.':
    'Los demás eligen su propia cantidad. La más baja vale para todos.',
  'Who else can see it?': '¿Quién más puede verla?',
  '{n} more': '{n} más',
  'All members of the group see the wager, its numbers and your note, but only after the start.':
    'Todas las personas del grupo ven la apuesta, sus números y tu nota, pero solo cuando haya empezado.',
  'Only the people in the wager see it.': 'Solo la ven quienes participan en ella.',
  '{name}’s': '{name}:',
  'Next person': 'Siguiente persona',

  // The frame of the site
  'Log in': 'Iniciar sesión',
  Home: 'Inicio',
  Predictions: 'Predicciones',
  Wagers: 'Apuestas',
  Groups: 'Grupos',
  Stats: 'Estadísticas',
  New: 'Nueva',
  'Log in again to see this page.': 'Vuelve a iniciar sesión para ver esta página.',
  'Logging out deletes what you wrote in this browser and have not saved.':
    'Al cerrar sesión se borra lo que has escrito en este navegador y no has guardado.',
  'Load it': 'Cargarla',
  'Log in again': 'Volver a iniciar sesión',
  'Look at it': 'Verlo',
  'Accounts and privacy': 'Cuentas y privacidad',
  Contact: 'Contacto',
  'Who runs this site?': '¿Quién gestiona este sitio?',
  'Whoever runs this site does not say who they are.':
    'Quien gestiona este sitio no dice quién es.',
  'This site is run by {name}.': '{name} gestiona este sitio.',
  'Write to {email} if you have a question, cannot log in any more, or something is wrong.':
    'Escribe a {email} si tienes una pregunta, si ya no puedes iniciar sesión o si algo va mal.',
  'How sure are you?': '¿Cuánta seguridad tienes?',
  'Calculator without an account': 'Calculadora sin cuenta',
  'You have no username yet.': 'Aún no tienes nombre de usuario.',
  'You are not logged in.': 'No has iniciado sesión.',
  'Choose a username': 'Elegir un nombre de usuario',
  'There is a new version of this app. What you have typed stays.':
    'Hay una versión nueva de esta aplicación. Lo que has escrito se conserva.',
  'This browser is logged in as {name} now, no longer as {before}.':
    'Este navegador usa ahora la cuenta de {name}, ya no la de {before}.',
  'Your account is deleted, with everything that was in it.':
    'Tu cuenta se ha borrado, con todo lo que contenía.',
  'Your session has ended.': 'Tu sesión ha terminado.',
  'Something could not be saved.': 'Algo no se pudo guardar.',
  'My groups': 'Mis grupos',
  Account: 'Cuenta',
  Menu: 'Menú',
  'All pages': 'Todas las páginas',
  'Logging out…': 'Cerrando sesión…',
  'Log out': 'Cerrar sesión',
  'Keyboard shortcuts': 'Atajos de teclado',
  Version: 'Versión',
  'Report a bug': 'Informar de un error',
  'Source code on GitHub': 'Código fuente en GitHub',
  'Say how sure you are, bet a little with friends, and find out who sees it more clearly.':
    'Di cuánta seguridad tienes, apuesta un poco con tus amistades y descubre quién lo ve más claro.',
  'Settle a friendly wager fairly, whatever each side believes.':
    'Resuelve una apuesta amistosa de forma justa, piense lo que piense cada parte.',
  'Put a number on how likely you think something is, by comparing it with a spinner or a draw of balls.':
    'Ponle un número a lo probable que te parece algo, comparándolo con una ruleta o un sorteo de bolas.',
  'Wager Calculator': 'Calculadora de apuestas',
  'With a free account, everybody enters a hidden number, and you keep your wagers, rankings and statistics.':
    'Con una cuenta gratuita, cada persona introduce su número en secreto, y conserváis vuestras apuestas, clasificaciones y estadísticas.',
  'Start with friends': 'Empezar con amigos',
  'See a finished example': 'Ver un ejemplo terminado',
  'Try it without an account': 'Probar sin cuenta',
  'Predictions for 2027': 'Predicciones para 2027',
  'Pick one, and write down what each of you thinks. Keep the link, and open it again when you know the result.':
    'Elegid una y anotad lo que piensa cada persona. Guardad el enlace y volved a abrirlo cuando sepáis el resultado.',
  'It rains on Saturday': 'El sábado llueve',
  'One of us moves house in 2027': 'Alguien de nosotros se muda en 2027',
  'One of the people in this wager has a new main address before 1 January 2028.':
    'Una persona de esta apuesta tiene un nuevo domicilio principal antes del 1 de enero de 2028.',
  'One of us starts a new job in 2027': 'Alguien de nosotros empieza un trabajo nuevo en 2027',
  'A new employer, or working for oneself for the first time.':
    'Una empresa nueva, o trabajar por cuenta propia por primera vez.',
  'All of us meet at least once in 2027': 'Nos reunimos todos al menos una vez en 2027',
  'Everyone in this wager is in the same room at the same time.':
    'Todas las personas de esta apuesta están en la misma sala a la vez.',
  'One of us visits a new country in 2027': 'Alguien de nosotros visita un país nuevo en 2027',
  'A country where this person has never been. Changing planes does not count.':
    'Un país en el que esa persona no ha estado nunca. Hacer escala no cuenta.',
  'One of us keeps a New Year’s resolution all year':
    'Alguien de nosotros cumple un propósito de Año Nuevo todo el año',
  'The resolution is named now, and kept until 31 December 2027.':
    'El propósito se dice ahora y se cumple hasta el 31 de diciembre de 2027.',
  'It snows where we live on 24 December 2027': 'Nieva donde vivimos el 24 de diciembre de 2027',
  'One of us sees snow fall at home, at any time of that day.':
    'Alguien de nosotros ve nevar en casa a cualquier hora de ese día.',
  '2027 will be the warmest year on record': '2027 será el año más cálido registrado',
  'As in the annual report of the Copernicus Climate Change Service, early in 2028.':
    'Según el informe anual del Servicio de Cambio Climático de Copernicus, a principios de 2028.',
  'A European team wins the 2027 Women’s World Cup':
    'Una selección europea gana el Mundial femenino de 2027',
  'The winner of the final of the FIFA tournament in Brazil.':
    'La ganadora de la final del torneo de la FIFA en Brasil.',
  'NASA launches the Artemis III crew in 2027':
    'La NASA lanza la tripulación de Artemis III en 2027',
  'The rocket lifts off with astronauts before 1 January 2028.':
    'El cohete despega con astronautas antes del 1 de enero de 2028.',
  'One euro is worth more than 1.20 US dollars at the end of 2027':
    'Un euro vale más de 1,20 dólares estadounidenses al final de 2027',
  'The reference rate of the European Central Bank on its last working day of 2027.':
    'El tipo de referencia del Banco Central Europeo en su último día hábil de 2027.',
  'Betting is a tax on bullshit': 'Apostar es un impuesto a las tonterías',
  'Page not found': 'Página no encontrada',
  'There is nothing at this address.': 'No hay nada en esta dirección.',
  'Go to the home page': 'Ir a la página de inicio',
  'New prediction': 'Nueva predicción',
  'Save to my account': 'Guardar en mi cuenta',
  Reminders: 'Recordatorios',
  Invitation: 'Invitación',
  Group: 'Grupo',
  'Copy guest link': 'Copiar enlace de invitado',
  'Copy guest link for {name}': 'Copiar enlace de invitado para {name}',
  'Share guest link': 'Compartir enlace de invitado',
  'Share guest link for {name}': 'Compartir enlace de invitado para {name}',
  'Guest link for {name}': 'Enlace de invitado para {name}',
  'Copy invitation link': 'Copiar enlace de invitación',
  'Copy invitation link for {name}': 'Copiar enlace de invitación para {name}',
  'Share invitation link': 'Compartir enlace de invitación',
  'Share invitation link for {name}': 'Compartir enlace de invitación para {name}',
  'Invitation link for {name}': 'Enlace de invitación para {name}',
  'Copy public link': 'Copiar enlace público',
  'Share public link': 'Compartir enlace público',
  'Copy link': 'Copiar enlace',
  'Copied.': 'Copiado.',
  'Could not copy it. Select it here:': 'No se pudo copiar. Selecciónalo aquí:',
  'This invitation could not be loaded': 'No se pudo cargar esta invitación',
  'This link does not work any more': 'Este enlace ya no funciona',
  'An account needs only an email address and costs nothing: see {link}.':
    'Una cuenta solo necesita un correo electrónico y no cuesta nada: mira {link}.',
  'what is stored, and who can read it': 'qué se guarda y quién puede leerlo',
  'Log in or create an account': 'Iniciar sesión o crear una cuenta',
  'No connection to the server.': 'No hay conexión con el servidor.',
  'The server has not answered yet.': 'El servidor aún no ha respondido.',
  'Trying…': 'Intentándolo…',
  'This is from {time} and can be out of date.': 'Esto es del {time} y puede no estar al día.',

  // A guest gets an account
  'One moment…': 'Un momento…',
  '{n} wagers': {
    one: '{n} apuesta',
    other: '{n} apuestas',
  },
  'Link {name} to an account': 'Vincular a {name} con una cuenta',
  'Send this link to {name} only. Whoever opens it and logs in gets the place of {name} in all your wagers. It works once, until {day}.':
    'Envía este enlace solo a {name}. Quien lo abra e inicie sesión ocupará el lugar de {name} en todas tus apuestas. Funciona una vez, hasta el {day}.',
  'It works once, for 7 days. Ask your friend for a new one.':
    'Funciona una vez, durante 7 días. Pide otro a quien te lo envió.',
  'Your wagers with {name}': 'Tus apuestas con {name}',
  'You have bet as a guest. With an account, these wagers are yours: you see them at any time, and how good your numbers were.':
    'Has apostado sin cuenta. Con una cuenta, estas apuestas son tuyas: las ves cuando quieras, y también lo buenos que fueron tus números.',
  'You see the wagers after you have logged in.': 'Verás las apuestas después de iniciar sesión.',
  'These wagers are yours now': 'Estas apuestas ahora son tuyas',
  '{name} sees your account in place of the guest. The results count in your statistics.':
    '{name} ve ahora tu cuenta en su lugar. Los resultados cuentan en tus estadísticas.',
  'Go to the table': 'Ir a la mesa',
  'Are you {name}?': '¿Eres {name}?',
  'You can only accept with one.': 'Solo puedes aceptar si tienes una.',
  '{name} has bet with you under this name, without an account.':
    '{name} ha apostado contigo con este nombre, sin que tuvieras cuenta.',
  'You take part in all of these wagers already.': 'Ya participas en todas estas apuestas.',
  'Your numbers, results and payments in them become part of your account. The people in these wagers see your name. This cannot be undone.':
    'Tus números, resultados y pagos en ellas pasan a formar parte de tu cuenta. Las personas de estas apuestas ven tu nombre. Esto no se puede deshacer.',
  'Yes, these are mine': 'Sí, son mías',
  'Since {day}': 'Desde el {day}',
  'These are not mine': 'No son mías',
  'Are these not yours?': '¿No son tuyas?',
  'This link stops working, and {name} hears of it. Nothing changes in the wagers.':
    'Este enlace deja de funcionar y se lo decimos a {name}. En las apuestas no cambia nada.',
  'You have taken over nothing': 'No te has quedado con nada',
  'The link does not work any more, and {name} knows that it went to the wrong person. If you have bet with them under another name, ask them for the link of that guest.':
    'El enlace ya no funciona, y {name} sabe que llegó a la persona equivocada. Si han apostado con otro nombre, pídele el enlace de ese nombre.',
  'Whoever has opened the link for {name} says that these wagers are not theirs.':
    'Quien abrió el enlace para {name} dice que estas apuestas no son suyas.',
  'The link does not work any more. Check to whom you have sent it. For a new one, tap {name} at the table.':
    'El enlace ya no funciona. Comprueba a quién se lo enviaste. Para obtener otro, toca a {name} en la mesa.',

  // Settings
  'How you use the app': 'Cómo usas la aplicación',
  'Keyboard shortcuts are off. You can turn them on under “Account”.':
    'Los atajos de teclado están desactivados. Puedes activarlos en «Cuenta».',
  'How days are written': 'Cómo se escriben las fechas',
  Automatic: 'Automático',
  'Also in the fields in which you enter a day. With “Automatic”, your browser decides how they look.':
    'También en los campos en los que escribes una fecha. Con «Automático», tu navegador decide cómo se ven.',
  'DD.MM.YYYY': 'DD.MM.AAAA',
  'DD/MM/YYYY': 'DD/MM/AAAA',
  'MM/DD/YYYY': 'MM/DD/AAAA',
  'YYYY-MM-DD': 'AAAA-MM-DD',
  'Open the calendar': 'Abrir el calendario',
  'This is no day. Write it like {example}.': 'Esto no es una fecha. Escríbela así: {example}.',
  'Turn on now': 'Activar ahora',
  'Start with the table of all wagers and predictions':
    'Empezar con la tabla de todas las apuestas y predicciones',
  'The icon at the top left still leads to the main screen.':
    'El icono de arriba a la izquierda sigue llevando a la pantalla principal.',
  'Use keyboard shortcuts': 'Usar atajos de teclado',
  'Single keys then do something, for example N for a new wager. They do nothing while you type in a field.':
    'Así, una sola tecla hace algo, por ejemplo N para una nueva apuesta. No hacen nada mientras escribes en un campo.',
  'Show all shortcuts': 'Mostrar todos los atajos',

  // Statistics
  'On average you are {said}% sure, and right {right}% of the time.':
    'De media tienes un {said} % de seguridad y aciertas el {right} % de las veces.',
  'On average {name} is {said}% sure, and right {right}% of the time.':
    'De media, {name} tiene un {said} % de seguridad y acierta el {right} % de las veces.',
  'You are a bit too sure. Leave more room for surprises.':
    'Tienes un poco de exceso de confianza. Deja más espacio a las sorpresas.',
  'You know more than you think: you can be more sure.':
    'Sabes más de lo que crees: puedes confiar más.',
  'That fits well: your numbers mean what they say.':
    'Encaja bien: tus números significan lo que dicen.',
  'You and your friends': 'Tú y tus amistades',
  'Whose number was closer to what happened? The other wagers were a tie.':
    '¿Qué número estuvo más cerca de lo que pasó? Las demás apuestas acabaron en empate.',
  Friend: 'Con quién',
  'You were closer': 'Tú más cerca',
  'They were closer': 'La otra persona más cerca',

  // Page of a claim
  'At the table': 'En la mesa',
  'Search and filter in the table': 'Buscar y filtrar en la tabla',
  'Who says what': 'Quién dice qué',
  ready: 'listo',
  'hm…': 'hum…',
  happened: 'sucedió',
  Log: 'Historial',
  Reasons: 'Motivos',
  '{name} says': '{name} dice',
  'You were closest, with {number} for what happened.':
    'Fuiste quien más se acercó, con un {number} para lo que pasó.',
  '{names} were closest, with {number} for what happened.':
    '{names} se acercaron más, con un {number} para lo que pasó.',
  '{name} was closest, with {number} for what happened.':
    '{name} se acercó más, con un {number} para lo que pasó.',
  'You gave it only {given}%. What did you miss? A surprise is a good teacher.':
    'Le diste solo un {given} %. ¿Qué se te escapó? Una sorpresa enseña mucho.',
  'You gave it {given}%. You were unsure, and that was reasonable.':
    'Le diste un {given} %. Tenías dudas, y era razonable.',
  'You gave it {given}%. You saw it coming.': 'Le diste un {given} %. Lo viste venir.',
  'What does the score mean?': '¿Qué significa la puntuación?',
  Details: 'Detalles',
  // The table with everything
  People: 'Personas',
  Day: 'Fecha',
  'Result known': 'Resultado conocido',
  'Result expected': 'Resultado esperado',
  Result: 'Resultado',
  'Your score': 'Tu puntuación',
  Number: 'Número',
  'Won or lost': 'Ganado o perdido',
  Columns: 'Columnas',
  'Columns ({n} compared)': 'Columnas ({n} en comparación)',
  'Compare with': 'Comparar con',
  'Nobody yet: this needs a wager that has started.':
    'Aún nadie: hace falta una apuesta que haya empezado.',
  'Up to {n} people, beside your own columns.':
    'Hasta {n} personas, además de tus propias columnas.',
  'For each person': 'Para cada persona',
  'All of these together': 'Todas estas juntas',
  'average of {n}': 'media de {n}',
  '{won} won, {lost} lost': '{won} ganado, {lost} perdido',
  'Columns of somebody else, to compare. Several are possible.':
    'Columnas de otra persona, para comparar. Pueden ser varias.',
  'Only these columns for each person': 'Solo estas columnas para cada persona',
  'See the details': 'Ver los detalles',
  'Width of the details': 'Ancho de los detalles',
  'Close the details': 'Cerrar los detalles',
  'Details beside the table': 'Detalles junto a la tabla',
  'Open the page': 'Abrir la página',
  'Beside others, your score of a wager is that of your number in the wager alone, so that it is fair. Averages are only comparable if they are about the same wagers.':
    'Junto a otras personas, tu puntuación en una apuesta es solo la de tu número en ella, para que sea justo. Las medias solo se pueden comparar si son sobre las mismas apuestas.',
  'You win or lose': 'Ganas o pierdes',
  'Wagers and predictions': 'Apuestas y predicciones',
  'What only your groups can see is missing here at the moment.':
    'Lo que solo tus grupos pueden ver falta aquí en este momento.',
  'There is nothing yet. What do you think will happen?': 'Aún no hay nada. ¿Qué crees que pasará?',
  'Nothing matches this search.': 'Nada coincide con esta búsqueda.',
  'Scores: 0 is perfect, 2 is the worst. A blind guess between two outcomes gets 0.50. Your earlier numbers count too, for as long as you kept them.':
    'Puntuaciones: 0 es perfecto, 2 es lo peor. Adivinar a ciegas entre dos opciones da 0,50. Tus números anteriores también cuentan, por el tiempo que los mantuviste.',
  'Show everything': 'Mostrar todo',
  Filters: 'Filtros',
  State: 'Estado',
  Kind: 'Tipo',
  'Result due': 'Resultado pendiente',
  Finished: 'Terminadas',
  All: 'Todas',
  Both: 'Ambas',
  Search: 'Buscar',
  'Claim, outcome or person': 'Afirmación, opción o persona',
  'Sort by': 'Ordenar por',
  'Last changed': 'Último cambio',
  'Earliest day first': 'Primero la fecha más próxima',
  'Latest day first': 'Primero la fecha más lejana',
  'Best score first': 'Primero la mejor puntuación',
  'Worst score first': 'Primero la peor puntuación',
  'Most won first': 'Primero lo más ganado',
  'Most lost first': 'Primero lo más perdido',
  'Fewer filters': 'Menos filtros',
  'More filters': 'Más filtros',
  With: 'Con',
  everybody: 'todo el mundo',
  'Seen by': 'Vista por',
  'no matter who': 'cualquiera',
  'the public link': 'el enlace público',
  'any group': 'cualquier grupo',
  'With a public link, or seen by a group': 'Con enlace público, o visto por un grupo',
  Whose: 'De quién',
  'mine and those of others': 'mías y de otras personas',
  'only mine': 'solo mías',
  'only those of others': 'solo de otras personas',
  'those that I have left': 'las que he abandonado',
  From: 'Desde',
  Before: 'Antes del',
  'Nobody: a prediction': 'Nadie: una predicción',
  'New prediction or wager': 'Nueva predicción o apuesta',
  'How likely is it, in percent?': '¿Qué probabilidad tiene, en porcentaje?',
  'Who bets with you? (optional)': '¿Quién apuesta contigo? (opcional)',
  'What does {name} say?': '¿Qué dice {name}?',
  'How likely is it for {name}, in percent?': '¿Qué probabilidad tiene para {name}, en porcentaje?',
  'Everyone bets at most': 'Cada persona apuesta como máximo',
  'Save prediction': 'Guardar predicción',
  'More fields': 'Más campos',
  'Not sure how likely? Find out': '¿No sabes qué probabilidad darle? Averígualo',
  'No connection: save it anyway. It is sent when the connection is back.':
    'Sin conexión: guárdalo igualmente. Se envía cuando vuelva la conexión.',
  'The state': 'El estado',
  'The kind': 'El tipo',
  'With you, or only between others': 'Contigo, o solo entre otras personas',
  'Who takes part. Several are possible.': 'Quién participa. Pueden ser varias personas.',
  'A group that can see it': 'Un grupo que puede verla',
  'The day of the result, or on which it is expected':
    'La fecha del resultado, o en la que se espera',
  'The order. With - the other way round.': 'El orden. Con - al revés.',
  'What can I search for?': '¿Qué puedo buscar?',
  'Type any words of the claim, the outcomes or the names. The filters write these parts for you, and you can type them too:':
    'Escribe cualquier palabra de la afirmación, las opciones o los nombres. Los filtros escriben estas partes por ti, y también puedes escribirlas tú:',
  'The address of the page has the search in it, so you can keep it as a bookmark.':
    'La dirección de la página contiene la búsqueda, así que puedes guardarla en tus marcadores.',
  '“{text}” is saved on this device. It is sent when there is a connection.':
    '«{text}» está guardado en este dispositivo. Se envía cuando haya conexión.',
  '“{text}” is saved.': '«{text}» está guardado.',
  '“{text}” is saved. Only you see it.': '«{text}» está guardado. Solo lo ves tú.',
  '{open} or {bet}': '{open} o {bet}',
  'Open it': 'Ábrelo',
  'bet on it': 'apuesta sobre ello',
  '{found} of {n} entries': {
    one: '{found} de {n} entrada',
    other: '{found} de {n} entradas',
  },

  // Predictions and wagers in lists
  'You say {numbers}': 'Dices {numbers}',
  'Result: {result}': 'Resultado: {result}',
  'Result expected on {day}': 'Resultado esperado el {day}',
  'Your score: {score}': 'Tu puntuación: {score}',
  'Nothing is shared at the moment. To share something, open a prediction or wager of yours and look under “More”. For a new wager, you can also choose its groups in the form.':
    'Ahora mismo no hay nada compartido. Para compartir algo, abre una predicción o apuesta tuya y mira en «Más». En una apuesta nueva, también puedes elegir sus grupos en el formulario.',
  'Shared predictions and wagers': 'Predicciones y apuestas compartidas',
  'Withdrawn predictions': 'Predicciones retiradas',
  '{name} withdrew a prediction on {time}. It was shared since {start}.':
    '{name} retiró una predicción el {time}. Estaba compartida desde el {start}.',
  '{names}, since {time}': '{names}, desde el {time}',
  'With all numbers of {names}': 'Con todos los números de {names}',
  you: 'ti',
  'It waits for answers': 'Espera respuestas',
  Wager: 'Apuesta',
  Prediction: 'Predicción',
  'Result disputed': 'Resultado en disputa',
  'Your answer is missing': 'Falta tu respuesta',
  'Result proposed': 'Resultado propuesto',
  'Cancelling proposed': 'Cancelación propuesta',
  'Change proposed': 'Cambio propuesto',
  'Question about a group': 'Pregunta sobre un grupo',
  Due: 'Pendiente',
  'Block {name}': 'Bloquear a {name}',
  'Block {name}?': '¿Bloquear a {name}?',
  Block: 'Bloquear',
  'All their open invitations go from your start page, and you get no mails about new ones. They do not notice. Wagers that you have together go on as before, also with mails and notifications, and a link that they send you still works. You can undo this on your account page.':
    'Todas sus invitaciones abiertas desaparecen de tu página de inicio, y no recibes correos sobre las nuevas. No se da cuenta. Las apuestas que tienen en común siguen como antes, también con correos y notificaciones, y un enlace que te envíe sigue funcionando. Puedes deshacerlo en la página de tu cuenta.',
  'no valid result': 'sin resultado válido',
  'Waiting for others to answer': 'A la espera de que respondan los demás',
  'Deleted account': 'Cuenta borrada',
  'You win and lose nothing.': 'No ganas ni pierdes nada.',
  'You win {amount}.': 'Ganas {amount}.',
  'You lose {amount}.': 'Pierdes {amount}.',

  // The page of an invitation
  'You are invited to a wager': 'Te han invitado a una apuesta',
  'A wager between friends: everybody says how likely something is, and whoever is further off pays the others. This site only does the calculation. No money goes through it.':
    'Una apuesta amistosa: cada persona dice lo probable que es algo, y quien se aleje más paga a los demás. Este sitio solo hace las cuentas. Por él no pasa dinero.',
  'You see what it is about after you have logged in.':
    'Verás de qué se trata después de iniciar sesión.',
  'Invited by email': 'Con invitación por correo',
  'What do you think?': '¿Qué piensas?',
  'Do not take part': 'No participar',
  'Do not take part?': '¿No participar?',
  '{name} sees that you do not take part.': '{name} ve que no participas.',
  'Whoever has invited you': 'Quien te ha invitado',
  'The invitation ends.': 'La invitación termina.',
  'This link stops working.': 'Este enlace deja de funcionar.',
  'Your numbers': 'Tus números',
  'Sending…': 'Enviando…',
  'Take part': 'Participar',
  'The wager has changed since you have typed your numbers, and nothing was sent. Read it again, and check your numbers before you take part.':
    'La apuesta ha cambiado desde que escribiste tus números, y no se ha enviado nada. Léela otra vez y revisa tus números antes de participar.',
  'Known by {day}': 'Se sabrá antes del {day}',
  'You can only take part with one. What you type stays here until you close this tab.':
    'Solo puedes participar si tienes una. Lo que escribas se queda aquí hasta que cierres esta pestaña.',
  'Nobody sees your numbers, amount and note before the wager starts. Until then you can change them or leave.':
    'Nadie ve tus números, tu cantidad ni tu nota antes de que empiece la apuesta. Hasta entonces puedes cambiarlos o abandonar.',
  'When does it start?': '¿Cuándo empieza?',
  'It starts when nobody is missing any more. An invitation that nobody answers stops counting after 7 days, and whoever has invited can start earlier.':
    'Empieza cuando ya no falte nadie. Una invitación que nadie responde deja de contar a los 7 días, y quien ha invitado puede empezar antes.',
  'After that, all who take part and the groups see them, and the wager counts.':
    'Después los ven todas las personas que participan y los grupos, y la apuesta cuenta.',
  'After that, all who take part see them, and the wager counts.':
    'Después los ven todas las personas que participan, y la apuesta cuenta.',
  'You take part as {name}.': 'Participas como {name}.',
  'you are one of them': 'tú también',
  'Everybody there, now or later, sees all numbers, notes and amounts, also yours, after the start, and who has to pay. If you take part, you agree to that.':
    'Todas las personas que estén allí, ahora o más tarde, ven después del inicio todos los números, notas y cantidades, también los tuyos, y quién tiene que pagar. Si participas, lo aceptas.',
  'See the whole wager': 'Ver la apuesta completa',
  Agree: 'De acuerdo',
  'I do not agree': 'No estoy de acuerdo',
  'Next, you enter what {names} say. Until then, your number and your amount stay hidden.':
    'Después escribes lo que dicen {names}. Hasta entonces, tu número y tu cantidad quedan ocultos.',
  'Next, you enter what {names} say, one after the other.':
    'Después escribes lo que dicen {names}, uno tras otro.',
  'Ask {name}, and type in the answers.': 'Pregunta a {name} y escribe sus respuestas.',
  'Or hand over the device, so that both of you answer without knowing the number of the other. That is the most honest way.':
    'O pásale el dispositivo, para que cada persona responda sin conocer el número de la otra. Es lo más honesto.',
  'Or hand over the device, so that nobody hears the number before all have said theirs.':
    'O pasen el dispositivo, para que nadie oiga un número antes de que todos hayan dicho el suyo.',
  'Everyone chooses an amount. The lowest one counts for everybody.':
    'Cada persona elige una cantidad. La más baja vale para todos.',
  'Save wager': 'Guardar apuesta',
  'All time': 'Desde siempre',
  'Last 12 months': 'Últimos 12 meses',
  'Last 3 months': 'Últimos 3 meses',
  'See these in the table': 'Ver estas en la tabla',
  Table: 'Tabla',
  Statistics: 'Estadísticas',
  View: 'Vista',
  'Table or statistics': 'Tabla o estadísticas',
  'Statistics of': 'Estadísticas de',
  'Statistics of {name}': 'Estadísticas de {name}',
  '{name} (guest)': '{name} (sin cuenta)',
  'Only numbers in wagers that you can see count here, not the predictions of {name}.':
    'Aquí solo cuentan los números de apuestas que puedes ver, no las predicciones de {name}.',
  'You have no results here. These people have some:':
    'Aquí no tienes resultados. Estas personas sí:',
  '{name} has no results here. These people have some:':
    '{name} no tiene resultados aquí. Estas personas sí:',
  '{name} and the others': '{name} y los demás',
  '{name} was closer': '{name} más cerca',
  'The other was closer': 'La otra persona más cerca',
  'Wagers with a number of somebody. The statistics are about them then.':
    'Apuestas con un número de alguien. Entonces las estadísticas son sobre esa persona.',
  '{n} results': {
    one: '{n} resultado',
    other: '{n} resultados',
  },
  '{found} of {n} results': {
    one: '{found} de {n} resultado',
    other: '{found} de {n} resultados',
  },
  // Inviting somebody to a wager
  'If friends of yours have wagers with {name} as a guest too, they can each send a link of their own, also if they use another name.':
    'Si amistades tuyas también tienen apuestas con {name} sin cuenta, cada una puede enviar su propio enlace, aunque usen otro nombre.',
  'Invite someone else': 'Invitar a otra persona',
  'Make a link': 'Crear un enlace',
  'You can only invite somebody with one.': 'Solo puedes invitar a alguien si tienes una.',
  'Who takes part: {people}.': 'Quién participa: {people}.',
  'Your last numbers are not sent yet. After that, you can add a guest.':
    'Tus últimos números aún no se han enviado. Después podrás añadir a alguien sin cuenta.',
  Guest: 'Sin cuenta',
  Username: 'Nombre de usuario',
  'Email address': 'Correo electrónico',
  Name: 'Nombre',
  'Whoever has an account sees the invitation in the app, so you need not send a link. For everybody else, there is one: it is for one person and works once. With it, they also take over your wagers with a guest of the same name.':
    'Quien tiene cuenta ve la invitación en la aplicación, así que no hace falta enviar un enlace. Para todos los demás hay uno: es para una sola persona y funciona una vez. Con él, también se queda con tus apuestas con alguien sin cuenta que tenga el mismo nombre.',
  'With the link, {name} also takes over all your wagers with a guest of this name.':
    'Con el enlace, {name} también se queda con todas tus apuestas con alguien sin cuenta que tenga este nombre.',
  'What do you call {email}?': '¿Cómo llamas a {email}?',
  'The others see this name, and not the address.': 'Los demás ven este nombre, y no la dirección.',
  'Say what you call this person.': 'Di cómo llamas a esta persona.',
  'The others would see this address. Say what you call this person.':
    'Los demás verían esta dirección. Di cómo llamas a esta persona.',
  'Enter their numbers myself': 'Escribir yo sus números',
  'Enter their numbers myself: {label}': 'Escribir yo sus números: {label}',
  'Save and start': 'Guardar y empezar',
  '{name} takes part as a guest then. The link goes on working: with it, they can take over the wager later.':
    '{name} participa entonces sin cuenta. El enlace sigue funcionando: con él puede quedarse con la apuesta más tarde.',
  'Nobody is missing any more, so the wager starts, and everybody sees all numbers.':
    'Ya no falta nadie, así que la apuesta empieza y todos ven todos los números.',
  '{inviter} has bet with you under this name, without an account. If you take part, these wagers become yours too, and this cannot be undone. If they are not yours, do not take part: the link is for somebody else.':
    '{inviter} ha apostado contigo con este nombre, sin que tuvieras cuenta. Si participas, esas apuestas también pasan a ser tuyas, y no se puede deshacer. Si no son tuyas, no participes: el enlace es para otra persona.',
  '{name} sees the invitation in the app.': '{name} ve la invitación en la aplicación.',
  'Send a link as well': 'Enviar también un enlace',
  // The picture of the user
  'This file is no picture that your browser can read. Choose another one.':
    'Este archivo no es una imagen que tu navegador pueda leer. Elige otra.',
  'Your picture is saved.': 'Tu imagen está guardada.',
  'Your picture is removed.': 'Tu imagen se ha quitado.',
  'Your picture': 'Tu imagen',
  'Your picture is for people in your groups and wagers, and for those whom you invite.':
    'Tu imagen es para las personas de tus grupos y apuestas, y para quienes invites.',
  'Change the picture': 'Cambiar la imagen',
  'Choose a picture': 'Elegir una imagen',
  'Remove the picture': 'Quitar la imagen',
  // Why all this?
  'We are often more sure than we should be. Wagers with friends show that in a friendly way, and with practice one gets better. Here is how.':
    'Solemos tener más seguridad de la que deberíamos. Las apuestas entre amistades lo muestran de forma amable, y con práctica se mejora. Aquí te explicamos cómo.',
  'What is epistemology?': '¿Qué es la epistemología?',
  'The part of philosophy that asks what we know, and how.':
    'La parte de la filosofía que pregunta qué sabemos y cómo.',
  'Epistemology asks: what is knowledge, and when is a belief justified? One practical answer is that beliefs are not simply true or false. You hold each one more or less strongly, for example at 70%. Philosophers call this number a credence.':
    'La epistemología pregunta: ¿qué es el conocimiento y cuándo está justificada una creencia? Una respuesta práctica es que las creencias no son simplemente verdaderas o falsas. Sostienes cada una con más o menos fuerza, por ejemplo al 70 %. En filosofía, este número se llama credencia.',
  'New evidence moves the number up or down. Bayes’ rule says how far: much if the evidence fits only one of the answers, and little if it fits all of them.':
    'Los indicios nuevos suben o bajan el número. La regla de Bayes dice cuánto: mucho si encajan solo con una de las respuestas, y poco si encajan con todas.',
  'And what do wagers have to do with it? In 1926, the philosopher Frank Ramsey proposed to measure how strongly somebody believes something by the wagers that they would accept. This app does just that. Over time, you also see whether your numbers are calibrated: whether what you call 70% happens in 70% of the cases.':
    '¿Y qué tienen que ver las apuestas? En 1926, el filósofo Frank Ramsey propuso medir la fuerza de una creencia por las apuestas que alguien aceptaría. Esta aplicación hace justo eso. Con el tiempo también ves si tus números están calibrados: si lo que llamas 70 % pasa en el 70 % de los casos.',
  'What is epistemic hygiene?': '¿Qué es la higiene epistémica?',
  'Small habits that keep wrong beliefs away.': 'Pequeños hábitos que alejan las creencias falsas.',
  'You wash your hands so that you do not get ill, and do not make others ill. Epistemic hygiene is the same for beliefs: with a few habits, you catch fewer wrong ones, and pass on fewer.':
    'Te lavas las manos para no enfermar ni contagiar a los demás. La higiene epistémica es lo mismo para las creencias: con unos pocos hábitos, atrapas menos creencias falsas y transmites menos.',
  'Say your number first.': 'Di primero tu número.',
  'Whoever hears the others before is pulled towards them. That is why numbers stay hidden here at first.':
    'Quien oye antes a los demás se acerca a ellos. Por eso aquí los números están ocultos al principio.',
  'Ask where you know it from.': 'Pregúntate de dónde lo sabes.',
  'Have you seen it, or only heard it often? Hearing it five times from the same source counts once.':
    '¿Lo has visto, o solo lo has oído muchas veces? Oírlo cinco veces de la misma fuente cuenta una vez.',
  'Look for what speaks against it.': 'Busca lo que habla en contra.',
  'What would you expect to see if you were wrong? Then look for exactly that.':
    '¿Qué esperarías ver si te equivocaras? Busca justo eso.',
  'Change your mind in small steps.': 'Cambia de opinión en pasos pequeños.',
  'From 80% to 65% is no defeat. You only take in what is new.':
    'Pasar del 80 % al 65 % no es una derrota. Solo incorporas lo nuevo.',
  'Write it down.': 'Escríbelo.',
  'Afterwards, we all believe that we knew it before. A saved number does not.':
    'Después, todos creemos que ya lo sabíamos. Un número guardado no.',
  '{name} has not confirmed it yet': '{name} aún no lo ha confirmado',
  'Why all this?': '¿Por qué todo esto?',
  'Why all this? In 30 seconds:': '¿Por qué todo esto? En 30 segundos:',
  'For the curious': 'Para curiosos',
  'Read it': 'Leer',
  'Not now': 'Ahora no',
  'All of them': 'Todas',
  'Next: {title}': 'Siguiente: {title}',
  'You say': 'Dices',
  'You believe': 'Crees',
  'Of 10 things that you call this likely, about {n} should happen.':
    'De 10 cosas a las que das esta probabilidad, deberían pasar unas {n}.',
  'You say what you believe. No other number gives you more on average.':
    'Dices lo que crees. Ningún otro número te da más de media.',
  'With {stake} at stake, this costs you {cost} on average.':
    'Con {stake} en juego, esto te cuesta {cost} de media.',
  'Why bet with friends?': '¿Por qué apostar con amistades?',
  'Talk is cheap. A small stake makes us think.':
    'Hablar es gratis. Poner algo en juego nos hace pensar.',
  'It costs nothing to say “I am sure”. With something at stake, even a cookie, we ask ourselves: am I really?':
    'No cuesta nada decir «lo tengo claro». Con algo en juego, aunque sea una galleta, nos preguntamos: ¿de verdad?',
  'That is the point here. A wager shows who sees something that you do not see, and later who was closer to the truth. The amount does not matter much.':
    'De eso se trata aquí. Una apuesta muestra quién ve algo que tú no ves, y después quién estuvo más cerca de la verdad. La cantidad no importa mucho.',
  'What if there are more than two answers?': '¿Y si hay más de dos respuestas?',
  'Then even your favorite is often wrong.': 'Entonces incluso tu favorita falla a menudo.',
  'Your favorite is the answer that you find most likely. You are wrong if any other answer happens, no matter which.':
    'Tu favorita es la respuesta que te parece más probable. Te equivocas si pasa cualquier otra, sea cual sea.',
  'For example, the weather on Sunday: sun 40%, clouds 35%, rain 25%. Sun is your favorite, but in 60% of such cases it is cloudy or it rains. So you expect to be wrong 6 times in 10.':
    'Por ejemplo, el tiempo del domingo: sol 40 %, nubes 35 %, lluvia 25 %. El sol es tu favorito, pero en el 60 % de esos casos está nublado o llueve. Así que esperas equivocarte 6 de cada 10 veces.',
  'That is no mistake. With many answers, one is rarely very sure. Only ask yourself whether it fits: would you be surprised if your favorite did not happen?':
    'No es un error. Con muchas respuestas, casi nunca hay mucha seguridad. Solo pregúntate si encaja: ¿te sorprendería que tu favorita no pasara?',
  'What does 70% mean?': '¿Qué significa 70 %?',
  'A number for “maybe” that you can check later.':
    'Un número para el «quizás» que puedes comprobar después.',
  'One result cannot tell whether a number was good. Many can. If everything that you call 70% happens, you were not sure enough.':
    'Un solo resultado no dice si un número era bueno. Muchos sí. Si pasa todo lo que llamas 70 %, te faltó seguridad.',
  'How do I find my number?': '¿Cómo encuentro mi número?',
  'Start with how often such things happen.': 'Empieza por la frecuencia con que pasan esas cosas.',
  'Look from the outside.': 'Mira desde fuera.',
  'How often do things like this happen? If 3 of the last 10 building projects were ready on time, start near 30%.':
    '¿Con qué frecuencia pasan cosas así? Si 3 de las últimas 10 obras terminaron a tiempo, empieza cerca del 30 %.',
  'Then look at this case.': 'Luego mira este caso.',
  'What is different here? Move the number, but only a little.':
    '¿Qué es distinto aquí? Mueve el número, pero solo un poco.',
  'Imagine that you are wrong.': 'Imagina que te equivocas.',
  'If a good reason comes to mind quickly, you are too sure.':
    'Si enseguida se te ocurre un buen motivo, tienes demasiada seguridad.',
  'Find your number by comparing it with a spinner':
    'Encuentra tu número comparándolo con una ruleta',
  'Why is my honest number the best one?': '¿Por qué mi número sincero es el mejor?',
  'Try it: to say more than you believe costs you.':
    'Pruébalo: decir más de lo que crees te cuesta.',
  'This is what the Brier score does, which decides who gets how much. No trick wins more, only knowing more.':
    'Eso es lo que hace la puntuación de Brier, que decide quién recibe cuánto. Ningún truco gana más, solo saber más.',
  'Why not simply even odds?': '¿Por qué no simplemente a partes iguales?',
  'Because two people are rarely equally sure.':
    'Porque dos personas rara vez tienen la misma seguridad.',
  'You say 70%, Bob says 45%.': 'Tú dices 70 %, Bob dice 45 %.',
  'Even odds, for 5 €': 'A partes iguales, por 5 €',
  'You expect to win 2.00 €, Bob expects only 0.50 €.':
    'Tú esperas ganar 2,00 €, Bob solo espera 0,50 €.',
  'With your numbers, for up to 10 €': 'Con sus números, por hasta 10 €',
  'Both of you expect to win the same: 0.63 €.': 'Los dos esperan ganar lo mismo: 0,63 €.',
  'And if you say 70% and Bob says 90%? With even odds, both want the same side, so there is no wager. Here there is one.':
    '¿Y si tú dices 70 % y Bob dice 90 %? A partes iguales, los dos quieren el mismo lado, así que no hay apuesta. Aquí sí la hay.',
  'Why am I too sure?': '¿Por qué me paso de seguridad?',
  'Most people are, above all with hard questions.':
    'Le pasa a la mayoría, sobre todo con preguntas difíciles.',
  'We remember the reasons for our opinion and forget to look for the others. That feels like knowledge.':
    'Recordamos los motivos a favor de nuestra opinión y olvidamos buscar los otros. Eso se siente como saber.',
  'What helps: quick feedback, many small predictions, and friends who disagree.':
    'Lo que ayuda: saber pronto el resultado, muchas predicciones pequeñas y amistades que no están de acuerdo.',
  'See how sure you should be': 'Mira cuánta seguridad deberías tener',
  'What is a good question?': '¿Qué es una buena pregunta?',
  'One that nobody needs to argue about later.':
    'Una sobre la que nadie tenga que discutir después.',
  'It has an end.': 'Tiene un final.',
  'Not “soon”, but “before 1 March”.': 'No «pronto», sino «antes del 1 de marzo».',
  'Anybody can check it.': 'Cualquiera puede comprobarla.',
  'Not “the party is good”, but “the last guest leaves after 2 o’clock”.':
    'No «la fiesta es buena», sino «la última persona se va después de las 2».',
  'You disagree about it.': 'No están de acuerdo sobre ella.',
  'If all say 95%, look for another question.': 'Si todos dicen 95 %, busquen otra pregunta.',
  'Was I wrong?': '¿Me equivoqué?',
  'One surprise can be bad luck. Ten are a pattern.':
    'Una sorpresa puede ser mala suerte. Diez son un patrón.',
  'You said 90% and it did not happen? That alone is no mistake: it should happen 1 time in 10.':
    '¿Dijiste 90 % y no pasó? Eso solo no es un error: debería ocurrir 1 de cada 10 veces.',
  'Ask two questions. Did somebody else see it coming, and what did they know? And how often does this happen to you at 90%?':
    'Hazte dos preguntas. ¿Lo vio venir alguien más, y qué sabía? ¿Y cada cuánto te pasa esto con un 90 %?',
  'Is this gambling?': '¿Es esto un juego de azar?',
  'No. Nobody earns money with your wagers.': 'No. Nadie gana dinero con sus apuestas.',
  'Gambling lives from chance, big hopes and a house that always wins. Here there is no house: what one friend loses, another one gets, and no money moves through this site.':
    'Los juegos de azar viven de la suerte, de grandes esperanzas y de una banca que siempre gana. Aquí no hay banca: lo que una persona pierde lo recibe otra, y por este sitio no pasa dinero.',
  'Keep the stakes so small that losing is funny. If it is ever hard for you to stop betting, please do not use this app, and talk to somebody about it.':
    'Pon tan poco en juego que perder sea divertido. Si alguna vez te cuesta dejar de apostar, no uses esta aplicación y habla con alguien de ello.',
  Main: 'Principal',
  'Menu of {name}': 'Menú de {name}',
  'Show people from': 'Mostrar personas de',
  everywhere: 'todas partes',
  'Not in this group': 'No está en este grupo',
  'Not in this group, only chosen for now': 'No está en este grupo, solo elegido por ahora',
  'Why do you think so?': '¿Por qué lo crees?',
  'When you were this sure before, you were wrong {wrong} of {all} times.':
    'Cuando antes tenías tanta seguridad, te equivocaste {wrong} de {all} veces.',
  'Imagine that you are wrong. What was the reason?':
    'Imagina que te equivocas. ¿Cuál fue el motivo?',
  'No answer is more likely than the others for you. That is as good as tossing a coin.':
    'Ninguna respuesta te parece más probable que las demás. Es como lanzar una moneda.',
  'You expect to be never wrong about this. Really never?':
    'Esperas no equivocarte nunca en esto. ¿De verdad nunca?',
  'Several answers are equally likely for you, and none is more likely.':
    'Varias respuestas te parecen igual de probables, y ninguna lo es más.',
  'What does “wrong” mean here?': '¿Qué significa aquí «equivocarse»?',
  'You expect that your most likely answer is wrong about {n} times in 10.':
    'Esperas que tu respuesta más probable falle unas {n} de cada 10 veces.',
  'You expect to be wrong almost half of the time.':
    'Esperas equivocarte casi la mitad de las veces.',
  'You expect to be wrong about 1 time in 3.': 'Esperas equivocarte más o menos 1 de cada 3 veces.',
  'You expect to be wrong about 1 time in {n}.':
    'Esperas equivocarte más o menos 1 de cada {n} veces.',
  '{names} are not in your group, so no group is chosen. A wager does not add anybody to a group.':
    {
      one: '{names} no está en tu grupo, así que no hay ningún grupo elegido. Una apuesta no añade a nadie a un grupo.',
      other:
        '{names} no están en tu grupo, así que no hay ningún grupo elegido. Una apuesta no añade a nadie a un grupo.',
    },
  'When do you expect the result?': '¿Cuándo esperas el resultado?',
  '7 days earlier': '7 días antes',
  '1 day earlier': '1 día antes',
  '1 day later': '1 día después',
  '7 days later': '7 días después',
  'Usual days': 'Fechas habituales',
  'In a week': 'En una semana',
  'In a month': 'En un mes',
  'In a year': 'En un año',
  'No idea': 'Ni idea',
  'Back to the form': 'Volver al formulario',
  'Between {names}': 'Entre {names}',
  'Say what the wager is about.': 'Di de qué trata la apuesta.',
  'Wager between {names}': 'Apuesta entre {names}',
  'Tap a friend to bet with them': 'Toca a alguien para apostar',
  'Begin with something whose result you will know soon. Then you see how good your prediction was. Nobody here to bet with? Start with a prediction of your own.':
    'Empieza con algo cuyo resultado sabrás pronto. Así ves lo buena que fue tu predicción. ¿No hay nadie con quien apostar? Empieza con una predicción propia.',
  'Each of them chooses an amount. The lowest one counts for everybody.':
    'Cada persona elige una cantidad. La más baja vale para todos.',
  'Nobody is chosen. Tap yourself for a prediction, and others too for a wager.':
    'No has elegido a nadie. Tócate a ti para una predicción, y también a otras personas para una apuesta.',
  'A wager needs two people. Tap yourself or somebody else.':
    'Una apuesta necesita dos personas. Tócate a ti o a otra persona.',
  '{names} have accounts and bet there. Tap yourself to bet with them.': {
    one: '{names} tiene cuenta y apuesta desde allí. Tócate a ti para apostar también.',
    other: '{names} tienen cuenta y apuestan desde allí. Tócate a ti para apostar también.',
  },
}

export default es
