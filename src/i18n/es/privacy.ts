/** What the server stores, and who can read it */
const privacy = {
  'Do I need an account?': '¿Necesito una cuenta?',
  'No. The wager calculator and “How sure are you?” work without one. What you enter there stays in your browser, and a link that you share holds everything itself.':
    'No. La calculadora de apuestas y «¿Cuánta seguridad tienes?» funcionan sin ella. Lo que escribes allí se queda en tu navegador, y un enlace que compartes lo contiene todo.',
  'What is an account for?': '¿Para qué sirve una cuenta?',
  'It keeps your predictions and wagers, for all your devices. You can change your mind as often as you like, and see later how good your predictions were. You can also bet with others who have an account: everybody enters their own numbers.':
    'Guarda tus predicciones y apuestas para todos tus dispositivos. Puedes cambiar de opinión cuando quieras, y ver más tarde lo buenas que fueron tus predicciones. También puedes apostar con otras personas que tengan cuenta: cada una escribe sus propios números.',
  'What does it cost?': '¿Cuánto cuesta?',
  'Nothing. There are no ads either.': 'Nada. Tampoco hay publicidad.',
  'Who can read what I save?': '¿Quién puede leer lo que guardo?',
  'Predictions: only you. Wagers with people who have an account: they too, as the next answer says. Being in a group with somebody shows them none of it, unless it is shared with the group. And whoever runs this site can read all of it, as the next answer says.':
    'Predicciones: solo tú. Apuestas con personas que tienen cuenta: también ellas, como dice la respuesta siguiente. Estar en un grupo con alguien no le muestra nada de eso, a menos que se comparta con el grupo. Y quien gestiona este sitio puede leerlo todo, como dice la respuesta siguiente.',
  'What can whoever runs this site do?': '¿Qué puede hacer quien gestiona este sitio?',
  'They can read everything that the server stores, with the tools of the server, or by changing the program. That includes private predictions and email addresses. So do not write down what they must not know.':
    'Puede leer todo lo que guarda el servidor, con las herramientas del servidor o cambiando el programa. Eso incluye las predicciones privadas y los correos electrónicos. Así que no escribas lo que no deba saber.',
  'They can see the mails that the site sends, also the codes to log in, and so log in as you.':
    'Puede ver los correos que envía el sitio, también los códigos para iniciar sesión, y con ellos entrar en tu cuenta.',
  'They can choose admins of the site. The app shows these only how many accounts, wagers and predictions there are, not what is in them or whose they are.':
    'Puede nombrar admins del sitio. A ellos, la aplicación solo les muestra cuántas cuentas, apuestas y predicciones hay, no qué contienen ni de quién son.',
  'An admin can give your account another email address, for example if you have lost your mailbox. Whoever has that address can log in as you and read everything. You are logged out on all devices, and your old address gets a notice. But a mail can get lost. If you are suddenly logged out and cannot log in any more, ask what has happened.':
    'Un admin puede dar a tu cuenta otro correo electrónico, por ejemplo si has perdido tu buzón. Quien tenga esa dirección puede entrar en tu cuenta y leerlo todo. Tu sesión se cierra en todos los dispositivos, y tu dirección anterior recibe un aviso. Pero un correo puede perderse. Si de repente tu sesión está cerrada y ya no puedes iniciarla, pregunta qué ha pasado.',
  'An admin can make a member of a group its admin. That does not show the group to them.':
    'Un admin puede nombrar admin de un grupo a alguien de ese grupo. Eso no le muestra el grupo.',
  'What do the others in a wager see?': '¿Qué ven los demás en una apuesta?',
  'Somebody whose name you only type gets no mail and sees nothing.':
    'Alguien de quien solo escribes el nombre no recibe ningún correo y no ve nada.',
  'Whoever opens the link of an invitation sees your username. After a login they see what the wager is about, who takes part and who else is invited, but no numbers and amounts.':
    'Quien abre el enlace de una invitación ve tu nombre de usuario. Después de iniciar sesión ve de qué trata la apuesta, quién participa y quién más tiene invitación, pero ningún número ni cantidad.',
  'Whoever opens the link of a guest and logs in sees all wagers of yours with that guest: what they are about, when they were made, who takes part, and the numbers and amounts that you have typed for the guest. The link of an invitation shows them too, if you have invited the person under the same name.':
    'Quien abre el enlace de una persona sin cuenta e inicia sesión ve todas tus apuestas con esa persona: de qué tratan, cuándo se hicieron, quién participa y los números y cantidades que has escrito por ella. El enlace de una invitación también las muestra, si has invitado a la persona con el mismo nombre.',
  'All who take part see whom you have invited, by the username or name that you have typed, and who does not want to take part.':
    'Todas las personas que participan ven a quién has invitado, con el nombre de usuario o el nombre que has escrito, y quién no quiere participar.',
  'Until a wager starts, the others see only whether you have answered. After that, all who take part see the numbers, the amount and the note of your answer, and that stays so.':
    'Hasta que empieza una apuesta, los demás solo ven si has respondido. Después, todas las personas que participan ven los números, la cantidad y la nota de tu respuesta, y eso sigue así.',
  'If somebody proposes a result, to cancel the wager, to change the text of a wager, or which groups see it, all who take part see who does it, what they propose, and who agrees, does not agree or has not answered. Whoever does not answer for 7 days agrees, except to cancel the wager.':
    'Si alguien propone un resultado, cancelar la apuesta, cambiar su texto o qué grupos la ven, todas las personas que participan ven quién lo hace, qué propone y quién está de acuerdo, no lo está o no ha respondido. Quien no responde en 7 días está de acuerdo, excepto para cancelar la apuesta.',
  'When all have agreed to another text, everybody in the wager goes on seeing the earlier ones, also those who join later. What you changed before somebody else had joined, nobody sees.':
    'Cuando todos han aceptado otro texto, todas las personas de la apuesta siguen viendo los anteriores, también quienes se unan más tarde. Lo que cambiaste antes de que se uniera otra persona no lo ve nadie.',
  'Nobody sees the numbers and notes that you saved for yourself, before or after it, unless you share them with a group. If you make your own copy of a wager, the others in it do not see that, or what is in it. Only the groups with which you share your numbers do, also what you add there. If you leave a wager, the others in it see that you have left.':
    'Nadie ve los números y notas que has guardado para ti, antes o después, a menos que los compartas con un grupo. Si haces tu propia copia de una apuesta, los demás no ven que existe ni lo que contiene. Solo lo ven los grupos con los que compartes tus números, también lo que añadas allí. Si abandonas una apuesta, los demás ven que la has abandonado.',
  'Nobody sees your email address.': 'Nadie ve tu correo electrónico.',
  'Your name and your picture are only for people who are in a group with you, or were in a wager with you that has started. Everybody else sees your username, for example in an invitation.':
    'Tu nombre y tu imagen son solo para personas que están en un grupo contigo, o que participaron contigo en una apuesta que ha empezado. Los demás ven tu nombre de usuario, por ejemplo en una invitación.',
  'Whoever has an account can find out whether somebody has a username. If you invite somebody by email address, the site does not tell you whether they have an account. Nor does it tell people that you have blocked them.':
    'Quien tiene una cuenta puede averiguar si existe un nombre de usuario. Si invitas a alguien por correo electrónico, el sitio no te dice si tiene cuenta. Tampoco dice a nadie que lo has bloqueado.',
  'What do the others in a group see?': '¿Qué ven los demás en un grupo?',
  'Your name and username, whether you are an admin, and the order in which people have joined. Whoever has the link of the group, or is invited by an admin, sees its name and who is in it after a login. The admins see who is invited and has not joined. Nothing of your predictions and wagers, unless it is shared with the group. All who are in the group, now or later, see what is shared:':
    'Tu nombre y tu nombre de usuario, si eres admin y en qué orden se ha unido la gente. Quien tiene el enlace del grupo, o una invitación de un admin, ve su nombre y quién está en él después de iniciar sesión. Los admins ven quién tiene invitación y quién no se ha unido. Nada de tus predicciones y apuestas, a menos que se comparta con el grupo. Todas las personas que están en el grupo, ahora o más tarde, ven lo que se comparte:',
  'A prediction, if you share it: the question, all your numbers with their notes and times, also those that you add later, those of a wager, and those of a wager that never started, and the result. If it is part of a wager, they see nothing of the wager and of the others in it.':
    'Una predicción, si la compartes: la pregunta, todos tus números con sus notas y horas, también los que añadas más tarde, los de una apuesta y los de una apuesta que nunca empezó, y el resultado. Si forma parte de una apuesta, no ven nada de la apuesta ni de quienes participan en ella.',
  'If you delete one of these numbers, they see that there was one and from when, but not what it was. If you take the prediction back or delete it, they see that you have withdrawn one and when, but not which one.':
    'Si borras uno de estos números, ven que hubo uno y de cuándo, pero no cuál era. Si dejas de compartir la predicción o la borras, ven que has retirado una y cuándo, pero no cuál.',
  'The device of somebody who has opened it before keeps a copy, until they use this app there again with a connection. The same is true after you leave the group.':
    'El dispositivo de quien la haya abierto antes conserva una copia hasta que vuelva a usar allí esta aplicación con conexión. Lo mismo ocurre después de que abandones el grupo.',
  'A wager, if everybody in it agrees: all who take part and guests with their numbers, amounts and notes, the result, who does not agree to it, and who has paid. If its text changes after that, they go on seeing the earlier one. You see its groups, their names and how many people are in them, before you join. Before the start, they see what it is about and who has made it, but no numbers. The groups of a wager change only if everybody in it agrees.':
    'Una apuesta, si todas las personas que participan están de acuerdo: quiénes participan, con y sin cuenta, con sus números, cantidades y notas, el resultado, quién no está de acuerdo con él y quién ha pagado. Si después cambia el texto, siguen viendo el anterior. Antes de unirte ves sus grupos, cómo se llaman y cuántas personas hay en ellos. Antes del inicio, los grupos ven de qué trata y quién la ha creado, pero ningún número. Los grupos de una apuesta solo cambian si todas las personas que participan están de acuerdo.',
  'Your average scores in the rankings, and how many results they are made of. They use only what is shared with the group, so you are in them without a score if you share nothing.':
    'Tus puntuaciones medias en las clasificaciones, y de cuántos resultados salen. Solo usan lo que se comparte con el grupo, así que si no compartes nada, apareces en ellas sin puntuación.',
  'If you leave the group, your predictions are gone from it. A wager stays there if somebody else in it is in the group.':
    'Si abandonas el grupo, tus predicciones desaparecen de él. Una apuesta se queda si otra persona que participa en ella está en el grupo.',
  'Somebody whom you have blocked can be in the same group. You see each other there.':
    'Alguien a quien has bloqueado puede estar en el mismo grupo. Allí se ven mutuamente.',
  'What does the server store?': '¿Qué guarda el servidor?',
  'Your email address, your username, your name and your picture if you give them, your language, your last stakes and how you like to use the app, and what you save: predictions with all their numbers and notes, wagers with names and stakes, and the results, with the time of each. If it had to wait for a connection, that is also when you made it, as your device says. That time counts, and both are shown. It stays until you delete it. A wager that others with an account have joined can only go with all of the accounts.':
    'Tu correo electrónico, tu nombre de usuario, tu nombre y tu imagen si los pones, tu idioma, lo último que has puesto en juego y cómo prefieres usar la aplicación, y lo que guardas: predicciones con todos sus números y notas, apuestas con nombres y cantidades, y los resultados, con la hora de cada cosa. Si algo tuvo que esperar a que hubiera conexión, también cuándo lo hiciste, según tu dispositivo. Cuenta esa hora, y se muestran las dos. Se conserva hasta que lo borres. Una apuesta a la que se han unido otras personas con cuenta solo desaparece con todas las cuentas.',
  'If you change your username, a code that is made from the old one, so that nobody can take it. It does not say whose it was, and stays for good.':
    'Si cambias tu nombre de usuario, un código creado a partir del anterior, para que nadie pueda usarlo. No dice de quién era, y se conserva para siempre.',
  'Whom you invite: the username or the name that you type, with the link, and which account it was if there is one. An email address that you type there is not stored: only a code that is made from it, for 90 days, as there are limits for such mails. This goes with the wager. If somebody does not take part, or has not answered in time, that name stays with the claim until you close the message about it.':
    'A quién invitas: el nombre de usuario o el nombre que escribes, con el enlace, y de qué cuenta se trataba, si la hay. Un correo electrónico que escribes ahí no se guarda: solo un código creado a partir de él, durante 90 días, porque hay límites para estos correos. Esto desaparece con la apuesta. Si alguien no participa, o no ha respondido a tiempo, ese nombre se queda con la afirmación hasta que cierres el aviso.',
  'Whether you agree to a proposed result, to cancel the wager, to another text or to a group that sees the wager, until that is decided or withdrawn. After that, only the result stays, when the wager was cancelled, the earlier texts, the groups that see the wager, and that you once did not agree to a result.':
    'Si estás de acuerdo con un resultado propuesto, con cancelar la apuesta, con otro texto o con un grupo que ve la apuesta, hasta que se decida o se retire. Después solo quedan el resultado, cuándo se canceló la apuesta, los textos anteriores, los grupos que ven la apuesta y que una vez no aceptaste un resultado.',
  'Who has to pay whom after a wager, and when somebody has marked it as received. The others in the wager see that. The site moves no money, and knows nothing about how you pay.':
    'Quién tiene que pagar a quién después de una apuesta, y cuándo alguien lo ha marcado como recibido. Los demás de la apuesta lo ven. El sitio no mueve dinero, y no sabe nada de cómo se pagan.',
  'Whom you have blocked, until you undo it or one of the two accounts is deleted.':
    'A quién has bloqueado, hasta que lo deshagas o se borre una de las dos cuentas.',
  'Your groups: their names, who is in them and since when, who is an admin, the link to join, who is invited, by the username or the name that an admin has typed, what is shared with them since when, and when you have deleted or taken back something that was shared. When you leave, or an admin removes you, only wagers stay in which others of the group take part. With the last person the group is deleted.':
    'Tus grupos: cómo se llaman, quién está en ellos y desde cuándo, quién es admin, el enlace para unirse, quién tiene invitación, con el nombre de usuario o el nombre que ha escrito un admin, qué se comparte con ellos y desde cuándo, y cuándo has borrado o dejado de compartir algo. Cuando te vas, o un admin te quita, solo se quedan las apuestas en las que participan otras personas del grupo. Con la última persona se borra el grupo.',
  'When each device that is logged in was last here. After 90 days without a visit it is logged out, and this is deleted.':
    'Cuándo estuvo aquí por última vez cada dispositivo con la sesión iniciada. Tras 90 días sin visita se cierra la sesión, y esto se borra.',
  'That it sent you a mail, and when: for a day if the mail had a code, for 90 days if it was a reminder, about an invitation, a proposed result or another question. If that is not decided by then, until it is. Whose invitation or proposal it was, and how many people you have invited, for a day.':
    'Que te ha enviado un correo, y cuándo: durante un día si el correo tenía un código, durante 90 días si era un recordatorio, o sobre una invitación, un resultado propuesto u otra pregunta. Si para entonces no se ha decidido, hasta que se decida. De quién era la invitación o la propuesta, y a cuántas personas has invitado, durante un día.',
  'If you ask for a mail but never log in, your address is deleted after a day.':
    'Si pides un correo pero nunca inicias sesión, tu dirección se borra al cabo de un día.',
  'To limit the number of mails, the server also counts by IP address, but never stores that. What else is logged about visits is up to whoever runs this site.':
    'Para limitar el número de correos, el servidor también cuenta por dirección IP, pero nunca la guarda. Qué más se registra de las visitas depende de quien gestiona este sitio.',
  'Which mails do I get?': '¿Qué correos recibo?',
  'A code when you log in, change your address or delete your account, and a notice to the old address after a change, also if an admin has made it.':
    'Un código cuando inicias sesión, cambias tu dirección o borras tu cuenta, y un aviso a la dirección anterior después de un cambio, también si lo ha hecho un admin.',
  'A reminder on the day on which you expect a result. It says the day, but not what you predicted.':
    'Un recordatorio el día en que esperas un resultado. Dice el día, pero no qué habías predicho.',
  'When somebody invites you to a wager or a group. It has their username, but not what it is about.':
    'Cuando alguien te invita a una apuesta o a un grupo. Contiene su nombre de usuario, pero no de qué trata.',
  'When somebody proposes the result of a wager in which you take part, another text for it or who sees it, and a reminder after 5 days if you have not answered. They say who it was and whether 7 days without an answer count as a yes, but not what the wager is about.':
    'Cuando alguien propone el resultado de una apuesta en la que participas, otro texto o quién la ve, y un recordatorio después de 5 días si no has respondido. Dicen quién fue y si 7 días sin respuesta cuentan como un sí, pero no de qué trata la apuesta.',
  'If somebody else types your address, perhaps by mistake: their code, or a notice that your address has an account already. Nothing happens without the code from your mailbox.':
    'Si otra persona escribe tu dirección, quizás por error: su código, o un aviso de que tu dirección ya tiene una cuenta. No pasa nada sin el código de tu buzón.',
  'Nothing else. You can turn reminders, mails about invitations, and mails about results and other questions off, each on their own, under “Account” or with the link in each of them, which works for 90 days. Mail providers can read these mails.':
    'Nada más. Puedes desactivar los recordatorios, los correos sobre invitaciones y los correos sobre resultados y otras preguntas, cada tipo por separado, en «Cuenta» o con el enlace que contiene cada uno, que funciona durante 90 días. Los proveedores de correo pueden leer estos correos.',
  'What stays on my device?': '¿Qué se queda en mi dispositivo?',
  'While you are logged in, the browser keeps your names, a copy of what is open and of everything that you have opened, to use it without a connection, and what you have typed but not saved, or saved without a connection. That includes what others share with your groups, until your browser hears that they do not any more. Whoever can use this browser can read it, also long after your last visit.':
    'Mientras tengas la sesión iniciada, el navegador conserva tus nombres, una copia de lo que está sin resolver y de todo lo que has abierto, para usarlo sin conexión, y lo que has escrito pero no guardado, o guardado sin conexión. Eso incluye lo que otras personas comparten con tus grupos, hasta que tu navegador se entera de que ya no lo hacen. Quien pueda usar este navegador puede leerlo, también mucho después de tu última visita.',
  '{logOut} deletes all of that. Only settings stay, such as the language and the last stakes.':
    '{logOut} borra todo eso. Solo se quedan ajustes, como el idioma y lo último que has puesto en juego.',
  '{logOut} does the same here. The other devices delete their copies as soon as somebody opens the site there with a connection. Your names and what was typed there but has not reached the server stay, the text hidden, until you log out there.':
    '{logOut} hace aquí lo mismo. Los otros dispositivos borran sus copias en cuanto alguien abra allí el sitio con conexión. Se quedan tus nombres y lo que se escribió allí y no ha llegado al servidor, con el texto oculto, hasta que cierres sesión en ellos.',
  'The only cookie keeps you logged in.': 'La única cookie mantiene tu sesión iniciada.',
  'What if I lose my mailbox?': '¿Y si pierdo mi buzón de correo?',
  'Change your address under “Account” before you lose it: that needs a code from the present mailbox and one from the new one, so that nobody can take over your account with a device of yours. Your other devices are logged out then. Without the mailbox, only an admin of this site can help.':
    'Cambia tu dirección en «Cuenta» antes de perderlo: para eso hacen falta un código del buzón actual y otro del nuevo, para que nadie pueda quedarse con tu cuenta usando un dispositivo tuyo. Después se cierra la sesión en tus otros dispositivos. Sin el buzón, solo puede ayudar un admin de este sitio.',
  'Can I take my data with me, or delete it?': '¿Puedo llevarme mis datos o borrarlos?',
  'Both, under “Account”. You can download one file with everything. If you delete the account, the server deletes everything in it at once, and nobody can bring it back. Only this stays for longer:':
    'Las dos cosas, en «Cuenta». Puedes descargar un archivo con todo. Si borras la cuenta, el servidor borra al instante todo lo que contiene, y nadie puede recuperarlo. Solo esto se conserva más tiempo:',
  'A group goes on without you. If you were its only admin, whoever has been in it for the longest time becomes admin.':
    'Un grupo sigue sin ti. Si solo tú eras admin, pasa a serlo quien lleve más tiempo en él.',
  'A wager that others with an account take part in belongs to them too. They keep it with your numbers and amount, but without your name and notes. If it has not started, your numbers go.':
    'Una apuesta en la que participan otras personas con cuenta también les pertenece. La conservan con tus números y tu cantidad, pero sin tu nombre ni tus notas. Si no ha empezado, tus números desaparecen.',
  'If somebody has typed your username to invite you, and you have not joined, they see what they have typed until the wager starts or ends.':
    'Si alguien ha escrito tu nombre de usuario para invitarte y no te has unido, ve lo que ha escrito hasta que la apuesta empiece o termine.',
  'Nobody can take your username again, nor an earlier one of yours, so that nobody is mistaken for you. For that, the server keeps a code that is made from each name, for good, but not whose it was. The name cannot be read from it. Somebody who has the data can only try out names, and see whether somebody has had one.':
    'Nadie puede volver a usar tu nombre de usuario, ni uno anterior tuyo, para que no confundan a nadie contigo. Para eso, el servidor conserva para siempre un código creado a partir de cada nombre, pero no de quién era. El nombre no se puede leer en él. Quien tenga los datos solo puede probar nombres y ver si alguien ha tenido uno.',
  'For a day, a code that is made from your address. With it the server counts the mails that you have got or caused, and the people you have invited, as there are limits. Your address cannot be read from it. If you have refused invitations by mail for an address, such a code of it stays, or nobody would know. Whoever runs this site could find out with that code whether an address is one of these, but not read the address.':
    'Durante un día, un código creado a partir de tu dirección. Con él, el servidor cuenta los correos que has recibido o causado y las personas a las que has invitado, porque hay límites. Tu dirección no se puede leer en él. Si has rechazado las invitaciones por correo para una dirección, se conserva un código así de ella, o nadie lo sabría. Quien gestiona este sitio podría averiguar con ese código si una dirección es una de estas, pero no leer la dirección.',
  'The backups of this site, until whoever runs it deletes them.':
    'Las copias de seguridad de este sitio, hasta que las borre quien lo gestiona.',
  'The devices of others can hold copies with your name, numbers and notes. These are brought up to date, or deleted, when they use this app there again with a connection. A logout deletes all of them.':
    'Los dispositivos de otras personas pueden tener copias con tu nombre, tus números y tus notas. Se actualizan o se borran cuando vuelvan a usar allí esta aplicación con conexión. Al cerrar sesión se borran todas.',
  'What is on your other devices, as after “Log out on all devices”. To delete it there too, log out on each of them.':
    'Lo que hay en tus otros dispositivos, como después de «Cerrar sesión en todos los dispositivos». Para borrarlo también allí, cierra sesión en cada uno.',
  'Who else hears of my visit?': '¿Quién más se entera de mi visita?',
  'This site counts its visits with {counter}. It learns which kind of page you open, but never which prediction. It also learns which site you come from, how wide your screen is, your browser and your country.':
    'Este sitio cuenta sus visitas con {counter}. Ese servicio sabe qué tipo de página abres, pero nunca qué predicción. También sabe desde qué sitio vienes, el ancho de tu pantalla, tu navegador y tu país.',
  'This site does not count its visits.': 'Este sitio no cuenta sus visitas.',
} as const

export default privacy
