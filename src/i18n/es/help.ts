/** How to use the app */
const help = {
  Help: 'Ayuda',
  'Help: {title}': 'Ayuda: {title}',
  'All help': 'Toda la ayuda',
  'How it works': 'Cómo funciona',
  'Choose who takes part, and write down what you do not agree on.':
    'Elige quién participa y escribe en qué no están de acuerdo.',
  'Everybody says how likely it is, without seeing the numbers of the others.':
    'Cada persona dice lo probable que es, sin ver los números de los demás.',
  'When you know what happened, resolve it. The app says who pays whom.':
    'Cuando sepas qué pasó, pon el resultado. La aplicación dice quién paga a quién.',
  'How do I start a wager?': '¿Cómo empiezo una apuesta?',
  'Tap the people who take part. A tick shows who is in.':
    'Toca a las personas que participan. Una marca muestra quién está dentro.',
  'You and others: a wager.': 'Tú y otras personas: una apuesta.',
  'Only you: a prediction for yourself.': 'Solo tú: una predicción para ti.',
  'Only others: a wager between them, which you write down.':
    'Solo otras personas: una apuesta entre ellas, que tú anotas.',
  'Somebody is missing? The seat with the plus finds or adds them.':
    '¿Falta alguien? En el asiento con el signo más buscas o añades a esa persona.',
  'Who pays how much?': '¿Quién paga cuánto?',
  'Everybody says how likely it is, and how much they bet at most. The lowest amount counts for all, so nobody can lose more than they want.':
    'Cada persona dice lo probable que es y cuánto apuesta como máximo. La cantidad más baja vale para todos, así que nadie puede perder más de lo que quiere.',
  'The closer your number is to what happens, the better. The further apart the numbers are, the more is paid.':
    'Cuanto más cerca esté tu número de lo que pasa, mejor. Cuanto más se diferencien los números, más se paga.',
  'For example: you say {you}%, Ben says {ben}%, and {amount} € are at stake. If it happens, Ben pays you {ifYes} €. If not, you pay Ben {ifNo} €.':
    'Por ejemplo: tú dices {you} %, Ben dice {ben} % y hay {amount} € en juego. Si pasa, Ben te paga {ifYes} €. Si no, tú pagas a Ben {ifNo} €.',
  'When do the others see my number?': '¿Cuándo ven los demás mi número?',
  'Only when all have answered. Then the wager starts, and everybody in it sees all numbers and amounts at the same time. So nobody can adapt their number to yours.':
    'Solo cuando todos hayan respondido. Entonces empieza la apuesta, y todas las personas que participan ven todos los números y cantidades a la vez. Así nadie puede adaptar su número al tuyo.',
  'Until then you can change your answer. After the start it is fixed.':
    'Hasta entonces puedes cambiar tu respuesta. Después del inicio queda fija.',
  'What is a guest?': '¿Qué es alguien sin cuenta?',
  'Somebody without an account. You type in their name and what they say, or hand them your device. Faces of guests have a dashed edge.':
    'Es alguien que participa sin tener cuenta aquí. Tú escribes su nombre y lo que dice, o le pasas tu dispositivo. Su cara tiene el borde discontinuo.',
  'Does a guest want to join later? Send them the link from the wager. When they log in with it, their earlier wagers with you come along.':
    '¿Quiere unirse más tarde? Envíale el enlace de la apuesta. Cuando inicie sesión con él, sus apuestas anteriores contigo van con su cuenta.',
  'How does a wager end?': '¿Cómo termina una apuesta?',
  'One of you chooses “Resolve” and says what happened. You do not have to meet for that. With guests only, it counts at once.':
    'Alguien del grupo elige «Resolver» y dice qué pasó. No hace falta que se reúnan. Si las demás personas no tienen cuenta, cuenta al instante.',
  'Others with an account are asked whether they agree. Whoever does not answer for 7 days agrees. If somebody does not agree, talk about it and propose something else.':
    'A las demás personas con cuenta se les pregunta si están de acuerdo. Quien no responde en 7 días está de acuerdo. Si alguien no lo está, háblenlo y propongan otra cosa.',
  'Nobody can tell what happened? “No valid result” ends it, and nobody pays.':
    '¿Nadie sabe decir qué pasó? «Sin resultado válido» la termina, y nadie paga.',
  'When does the reminder come?': '¿Cuándo llega el recordatorio?',
  'On the day itself, not after it: you get a mail within about an hour after {time} (12:00 UTC), when the day has begun everywhere on earth. If the result is not known yet, choose a later day, and you are reminded again.':
    'El mismo día, no después: recibes un correo aproximadamente en la hora siguiente a las {time} (12:00 UTC), cuando el día ha empezado en toda la Tierra. Si aún no se conoce el resultado, elige un día posterior y recibirás otro recordatorio.',
  'In a wager, everybody with an account gets one. No mail comes if the result is already there or proposed, if numbers are still missing, or if you choose a day for which that time is over.':
    'En una apuesta, lo reciben todas las personas con cuenta. No llega ningún correo si el resultado ya está puesto o propuesto, si aún faltan números o si eliges un día para el que esa hora ya pasó.',
  'You can turn these mails off in your {page}. The start page shows in any case what waits for a result, from the beginning of the day.':
    'Puedes desactivar estos correos en tu {page}. La página de inicio muestra en cualquier caso lo que espera un resultado, desde el comienzo del día.',
  'How do we pay each other?': '¿Cómo nos pagamos?',
  'Outside of this app, as you like. {page} shows who owes whom. Whoever gets something marks it as received, then it is done.':
    'Fuera de esta aplicación, como quieran. {page} muestra quién debe a quién. Quien recibe algo lo marca como recibido, y listo.',
  'Can I use it alone?': '¿Puedo usarla sin nadie más?',
  'Yes. A prediction is a wager without others and without a stake. Update your number whenever you learn something new, and see later how good you were. You can also turn it into a wager.':
    'Sí. Una predicción es una apuesta sin otras personas y sin nada en juego. Actualiza tu número cuando sepas algo nuevo, y mira después lo bien que acertaste. También puedes convertirla en una apuesta.',
  'Who can see a wager?': '¿Quién puede ver una apuesta?',
  'The people in it, and the groups that you choose. A group sees the numbers only after the start.':
    'Las personas que participan y los grupos que elijas. Un grupo ve los números solo después del inicio.',
  'You can choose a group only if everybody in the wager belongs to it. A wager never adds anybody to a group.':
    'Solo puedes elegir un grupo si todas las personas de la apuesta están en él. Una apuesta nunca añade a nadie a un grupo.',
  'In {page} you make a group, and invite friends in the app or with a link.':
    'En {page} creas un grupo e invitas a tus amistades en la aplicación o con un enlace.',
  'What does the score say?': '¿Qué dice la puntuación?',
  'How far your numbers were from what happened: 0 is perfect, 2 is the worst. Always saying 50% gives 0.5 for a question with two answers. So less than that means that you know something.':
    'Lo lejos que estuvieron tus números de lo que pasó: 0 es perfecto, 2 es lo peor. Decir siempre 50 % da 0,5 en una pregunta con dos respuestas. Así que menos que eso significa que sabes algo.',
  'One result is mostly luck. After about twenty, the average begins to mean something.':
    'Un solo resultado es sobre todo suerte. Después de unos veinte, la media empieza a significar algo.',
  'How do I find an old wager?': '¿Cómo encuentro una apuesta antigua?',
  'With a friend: tap them at the table, and you see what is open and what is over.':
    'Con una amistad: tócala en la mesa y verás lo que está sin resolver y lo que ha terminado.',
  'Everything else: {page} has it all in one table, with search, filters and statistics. The icon at the top right opens it.':
    'Todo lo demás: {page} lo tiene todo en una tabla, con búsqueda, filtros y estadísticas. Se abre con el icono de arriba a la derecha.',
  'Does it work on all my devices?': '¿Funciona en todos mis dispositivos?',
  'Yes, log in with the same email address. Without a connection you can still read, and write down something new. It is sent later.':
    'Sí, inicia sesión con el mismo correo electrónico. Sin conexión también puedes leer y anotar algo nuevo. Se envía más tarde.',
  'In your {page} you choose keyboard shortcuts, your picture, how days are written, and whether the app starts with the table.':
    'En tu {page} eliges los atajos de teclado, tu imagen, cómo se escriben los días y si la aplicación empieza con la tabla.',
}
export default help
