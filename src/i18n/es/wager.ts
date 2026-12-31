/** The page of a wager or prediction, its forms, and the questions to the others */
const wager = {
  // Questions to the others
  'Disputed.': 'En disputa.',
  'It does not count until all agree.': 'No cuenta hasta que todos estén de acuerdo.',
  'Who agrees': 'Quién está de acuerdo',
  'no answer yet': 'aún sin respuesta',
  agree: 'de acuerdo',
  'do not agree': 'en desacuerdo',
  agrees: 'de acuerdo',
  'does not agree': 'en desacuerdo',
  'All have to agree until {time}. Silence does not count.':
    'Todos tienen que estar de acuerdo antes del {time}. El silencio no cuenta.',
  'Until all agree, the present result goes on counting.':
    'Hasta que todos estén de acuerdo, sigue contando el resultado actual.',
  'Proposed: {time}': 'Propuesto: {time}',
  'Withdraw the proposal': 'Retirar la propuesta',
  'Withdraw the proposal?': '¿Retirar la propuesta?',
  'All answers to it are gone, and everything stays as it is. It can be proposed again.':
    'Desaparecen todas las respuestas, y todo queda como está. Se puede volver a proponer.',
  Withdraw: 'Retirar',
  'Change my answer': 'Cambiar mi respuesta',
  'Answer the question': 'Responder a la pregunta',
  'Until now, you agree.': 'Hasta ahora estás de acuerdo.',
  'Until now, you do not agree.': 'Hasta ahora no estás de acuerdo.',
  'With your yes, the wager is cancelled at once, and you cannot undo this.':
    'Con tu sí, la apuesta se cancela al instante, y no puedes deshacerlo.',
  'With your yes, it counts at once.': 'Con tu sí, cuenta al instante.',
  'If you do not agree, it does not count, and all see that.':
    'Si no estás de acuerdo, no cuenta, y todos lo ven.',
  'If you do not agree, everything stays as it is.':
    'Si no estás de acuerdo, todo queda como está.',
  'It needs your answer: silence does not count.': 'Necesita tu respuesta: el silencio no cuenta.',
  'Silence does not count.': 'El silencio no cuenta.',
  'If you do not answer, that counts as a yes soon.': 'Si no respondes, pronto contará como un sí.',
  'If they do not answer, that counts as a yes soon.':
    'Si no responden, pronto contará como un sí.',
  'If you do not answer, that counts as a yes after {time}.':
    'Si no respondes, contará como un sí después del {time}.',
  'If they do not answer, that counts as a yes after {time}.':
    'Si no responden, contará como un sí después del {time}.',
  'Somebody who has left': 'Alguien que se ha ido',
  'Somebody with a deleted account': 'Alguien con una cuenta borrada',
  'You propose “{result}”.': 'Propones «{result}».',
  '{name} proposes “{result}”.': '{name} propone «{result}».',
  'You propose another result': 'Propones otro resultado',
  '{name} proposes another result': '{name} propone otro resultado',
  'You propose a result': 'Propones un resultado',
  '{name} proposes a result': '{name} propone un resultado',
  'You propose to cancel the wager': 'Propones cancelar la apuesta',
  '{name} proposes to cancel the wager': '{name} propone cancelar la apuesta',
  'You propose to change the text': 'Propones cambiar el texto',
  '{name} proposes to change the text': '{name} propone cambiar el texto',
  'You propose that this wager is not shown any more to {group}':
    'Propones dejar de mostrar esta apuesta a {group}',
  '{name} proposes that this wager is not shown any more to {group}':
    '{name} propone dejar de mostrar esta apuesta a {group}',
  'You propose to show this wager to {group}': 'Propones mostrar esta apuesta a {group}',
  '{name} proposes to show this wager to {group}': '{name} propone mostrar esta apuesta a {group}',
  'whether to cancel the wager': 'si se cancela la apuesta',
  'whether to change the text': 'si se cambia el texto',
  'who sees the wager': 'quién ve la apuesta',
  'The wager is cancelled.': 'La apuesta está cancelada.',
  'It is cancelled when all in it have agreed.':
    'Se cancela cuando todas las personas que participan estén de acuerdo.',
  'The wager is not cancelled: the proposal is over.':
    'La apuesta no se cancela: la propuesta ha terminado.',
  'The text is changed.': 'El texto ha cambiado.',
  'It changes when all have agreed.': 'Cambia cuando todos estén de acuerdo.',
  'The text stays as it is: the proposal is over.':
    'El texto queda como está: la propuesta ha terminado.',
  '{name} sees this wager now.': '{name} ve ahora esta apuesta.',
  '{name} does not see this wager any more.': '{name} ya no ve esta apuesta.',
  'It counts when all have agreed.': 'Cuenta cuando todos estén de acuerdo.',
  'Nothing changes about who sees the wager: the proposal is over.':
    'No cambia quién ve la apuesta: la propuesta ha terminado.',
  'You agree.': 'Estás de acuerdo.',
  'You do not agree.': 'No estás de acuerdo.',
  '{name} agrees.': '{name} está de acuerdo.',
  '{name} does not agree.': '{name} no está de acuerdo.',
  'The result counts now: {resultInWords}.': 'El resultado ya cuenta: {resultInWords}.',
  'The proposal is withdrawn.': 'La propuesta se ha retirado.',
  'Outcome {value}': 'Opción {value}',
  'Propose something else': 'Proponer otra cosa',
  'Correct the result': 'Corregir el resultado',

  // What a proposal means
  'Known since {day}': 'Conocido desde el {day}',
  '{group} has {members}. You are in it.': '{group} tiene {members}. Estás en él.',
  '{group} has {members}. You are not in it.': '{group} tiene {members}. No estás en él.',
  'The whole wager, once it has started: the numbers, notes and amounts of everybody, the result, who does not agree to it, and who has paid. Before the start, they see what it is about and who has made it, but no numbers.':
    'Toda la apuesta, una vez que haya empezado: los números, notas y cantidades de todos, el resultado, quién no está de acuerdo con él y quién ha pagado. Antes del inicio ven de qué trata y quién la ha creado, pero ningún número.',
  'Everybody in the group can read it, also people who join later.':
    'Todas las personas del grupo pueden leerla, también quienes se unan más tarde.',
  'What somebody has opened can stay on their device, even if the group does not see it any more.':
    'Lo que alguien ha abierto puede quedarse en su dispositivo, aunque el grupo ya no lo vea.',
  'Numbers outside of the wagers stay hidden, unless people share these themselves.':
    'Los números fuera de las apuestas siguen ocultos, a menos que cada cual comparta los suyos.',
  'Now:': 'Ahora:',
  'Proposed:': 'Propuesto:',
  'Careful: {names} are the names of other outcomes now.': {
    one: 'Cuidado: {names} es ahora el nombre de otra opción.',
    other: 'Cuidado: {names} son ahora los nombres de otras opciones.',
  },
  'The numbers of all stay where they are, so they mean something else then.':
    'Los números de todos se quedan donde están, así que entonces significan otra cosa.',
  'But who pays whom stays the same.': 'Pero quién paga a quién sigue igual.',
  'Your {percent} for “{from}” then counts for “{to}”.':
    'Tu {percent} para «{from}» cuenta entonces para «{to}».',
  'Your numbers for “{from}” then count for “{to}”.':
    'Tus números para «{from}» cuentan entonces para «{to}».',
  'The result “{from}” then reads “{to}”.': 'El resultado «{from}» pasa a ser «{to}».',
  'The numbers and amounts of all stay as they are, and so does who pays whom with the present result.':
    'Los números y las cantidades de todos quedan como están, y también quién paga a quién con el resultado actual.',
  'The numbers and amounts of all stay as they are.':
    'Los números y las cantidades de todos quedan como están.',
  'This counts what is received already: {names}.': 'Esto ya cuenta lo recibido: {names}.',
  'Nothing is left to pay.': 'No queda nada por pagar.',
  'Nobody has to pay.': 'Nadie tiene que pagar.',
  'Without a valid result, nothing counts, and there are no scores. What was paid goes back:':
    'Sin un resultado válido no cuenta nada, y no hay puntuaciones. Lo que se pagó se devuelve:',
  'Who would have to pay': 'Quién tendría que pagar',
  'Nobody has to pay, and there are no scores: without a valid result, nothing counts.':
    'Nadie tiene que pagar, y no hay puntuaciones: sin un resultado válido no cuenta nada.',
  'The wager started on {time}, when the result was known already. {strong}':
    'La apuesta empezó el {time}, cuando el resultado ya se conocía. {strong}',
  'It would count all the same.': 'Contaría de todos modos.',
  'So it would not count.': 'Así que no contaría.',
  'You win and lose nothing': 'No ganas ni pierdes nada',
  'You win {amount}': 'Ganas {amount}',
  'You lose {amount}': 'Pierdes {amount}',
  '{name} wins and loses nothing': '{name} no gana ni pierde nada',
  '{name} wins {amount}': '{name} gana {amount}',
  '{name} loses {amount}': '{name} pierde {amount}',
  '{names} bet up to {amount} each.': '{names} apuestan hasta {amount} cada persona.',
  'If it is cancelled, this goes:': 'Si se cancela, desaparece esto:',
  'With the present result, nobody wins or loses anything there.':
    'Con el resultado actual, nadie gana ni pierde nada ahí.',
  'If it is cancelled, nobody can win or lose that.':
    'Si se cancela, nadie puede ganar ni perder eso.',
  'What goes': 'Qué desaparece',
  'After that:': 'Después:',
  'Everybody goes on seeing the numbers, and they still count for the own scores.':
    'Todos siguen viendo los números, y siguen contando para las puntuaciones propias.',

  // To cancel
  'Cancel the wager': 'Cancelar la apuesta',
  'Cancel the wager?': '¿Cancelar la apuesta?',
  'It is cancelled at once, as nobody else in it has an account. You cannot undo this.':
    'Se cancela al instante, porque nadie más en ella tiene cuenta. No se puede deshacer.',
  'This needs a yes of {names} within 7 days. One no, or a proposed result, ends the proposal. As long as it is open, nobody can propose to change the text.':
    'Esto necesita un sí de {names} en 7 días. Un no, o un resultado propuesto, termina la propuesta. Mientras siga abierta, nadie puede proponer cambiar el texto.',
  'Cancel it for good': 'Cancelarla para siempre',
  'Propose it': 'Proponerlo',

  // Another text
  'Write down the claim.': 'Escribe la afirmación.',
  'Each outcome needs a name.': 'Cada opción necesita un nombre.',
  'Nothing is different yet.': 'Aún no hay nada distinto.',
  'Propose a change': 'Proponer un cambio',
  Propose: 'Proponer',
  'You can only propose something with one.': 'Solo puedes proponer algo si tienes una.',
  'All have bet on the present text.': 'Todos han apostado sobre el texto actual.',
  'Until it is decided, the present text counts.': 'Hasta que se decida, cuenta el texto actual.',
  'People have bet on them, so you can rename them, but not add or remove any.':
    'Ya se ha apostado sobre ellas, así que puedes cambiarles el nombre, pero no añadir ni quitar ninguna.',
  'There is a result, so you can rename them, but not add or remove any.':
    'Hay un resultado, así que puedes cambiarles el nombre, pero no añadir ni quitar ninguna.',
  'There are older numbers for them, so you can rename them, but not add or remove any.':
    'Hay números anteriores para ellas, así que puedes cambiarles el nombre, pero no añadir ni quitar ninguna.',
  'What changes': 'Qué cambia',
  'If all agree': 'Si todos están de acuerdo',

  // Editing and new numbers
  'You have saved other numbers in the meantime, perhaps on another device: {numbers}. Those in this form are not saved. “Save” replaces the others with them, “Cancel” keeps the others.':
    'Mientras tanto has guardado otros números, quizás en otro dispositivo: {numbers}. Los de este formulario no están guardados. «Guardar» reemplaza los otros por estos, «Cancelar» conserva los otros.',
  'Your numbers are not saved. See above who takes part now, then save again.':
    'Tus números no están guardados. Mira arriba quién participa ahora y guarda otra vez.',
  'Who takes part: {statesInWords}. Nobody notices that you change something.':
    'Quién participa: {statesInWords}. Nadie se da cuenta de que cambias algo.',
  'You and your guests bet at most': 'Tú y las personas sin cuenta apuestan como máximo',
  'What do you think now?': '¿Qué piensas ahora?',
  'The wager stays as it is.': 'La apuesta queda como está.',
  'What has changed?': '¿Qué ha cambiado?',
  'Others have agreed to the text and the outcomes, so only the day can change here. For the rest, choose “Propose a change” in “More”: all have to agree.':
    'Otras personas han aceptado el texto y las opciones, así que aquí solo se puede cambiar la fecha. Para lo demás, elige «Proponer un cambio» en «Más»: todos tienen que estar de acuerdo.',
  'Your numbers for the new outcomes': 'Tus números para las opciones nuevas',
  'Other outcomes need other numbers. These replace your entry and count from now on.':
    'Otras opciones necesitan otros números. Estos reemplazan tu entrada y cuentan desde ahora.',

  // The log
  'The numbers of the wager are not here, as the result was known before it. The wager counts all the same.':
    'Los números de la apuesta no están aquí, porque el resultado se conocía antes. La apuesta cuenta de todos modos.',
  'The result was known before the first number.':
    'El resultado se conocía antes del primer número.',
  'Probability of “{label}”': 'Probabilidad de «{label}»',
  'Probability of “{label}” over time. The table below has the same numbers.':
    'Probabilidad de «{label}» a lo largo del tiempo. La tabla de abajo tiene los mismos números.',
  'Choose a name to see that line better.': 'Elige un nombre para ver mejor esa línea.',
  'The numbers as a table': 'Los números en una tabla',
  When: 'Cuándo',
  Who: 'Quién',
  Probability: 'Probabilidad',
  'Entry of {time} deleted': 'Entrada del {time} borrada',
  'Delete this entry?': '¿Borrar esta entrada?',
  '“{numbers}” of {time} will be gone. You cannot undo this.':
    '«{numbers}» del {time} desaparecerá. No se puede deshacer.',
  'Your score changes with it.': 'Tu puntuación cambia con ello.',
  'waiting to be sent': 'a la espera de enviarse',
  'Delete the entry of {time}': 'Borrar la entrada del {time}',
  '{time} · only you see these numbers': '{time} · solo tú ves estos números',
  'Wager · waiting for answers': 'Apuesta · espera respuestas',
  'nothing to pay': 'nada que pagar',
  '{won}, Brier score {value}': '{won}, puntuación de Brier {value}',
  'were ready to bet {amount}': 'dispuesto a apostar {amount}',
  'was ready to bet {amount}': 'dispuesto a apostar {amount}',
  'Started {time}': 'Empezó el {time}',
  'Wager · up to {amount} each': 'Apuesta · hasta {amount} por persona',
  cancelled: 'cancelada',
  'Since {time}. Nobody pays anything for it.': 'Desde el {time}. Nadie paga nada por ella.',
  'It does not count: when it started, the result was known already.':
    'No cuenta: cuando empezó, el resultado ya se conocía.',
  'win {amount}': 'ganas {amount}',
  'lose {amount}': 'pierdes {amount}',
  'wins {amount}': 'gana {amount}',
  'loses {amount}': 'pierde {amount}',

  // The page
  Payments: 'Pagos',
  'The result is cleared. What is received counts for the next result.':
    'El resultado se ha quitado. Lo recibido cuenta para el próximo resultado.',
  'The wager waits for answers. You see its numbers once it has started.':
    'La apuesta espera respuestas. Verás sus números cuando haya empezado.',
  'no score': 'sin puntuación',
  'score {number}. {comparison}': 'puntuación {number}. {comparison}',
  '0 is perfect, 2 is the worst. Each number counts for as long as it was the last one.':
    '0 es perfecto, 2 es lo peor. Cada número cuenta por el tiempo que fue el último.',
  'Your score: {number}. {comparison}': 'Tu puntuación: {number}. {comparison}',
  '0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it, also those outside of the wager.':
    '0 es perfecto, 2 es lo peor. Cada uno de tus números cuenta por el tiempo que lo mantuviste, también los de fuera de la apuesta.',
  '0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it.':
    '0 es perfecto, 2 es lo peor. Cada uno de tus números cuenta por el tiempo que lo mantuviste.',
  'Without a valid result there is no score.': 'Sin un resultado válido no hay puntuación.',
  'Your score is in your own copy, once that has a result.':
    'Tu puntuación está en tu propia copia, cuando esa tenga un resultado.',
  'You have no score of your own: the result was known before your first number.':
    'No tienes puntuación propia: el resultado se conocía antes de tu primer número.',
  'There is no score: the result was known before your first number.':
    'No hay puntuación: el resultado se conocía antes de tu primer número.',
  'If you do not trust it, you can cancel the wager under “Log”, if all in it agree.':
    'Si no te fías, puedes cancelar la apuesta en «Historial», si todas las personas que participan están de acuerdo.',
  '{cancelled} the wager for up to {amount} each. Nobody pays anything for it.':
    '{cancelled} la apuesta por hasta {amount} por persona. Nadie paga nada por ella.',
  'Cancelled:': 'Cancelada:',
  'You risk at most {amount}.': 'Arriesgas como máximo {amount}.',
  'Each of them risks at most {amount}.': 'Cada persona arriesga como máximo {amount}.',
  'Rounding can add up to {amount}.': 'El redondeo puede sumar hasta {amount}.',
  'The wager for up to {amount} each does not count: it started on {time}, when the result was known already.':
    'La apuesta por hasta {amount} por persona no cuenta: empezó el {time}, cuando el resultado ya se conocía.',
  'The wager for up to {amount} each': 'La apuesta por hasta {amount} por persona',
  'Wins or loses': 'Gana o pierde',
  'Since {time} you say {numbers}.': 'Desde el {time} dices {numbers}.',
  'Since {time} {name} says {numbers}.': 'Desde el {time}, {name} dice {numbers}.',
  'Finished wager': 'Apuesta terminada',
  'Open wager': 'Apuesta sin resolver',
  'Finished prediction': 'Predicción terminada',
  'Open prediction': 'Predicción sin resolver',
  'Made earlier': 'Hecho antes',
  'Some numbers of the wager are older than the moment at which the server got them. “Log” shows both.':
    'Algunos números de la apuesta son anteriores al momento en que el servidor los recibió. «Historial» muestra ambos.',
  'This wager is from {time}. The server got it on {time2}.':
    'Esta apuesta es del {time}. El servidor la recibió el {time2}.',
  'The first time counts. Nobody can check it.':
    'Cuenta la primera fecha. Nadie puede comprobarla.',
  'Made {time}, received {time2}': 'Hecho el {time}, recibido el {time2}',
  'The wager is from today. {button}': 'La apuesta es de hoy. {button}',
  'Your number is from today. {button}': 'Tu número es de hoy. {button}',
  'Day of the wager': 'Día de la apuesta',
  'Day of your number': 'Día de tu número',
  'It counts from this day on. Whoever sees it also sees when you have entered it, as nobody can check the day.':
    'Cuenta desde este día. Quien lo ve también ve cuándo lo has introducido, porque nadie puede comprobar el día.',
  'Only your number is from that day. The wager starts when {names} have answered. Was it made on that day too? Then add them as guests by name: with a link, they can take it over later.':
    'Solo tu número es de ese día. La apuesta empieza tras las respuestas de {names}. ¿También es de ese día? Entonces añade a los demás por su nombre como invitados: con un enlace pueden hacerse cargo de ella más tarde.',
  'Say since which day the result is known.': 'Di desde qué día se conoce el resultado.',
  'Say from which day it is.': 'Di de qué día es.',
  'The prediction is saved, but the wager has not started. {notStarted}':
    'La predicción está guardada, pero la apuesta no ha empezado. {notStarted}',
  'This is your own copy.': 'Esta es tu propia copia.',
  'You take part already, with the numbers of your first try. What you have typed since is in this form: “Save” replaces the first numbers.':
    'Ya participas, con los números de tu primer intento. Lo que has escrito desde entonces está en este formulario: «Guardar» reemplaza los primeros números.',
  'You take part.': 'Participas.',
  'You take part. Everybody has answered, so the wager has started.':
    'Participas. Todos han respondido, así que la apuesta ha empezado.',
  'The invitations are made. Below is a link for each person.':
    'Las invitaciones están creadas. Abajo hay un enlace para cada persona.',
  'The wager has started.': 'La apuesta ha empezado.',
  'The wager has not started. It is a prediction again.':
    'La apuesta no ha empezado. Vuelve a ser una predicción.',
  'Saved on this device. It is sent when there is a connection.':
    'Guardado en este dispositivo. Se envía cuando haya conexión.',
  'This page does not exist, or it is not shared with you. A wager that has not started can be withdrawn by whoever has made it. {link}.':
    'Esta página no existe, o no se comparte contigo. Quien ha creado una apuesta puede retirarla mientras no haya empezado. {link}.',
  'Go to your predictions': 'Ir a tus predicciones',
  'This page could not be loaded': 'No se pudo cargar esta página',
  '{label} has a new link.': '{label} tiene un enlace nuevo.',
  'The invitation is withdrawn.': 'La invitación se ha retirado.',
  'Marked: {what} {amount}.': 'Marcado: {what} {amount}.',
  'Not paid yet: {what}.': 'Aún sin pagar: {what}.',
  'Not received yet: {what}.': 'Aún sin recibir: {what}.',
  '{name} does not see this any more.': '{name} ya no ve esto.',
  'You have left the wager.': 'Has abandonado la apuesta.',
  'You are back in the wager.': 'Has vuelto a la apuesta.',
  'Saved.': 'Guardado.',
  'The entry is deleted.': 'La entrada se ha borrado.',
  'What you change is sent when there is a connection.':
    'Lo que cambies se envía cuando haya conexión.',
  'But you need one to invite somebody, or to start, withdraw or leave the wager.':
    'Pero la necesitas para invitar a alguien, o para empezar, retirar o abandonar la apuesta.',
  'But you need one to propose something or to answer to a proposal.':
    'Pero la necesitas para proponer algo o responder a una propuesta.',
  'What you have chosen in the form is not sent.':
    'Lo que has elegido en el formulario no se ha enviado.',
  '{group} sees all your numbers now.': '{group} ve ahora todos tus números.',
  '{group} sees this now.': '{group} ve esto ahora.',
  'It is not shared.': 'No se ha compartido.',
  'Your change is not sent.': 'Tu cambio no se ha enviado.',
  'You see all numbers of {name} in {names}.': 'Ves todos los números de {name} en {names}.',
  'Change result': 'Cambiar el resultado',
  Resolve: 'Resolver',
  'Predict again': 'Predecir otra vez',
  'Predict this too': 'Predecir esto también',
  'Wager again': 'Apostar otra vez',
  'Copy as a new wager': 'Copiar como apuesta nueva',
  'Make it a wager': 'Convertir en apuesta',
  'Start without {names}': 'Empezar sin {names}',
  'Start without them': 'Empezar sin quienes faltan',
  'At the moment, nobody can propose a change. Try again later.':
    'Ahora mismo nadie puede proponer un cambio. Inténtalo más tarde.',
  'Saved in your account': 'Guardado en tu cuenta',
  'Delete wager': 'Borrar la apuesta',
  'Delete prediction': 'Borrar la predicción',
  'Delete this wager?': '¿Borrar esta apuesta?',
  'Delete this prediction?': '¿Borrar esta predicción?',
  'The claim, the numbers of everybody and who pays whom will be gone, and all links stop working.':
    'Desaparecerán la afirmación, los números de todos y quién paga a quién, y todos los enlaces dejarán de funcionar.',
  'The claim, the numbers of everybody and who pays whom will be gone.':
    'Desaparecerán la afirmación, los números de todos y quién paga a quién.',
  'The claim and all your numbers and notes for it will be gone.':
    'Desaparecerán la afirmación y todos tus números y notas para ella.',
  'The claim and all your numbers and notes that you entered here will be gone.':
    'Desaparecerán la afirmación y todos los números y notas que has escrito aquí.',
  'Your own numbers and notes stay in the copy that you have made of it.':
    'Tus propios números y notas se quedan en la copia que has hecho.',
  'What you did not enter here goes back to the wager of which this is a copy, and counts for your score there.':
    'Lo que no has escrito aquí vuelve a la apuesta de la que esto es una copia, y cuenta allí para tu puntuación.',
  'You cannot undo this.': 'No se puede deshacer.',
  'Result expected on': 'Resultado esperado el',
  'Not set': 'Sin fecha',
  Created: 'Creada',
  'Last edited': 'Última edición',
  'Has left the wager': 'Ha abandonado la apuesta',
  'Earlier texts': 'Textos anteriores',
  'You see this wager in {groups}. You take no part in it, so you can only read it.':
    'Ves esta apuesta en {groups}. No participas en ella, así que solo puedes leerla.',
  '{name} shares all numbers for it with {groups}.':
    '{name} comparte todos sus números para ella con {groups}.',
  '{name} shares this with {groups}. You can only read it.':
    '{name} comparte esto con {groups}. Solo puedes leerlo.',
  and: 'y',

  // Who sees it
  '{groups} see that you have withdrawn a prediction.': {
    one: '{groups} ve que has retirado una predicción.',
    other: '{groups} ven que has retirado una predicción.',
  },
  '{groups} still see that there was an entry, and when.': {
    one: '{groups} sigue viendo que hubo una entrada, y cuándo.',
    other: '{groups} siguen viendo que hubo una entrada, y cuándo.',
  },
  'Only you and {groups} see it': 'Solo tú y {groups} lo ven',
  'Only you see it': 'Solo lo ves tú',
  Participants: 'Participantes',
  '{names} see it': '{names} lo ven',
  '{groups} see all your numbers': {
    one: '{groups} ve todos tus números',
    other: '{groups} ven todos tus números',
  },
  '{groups} see your numbers': {
    one: '{groups} ve tus números',
    other: '{groups} ven tus números',
  },
  '{groups} see this wager, and so your numbers, your amount and your note once the wager starts.':
    {
      one: '{groups} ve esta apuesta, y con ella tus números, tu cantidad y tu nota cuando empiece.',
      other:
        '{groups} ven esta apuesta, y con ella tus números, tu cantidad y tu nota cuando empiece.',
    },
  '{groups} see your numbers and your note too.': {
    one: '{groups} ve también tus números y tu nota.',
    other: '{groups} ven también tus números y tu nota.',
  },
  '{groups} see nothing of the wager any more.': {
    one: '{groups} ya no ve nada de la apuesta.',
    other: '{groups} ya no ven nada de la apuesta.',
  },
  'not part of the wager': 'no forma parte de la apuesta',
  'Update my numbers': 'Actualizar mis números',
  'Add an entry': 'Añadir una entrada',
  'Add a private entry': 'Añadir una entrada privada',
  '{names} are asked.': {
    one: 'Se pregunta a {names}.',
    other: 'Se pregunta a {names}.',
  },
  '{names} are asked, and also whoever joins until it is decided.': {
    one: 'Se pregunta a {names}, y también a quien se una hasta que se decida.',
    other: 'Se pregunta a {names}, y también a quien se una hasta que se decida.',
  },
  'Whoever does not answer for 7 days agrees too, and one no ends the proposal.':
    'Quien no responda en 7 días también está de acuerdo, y un solo no termina la propuesta.',
  'You are not in {names} any more.': 'Ya no estás en {names}.',

  // Leaving, copying and starting
  'You have left this wager. What you bet counts.':
    'Has abandonado esta apuesta. Lo que apostaste cuenta.',
  'Come back': 'Volver',
  'Leave the wager': 'Abandonar la apuesta',
  'Leave the wager?': '¿Abandonar la apuesta?',
  Leave: 'Abandonar',
  'It goes from your lists to “Left”, and the others see that. What you bet stays valid, so you are still asked whether you agree to a result. You can come back at any time.':
    'Pasa de tus listas a «Abandonadas», y los demás lo ven. Lo que apostaste sigue valiendo, así que te seguimos preguntando si estás de acuerdo con un resultado. Puedes volver en cualquier momento.',
  'You have made a copy of this. Your private numbers are there, and only the copy counts for your score. The wager stays here. {link}':
    'Has hecho una copia de esto. Tus números privados están allí, y solo la copia cuenta para tu puntuación. La apuesta se queda aquí. {link}',
  'Open my copy': 'Abrir mi copia',
  'This is your own copy of a wager. {link}': 'Esta es tu propia copia de una apuesta. {link}',
  'Open the wager': 'Abrir la apuesta',
  'Make my own copy': 'Hacer mi propia copia',
  'Make your own copy?': '¿Hacer tu propia copia?',
  'You get a new prediction with the same text. {who}.':
    'Recibes una predicción nueva con el mismo texto. {who}.',
  'You can set its result alone, or bet on it with other people. Your numbers and notes go along, and count for your score only there.':
    'Puedes fijar su resultado por tu cuenta, o apostar sobre ella con otras personas. Tus números y notas van con ella, y solo cuentan allí para tu puntuación.',
  'The wager stays here as it is, and the others do not notice anything.':
    'La apuesta se queda aquí como está, y los demás no se dan cuenta de nada.',
  'The wager stays here as it is.': 'La apuesta se queda aquí como está.',
  'Make a copy': 'Hacer una copia',
  'Start without {names}?': '¿Empezar sin {names}?',
  'The wager starts with {names}. Everybody sees all numbers then, and nobody can change theirs. Whoever has not answered cannot join any more.':
    'La apuesta empieza con {names}. Entonces todos ven todos los números, y nadie puede cambiar los suyos. Quien no haya respondido ya no puede unirse.',
  Start: 'Empezar',
  'Withdraw the wager?': '¿Retirar la apuesta?',
  'It becomes a prediction again, with your numbers in the log. {who}.':
    'Vuelve a ser una predicción, con tus números en el historial. {who}.',
  'What the others have entered is deleted, and all links stop working.':
    'Lo que han escrito los demás se borra, y todos los enlaces dejan de funcionar.',
  'Do not take part any more?': '¿Dejar de participar?',
  'Do not take part any more': 'Dejar de participar',
  'Your numbers are deleted, with your amount and your note, and you do not take part in this wager any more. Whoever has invited you sees that you do not take part.':
    'Se borran tus números, tu cantidad y tu nota, y ya no participas en esta apuesta. Quien te ha invitado ve que no participas.',
  'New link for {label}?': '¿Nuevo enlace para {label}?',
  'It works for 7 days. The old link stops working, so send the new one if you have sent the old one already.':
    'Funciona durante 7 días. El enlace anterior deja de funcionar, así que envía el nuevo si ya habías enviado el otro.',
  'New link': 'Nuevo enlace',
  'Withdraw the invitation of {label}?': '¿Retirar la invitación de {label}?',
  'The link stops working. {withoutOneInWords}': 'El enlace deja de funcionar. {withoutOneInWords}',
  'The wager has changed in the meantime.': 'La apuesta ha cambiado mientras tanto.',
  'This is how it is now: decide again.': 'Así está ahora: decide otra vez.',
  '{name} (ready)': '{name} (todo listo)',
  '{name} (no numbers yet)': '{name} (aún sin números)',
  'The wager goes on waiting for the others.': 'La apuesta sigue esperando a los demás.',
  'Nobody else is missing then, so the wager starts at once, and everybody who takes part sees all numbers.':
    'Entonces no falta nadie más, así que la apuesta empieza al instante, y todas las personas que participan ven todos los números.',
  'Nobody else is left then, so it becomes a prediction again.':
    'Entonces no queda nadie más, así que vuelve a ser una predicción.',
  'Change my numbers': 'Cambiar mis números',

  // The result
  'Choose what happened.': 'Elige qué pasó.',
  'The day must not be in the future.': 'El día no puede estar en el futuro.',
  'Not all agree. Your proposal takes the place of that one, and all answer again.':
    'No todos están de acuerdo. Tu propuesta reemplaza a esa, y todos responden otra vez.',
  'The present result is “{result}”. It goes on counting until all agree to another one.':
    'El resultado actual es «{result}». Sigue contando hasta que todos acepten otro.',
  'It is proposed to cancel the wager. That ends with your proposal: the wager counts then.':
    'Se propone cancelar la apuesta. Eso termina con tu propuesta: entonces la apuesta cuenta.',
  'It is proposed to change the text. That ends with your proposal: the present text counts.':
    'Se propone cambiar el texto. Eso termina con tu propuesta: cuenta el texto actual.',
  'It is proposed to change which group sees the wager. That ends with your proposal: nothing changes about it.':
    'Se propone cambiar qué grupo ve la apuesta. Eso termina con tu propuesta: en eso no cambia nada.',
  'What happened?': '¿Qué pasó?',
  'No valid result': 'Sin resultado válido',
  'Known since today. {button}': 'Conocido desde hoy. {button}',
  'Another day': 'Otro día',
  'Known since': 'Conocido desde',
  'For the own scores, the numbers count until the end of this day. A wager that started later does not count, unless all agree to it.':
    'Para las puntuaciones propias, los números cuentan hasta el final de ese día. Una apuesta que empezó más tarde no cuenta, a menos que todos lo acepten.',
  'What follows': 'Qué implica',
  'Should the wager count that started later?': '¿Debe contar la apuesta que empezó más tarde?',
  'Do not count it': 'No contarla',
  'Count it all the same': 'Contarla de todos modos',
  'All others with an account have to agree.':
    'Todas las demás personas con cuenta tienen que estar de acuerdo.',
  'Everybody has to answer: silence does not count, as this changes a result that all have agreed to.':
    'Todos tienen que responder: el silencio no cuenta, porque esto cambia un resultado que todos habían aceptado.',
  'Everybody has to answer: silence does not count, as the wager would count that started when the result was known already.':
    'Todos tienen que responder: el silencio no cuenta, porque contaría una apuesta que empezó cuando el resultado ya se conocía.',
  'Whoever does not answer for 7 days agrees too, except for those who have disagreed with a result of this wager before.':
    'Quien no responda en 7 días también está de acuerdo, excepto quienes ya rechazaron un resultado de esta apuesta.',
  'The result is saved.': 'El resultado está guardado.',
  'The result is gone.': 'El resultado se ha quitado.',
  'For your own score, your numbers count until the end of this day. The wager counts in any case.':
    'Para tu propia puntuación, tus números cuentan hasta el final de ese día. La apuesta cuenta en cualquier caso.',
  'Your numbers count until the end of this day.': 'Tus números cuentan hasta el final de ese día.',
  'Remove the result': 'Quitar el resultado',

  // Sharing with groups
  'Show the wager to a group': 'Mostrar la apuesta a un grupo',
  'Share my numbers with a group': 'Compartir mis números con un grupo',
  'Share with a group': 'Compartir con un grupo',
  'All your groups see it already.': 'Todos tus grupos ya lo ven.',
  'You are in no group yet. Make one, also if you want to share with one person only: {link}':
    'Aún no estás en ningún grupo. Crea uno, también si quieres compartir con una sola persona: {link}',
  'Choose a group.': 'Elige un grupo.',
  'It is not shared: the group or the wager is gone.':
    'No se ha compartido: el grupo o la apuesta ya no existe.',
  'It is not shared: the group or the prediction is gone.':
    'No se ha compartido: el grupo o la predicción ya no existe.',
  'You can only share it with one.': 'Solo puedes compartirlo si tienes una.',
  'Which group?': '¿Qué grupo?',
  'All in the group see the numbers, notes and amounts of everybody, but only after the start.':
    'Todas las personas del grupo ven los números, notas y cantidades de todos, pero solo después del inicio.',
  'All in the group see your numbers and notes for this, also those that you add later.':
    'Todas las personas del grupo ven tus números y notas para esto, también los que añadas más tarde.',
  'What exactly does the group see?': '¿Qué ve exactamente el grupo?',
  'All your numbers and notes for this, with their times: the earlier ones, and those that you add later. Also the text, the details, the result and your score.':
    'Todos tus números y notas para esto, con sus fechas y horas: los anteriores y los que añadas más tarde. También el texto, los detalles, el resultado y tu puntuación.',
  'Your numbers and notes of your wagers too, once the wager has started, or has ended without a start.':
    'También tus números y notas de tus apuestas, cuando la apuesta haya empezado o haya terminado sin empezar.',
  'But nothing else of the wager, and not that there is one.':
    'Pero nada más de la apuesta, ni que existe.',
  'If you delete a number later, they see that there was one, and when. If you stop sharing, they see that you have withdrawn a prediction, but not which one. What somebody has opened can stay on their device until they use this app there again with a connection.':
    'Si más tarde borras un número, ven que hubo uno, y cuándo. Si dejas de compartir, ven que has retirado una predicción, pero no cuál. Lo que alguien ha abierto puede quedarse en su dispositivo hasta que vuelva a usar allí esta aplicación con conexión.',
  'What somebody has opened can stay on their device until they use this app there again with a connection.':
    'Lo que alguien ha abierto puede quedarse en su dispositivo hasta que vuelva a usar allí esta aplicación con conexión.',
  'Groups that see this wager': 'Grupos que ven esta apuesta',
  'None. Only those who take part see it.': 'Ninguno. Solo la ven quienes participan.',
  'Do not show it any more': 'Dejar de mostrarla',
  'Do not show it to {g} any more': 'Dejar de mostrarla a {g}',
  'Do not show this wager to {name} any more?': '¿Dejar de mostrar esta apuesta a {name}?',
  'This is a proposal: {whoHasToAgree} If all agree, {name} does not see the wager any more, nor the numbers that people in it share with {name} themselves. For each of these people, it sees that they have withdrawn a prediction. {stays}':
    'Esto es una propuesta: {whoHasToAgree} Si todos están de acuerdo, {name} ya no ve la apuesta, ni los números que sus participantes comparten por su cuenta con {name}. De cada una de estas personas, ve que ha retirado una predicción. {stays}',
  '{name} does not see it any more. {stays}': '{name} ya no la ve. {stays}',
  'Do not show it': 'No mostrarla',
  'Groups that see all my numbers': 'Grupos que ven todos mis números',
  'Shared with': 'Compartido con',
  'None. Your numbers outside of the wagers are only for you.':
    'Ninguno. Tus números fuera de las apuestas son solo para ti.',
  'No group sees this.': 'Ningún grupo ve esto.',
  'Stop sharing': 'Dejar de compartir',
  'Stop sharing with {g}': 'Dejar de compartir con {g}',
  'Stop sharing with {name}?': '¿Dejar de compartir con {name}?',
  'The group does not see your numbers and notes any more, except for those of the wagers.':
    'El grupo ya no ve tus números y notas, excepto los de las apuestas.',
  'The group does not see your numbers and notes any more.':
    'El grupo ya no ve tus números y notas.',
  'The group sees that you have withdrawn a prediction, and when, but not which one.':
    'El grupo ve que has retirado una predicción, y cuándo, pero no cuál.',
  'Others take part in this wager, so you cannot share it with {name} again, unless all show the wager to it.':
    'Otras personas participan en esta apuesta, así que no puedes volver a compartirla con {name}, a menos que todos se la muestren.',
  'Others take part in this wager, so you can only share all your numbers with a group that sees the wager.':
    'Otras personas participan en esta apuesta, así que solo puedes compartir todos tus números con un grupo que vea la apuesta.',
  'For another group, make your own copy, and share that.':
    'Para otro grupo, haz tu propia copia y compártela.',
  'since {time}': 'desde el {time}',

  // Payments
  'You have paid {name}': 'Has pagado a {name}',
  'You pay {name}': 'Pagas a {name}',
  '{name} has paid you': '{name} te ha pagado',
  '{name} pays you': '{name} te paga',
  '{name} has paid {to}': '{name} ha pagado a {to}',
  '{name} pays {to}': '{name} paga a {to}',
  'Paid on {time}': 'Pagado el {time}',
  'Received on {time}': 'Recibido el {time}',
  'Not paid': 'Sin pagar',
  'Not received': 'Sin recibir',
  'Whoever has made the wager says when it has arrived.':
    'Quien ha creado la apuesta dice cuándo ha llegado.',
  '{name} says when it has arrived.': '{name} dice cuándo ha llegado.',
  'What is paid': 'Lo que se ha pagado',
  'What is received counts already. This is still to pay:':
    'Lo recibido ya cuenta. Esto falta por pagar:',
  'Who pays': 'Quién paga',

  // What waits on the device
  'This is the version of the server.': 'Esta es la versión del servidor.',
  'Waiting to be sent': 'A la espera de enviarse',
  'Saved on this device. It is sent on its own when there is a connection and this app is open. The time at which you saved it counts, but the time at which the server gets it is shown too. {children}':
    'Guardado en este dispositivo. Se envía solo cuando haya conexión y esta aplicación esté abierta. Cuenta la hora a la que lo guardaste, pero también se muestra la hora a la que lo recibe el servidor. {children}',
  'Discard “{value}” for “{titleOf}”': 'Descartar «{value}» para «{titleOf}»',
  Discard: 'Descartar',
  'It is discarded.': 'Se ha descartado.',
  'Discard this change?': '¿Descartar este cambio?',
  '“{value}” for “{titleOf}” is only on this device. You cannot undo this.':
    '«{value}» para «{titleOf}» solo está en este dispositivo. No se puede deshacer.',
  'Not saved': 'Sin guardar',
  'Changed on the server in the meantime': 'Ha cambiado en el servidor mientras tanto',
  'The server did not take this': 'El servidor no lo ha aceptado',
  'Somewhere else, for example on another device, the same was changed. So this was not saved. Copy what you still need, then load the version of the server.':
    'Lo mismo se cambió en otro sitio, por ejemplo en otro dispositivo. Por eso no se guardó esto. Copia lo que aún necesites y luego carga la versión del servidor.',
  '{message} Copy what you still need.': '{message} Copia lo que aún necesites.',
  'You saved this on {time}.': 'Lo guardaste el {time}.',
  Copy: 'Copiar',
  'Load the version of the server': 'Cargar la versión del servidor',
  'Remove it here': 'Quitarlo de aquí',
  'Could not copy it. Select the text above.': 'No se pudo copiar. Selecciona el texto de arriba.',
  'Say whom you invite.': 'Di a quién invitas.',
  'Add {name}': 'Añadir a {name}',
  Next: 'Siguiente',
  'Who else bets with you?': '¿Quién más apuesta contigo?',
  'Name, username or email address': 'Nombre, nombre de usuario o correo electrónico',
  'Next, you enter what {names} say. You get a link too, so that they can join later.':
    'Después escribes lo que dicen {names}. También recibes un enlace, para que puedan unirse más tarde.',
  'You get a link for {name}. They log in with it, and enter their number themselves.':
    'Recibes un enlace para {name}. Con él inicia sesión y escribe su número.',
  'We send a link to {name}. The mail says who you are, but not what the wager is about.':
    'Enviamos un enlace a {name}. El correo dice quién eres, pero no de qué trata la apuesta.',
  'Email address of {name}': 'Correo electrónico de {name}',
  Send: 'Enviar',
  'Send by email to {name}': 'Enviar por correo a {name}',
  'Send by email': 'Enviar por correo',
  'It is on its way to {email}.': 'Va camino de {email}.',
  '{names} can join later': '{names} puede unirse más tarde',
  'Only if you both want: with this link, they see all your wagers together in an account of their own, new or old. It is for one person and works once, for 7 days.':
    'Solo si ambas partes quieren: con este enlace, esa persona ve todas sus apuestas contigo en su propia cuenta, nueva o existente. Es para una persona y funciona una vez, durante 7 días.',
  'No mail to {email}: {problem}': 'Ningún correo a {email}: {problem}',
  'The link for {name} is on its way to {email}.': 'El enlace para {name} va camino de {email}.',
  'This is a new link. The old one does not work any more.':
    'Este es un enlace nuevo. El anterior ya no funciona.',
  'Did somebody else get the link? Make a new one':
    '¿Recibió el enlace otra persona? Crea uno nuevo',
  'We send a link with which {name} can join later. You can also send it yourself, or leave it.':
    'Enviamos un enlace con el que {name} puede unirse más tarde. También puedes enviarlo tú, o dejarlo.',
  'Get no more invitations by mail?': '¿No recibir más invitaciones por correo?',
  'Then nobody can have an invitation sent to your address from here, whoever it is. Your friends can still send you a link themselves.':
    'Entonces nadie puede hacer que se envíe una invitación a tu dirección desde aquí, sea quien sea. Tus amistades pueden seguir enviándote un enlace por su cuenta.',
  'No more invitations by mail': 'No más invitaciones por correo',
  'Nobody can have an invitation sent to your address from here any more.':
    'Nadie puede ya hacer que se envíe una invitación a tu dirección desde aquí.',
  'How does {name} answer?': '¿Cómo responde {name}?',
  'Answer on this device': 'Responder en este dispositivo',
  'Invite {name} to the app': 'Invitar a {name} a la aplicación',
  'Create wager': 'Crear apuesta',
  '{name} is chosen.': 'Has elegido a {name}.',
  '{name} logs in with the link and answers alone. The wager waits until then. You get the link to copy when it is saved.':
    '{name} inicia sesión con el enlace y responde por su cuenta. La apuesta espera hasta entonces. Cuando se guarde, recibes el enlace para copiarlo.',
  'We send the link there. You can also send it yourself.':
    'Enviamos allí el enlace. También puedes enviarlo tú.',
  'A link is on its way to {emails}.': 'Un enlace va camino de {emails}.',
  'More about this': 'Más sobre esto',
  'What happens then?': '¿Qué pasa entonces?',
  'The group then sees everything in this wager: numbers, notes, result and payments.':
    'Entonces el grupo ve todo en esta apuesta: números, notas, resultado y pagos.',
  '{group} then does not see this wager any more.': 'Entonces {group} ya no ve esta apuesta.',
  'It also stops seeing the numbers that people in this wager share with it themselves, and sees that each of them has withdrawn a prediction.':
    'También deja de ver los números que las personas de esta apuesta comparten con él por su cuenta, y ve que cada una ha retirado una predicción.',
  'Public link': 'Enlace público',
  'Public link proposed': 'Enlace público propuesto',
  'Anybody with the public link sees your numbers and your note too.':
    'Quien tenga el enlace público también ve tus números y tu nota.',
  'Anybody with the public link sees your numbers too, but not your note.':
    'Quien tenga el enlace público también ve tus números, pero no tu nota.',
  'Since {time}, anybody with this link can read it, with the notes.':
    'Desde {time}, cualquiera con este enlace puede leerlo, con las notas.',
  'Since {time}, anybody with this link can read it, without the notes.':
    'Desde {time}, cualquiera con este enlace puede leerlo, sin las notas.',
  'It ends if somebody else with an account comes to take part.':
    'Termina si se suma otra persona con cuenta.',
  everybody: 'todo el mundo',
  'End the link': 'Terminar el enlace',
  'Hide the notes': 'Ocultar las notas',
  'Show the notes': 'Mostrar las notas',
  'None. With one, people without an account can read this.':
    'Ninguno. Con uno, personas sin cuenta pueden leer esto.',
  'Make a public link': 'Crear un enlace público',
  'Change the public link': 'Cambiar el enlace público',
  'Make the link': 'Crear el enlace',
  'There can be one once the wager has started.':
    'Puede haber uno cuando la apuesta haya empezado.',
  'End the link?': '¿Terminar el enlace?',
  'The old link stops working for everybody who has it. You get a new one to send.':
    'El enlace anterior deja de funcionar para todas las personas que lo tienen. Recibes uno nuevo para enviar.',
  'The link stops working for everybody who has it.':
    'El enlace deja de funcionar para todas las personas que lo tienen.',
  'For a new one, all have to agree again.':
    'Para uno nuevo, todas las personas tienen que volver a estar de acuerdo.',
  'End it': 'Terminarlo',
  'You can only make a link with one.': 'Solo puedes crear un enlace con conexión.',
  'Whoever has the link can read this without an account. It is in no list, and nobody can guess it.':
    'Quien tenga el enlace puede leer esto sin cuenta. No está en ninguna lista y nadie puede adivinarlo.',
  '{names} have to say yes within 7 days. Silence is no yes. After that, each of you can end the link at any time.':
    'Hace falta un sí de {names} en 7 días. El silencio no es un sí. Después, cada persona puede terminar el enlace en cualquier momento.',
  'Guests cannot agree here: ask them whether they mind.':
    'Los invitados no pueden dar su acuerdo aquí: pregúntales si les parece bien.',
  'What can be read': 'Qué se puede leer',
  'Show the notes too': 'Mostrar también las notas',
  'Somebody who takes part has replaced or ended it, or somebody new takes part. Ask whoever sent it to you for a new one.':
    'Alguien que participa lo ha cambiado o terminado, o participa alguien nuevo. Pide uno nuevo a quien te lo envió.',
  'Anybody with the link sees it': 'Lo ve cualquiera con el enlace',
  'Groups see it': 'Lo ven grupos',
  'Where you post the link, a chat shows the text, the names and the last numbers at once. It can keep them, also after the link has ended.':
    'Donde publiques el enlace, un chat muestra enseguida el texto, los nombres y los últimos números. Puede conservarlos, incluso cuando el enlace ya no funcione.',
  'Anybody with the public link sees the text and the details too.':
    'Cualquiera con el enlace público ve también el texto y los detalles.',
  '{groups} see the text and the details too.': {
    one: '{groups} ve también el texto y los detalles.',
    other: '{groups} ven también el texto y los detalles.',
  },
  'You can only read this. The page always shows the present state.':
    'Solo puedes leer esto. La página muestra siempre el estado actual.',
  'What is HowSure?': '¿Qué es HowSure?',
  'HowSure is for predictions and friendly wagers on what nobody knows yet.':
    'HowSure sirve para predicciones y apuestas entre amigos sobre lo que nadie sabe todavía.',
  'Each person says how likely each answer is, for example 70%. When the result is known, a score shows who was closer to the truth.':
    'Cada persona dice lo probable que es cada respuesta, por ejemplo un 70 %. Cuando se conoce el resultado, una puntuación muestra quién estuvo más cerca de la verdad.',
  'In a wager, those who were closer get something from the others: money, or something for fun such as cookies. To say what you really believe is the best choice.':
    'En una apuesta, quienes estuvieron más cerca reciben algo de los demás: dinero o algo divertido como galletas. Lo mejor es decir lo que uno cree de verdad.',
  'Short lessons on belief and bets': 'Lecciones breves sobre creencias y apuestas',
  'Another result is proposed. It counts when all have agreed.':
    'Se propone otro resultado. Cuenta cuando todos estén de acuerdo.',
  'A result is proposed. It counts when all have agreed.':
    'Se propone un resultado. Cuenta cuando todos estén de acuerdo.',
  'Anybody with the link can then read this wager without an account:':
    'Cualquiera con el enlace puede entonces leer esta apuesta sin cuenta:',
  'Each of you can end the link at any time.':
    'Cada persona puede terminar el enlace en cualquier momento.',
  'The text and the details, the numbers and amounts of everybody in the wager, the result, and who has paid. Always the present state.':
    'El texto y los detalles, los números e importes de todas las personas de la apuesta, el resultado y quién ha pagado. Siempre el estado actual.',
  'The text and the details, all your numbers with their times, also those that you add later, the result and your score. Always the present state.':
    'El texto y los detalles, todos tus números con sus fechas y horas, también los que añadas más tarde, el resultado y tu puntuación. Siempre el estado actual.',
  'The display names, and the names of guests. Whoever has no display name is only “Person 1”. No usernames, pictures or groups.':
    'Los nombres visibles y los nombres de los invitados. Quien no tiene nombre visible es solo «Persona 1». Sin nombres de usuario, fotos ni grupos.',
  'Not the numbers that people have written down outside of the wager.':
    'No los números que alguien haya anotado fuera de la apuesta.',
  'Not the notes.': 'No las notas.',
  'The notes too.': 'También las notas.',
  'Whoever has the link can pass it on, and can keep what they have read.':
    'Quien tenga el enlace puede pasarlo y guardar lo que ha leído.',
  'The public link does not work any more.': 'El enlace público ya no funciona.',
  'The public link is a new one now. The old one does not work any more.':
    'Ahora hay un nuevo enlace público. El anterior ya no funciona.',
  'There is a public link now, under “Details”.': 'Ahora hay un enlace público, en «Detalles».',
  'The public link is copied.': 'El enlace público está copiado.',
  'The public link shows the notes now.': 'El enlace público ahora muestra las notas.',
  'The public link does not show the notes any more.': 'El enlace público ya no muestra las notas.',
  'There is a link when all have agreed.': 'Habrá un enlace cuando todos estén de acuerdo.',
  'There is no public link: the proposal is over.':
    'No hay enlace público: la propuesta ha terminado.',
  'You propose a public link to this wager': 'Propones un enlace público a esta apuesta',
  '{name} proposes a public link to this wager': '{name} propone un enlace público a esta apuesta',
  'It waits for answers. The people and their numbers are here once it has started.':
    'Faltan respuestas. Las personas y sus números estarán aquí cuando haya empezado.',
  'First all have to decide {asked}. After that, you can propose something else, for example another text, or to cancel the wager.':
    'Primero todos tienen que decidir {asked}. Después puedes proponer otra cosa, por ejemplo otro texto o cancelar la apuesta.',
  'While a result is proposed, nobody can propose anything else. If you want that, do not agree, or withdraw the proposal.':
    'Mientras haya un resultado propuesto, nadie puede proponer otra cosa. Si quieres eso, responde que no estás de acuerdo o retira la propuesta.',
} as const

export default wager
