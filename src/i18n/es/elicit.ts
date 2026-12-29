/** "How sure are you?" */
const elicit = {
  '“{text}”': '«{text}»',

  // The start
  'Write the claim you want to put a number on.':
    'Escribe la afirmación para la que buscas un número.',
  'Shorten the claim to {most} characters or fewer.':
    'Acorta la afirmación a {most} caracteres como máximo.',
  'Enter an amount above zero, with at most two decimals.':
    'Escribe una cantidad mayor que cero, con dos decimales como máximo.',
  'You were invited to put your own number on this claim. Your answers stay with you.':
    'Te han invitado a poner tu propio número a esta afirmación. Tus respuestas se quedan contigo.',
  'You have a run in progress in this tab; starting here replaces it.':
    'Tienes una estimación empezada en esta pestaña; si empiezas aquí, la reemplazas.',
  'Resolution criteria from the invite:': 'Cuándo se cumple, según la invitación:',
  'Something that will turn out true or false': 'Algo que resultará verdadero o falso',
  'A question with several possible answers': 'Una pregunta con varias respuestas posibles',
  'Something that will turn out to be a number': 'Algo que resultará ser un número',
  'What kind of claim?': '¿Qué tipo de afirmación?',
  'Yes or no': 'Sí o no',
  'It will turn out true or false.': 'Resultará verdadera o falsa.',
  'One of several outcomes': 'Una de varias opciones',
  'Exactly one of a list will happen.': 'Ocurrirá exactamente una de una lista.',
  'A number': 'Un número',
  'Something measured, such as a temperature or a time.':
    'Algo que se mide, como una temperatura o un tiempo.',
  Stake: 'En juego',
  'Pick an amount big enough that you would genuinely think before answering.':
    'Elige una cantidad tan grande que de verdad pensarías antes de responder.',
  Amount: 'Cantidad',
  Currency: 'Moneda',
  'How thorough?': '¿Con cuánto detalle?',
  Quick: 'Rápido',
  'About 6 questions, a coarse range.': 'Unas 6 preguntas, un rango aproximado.',
  Thorough: 'Minucioso',
  'About 14 to 18 questions, a tighter range.': 'Unas 14 a 18 preguntas, un rango más estrecho.',
  'Fixed by the invite': 'Fijado por la invitación',
  'The invite fixes these outcomes, so your answer can be compared with the sender’s:':
    'La invitación fija estas opciones, para poder comparar tu respuesta con la de quien te invitó:',
  'The invite fixes the range (in {unit}) and its parts, so your answer can be compared with the sender’s:':
    'La invitación fija el rango (en {unit}) y sus partes, para poder comparar tu respuesta con la de quien te invitó:',
  'The invite fixes the range and its parts, so your answer can be compared with the sender’s:':
    'La invitación fija el rango y sus partes, para poder comparar tu respuesta con la de quien te invitó:',
  'Outcomes from the invite': 'Opciones de la invitación',
  'You stopped before answering, so there is no result.':
    'Has parado antes de responder, así que no hay resultado.',
  'Start a new claim': 'Empezar con otra afirmación',
  'How does this work?': '¿Cómo funciona esto?',
  'You have a finished estimate from {date}': 'Tienes una estimación terminada del {date}',
  'You have an unfinished estimate from {date}': 'Tienes una estimación sin terminar del {date}',
  'It is still saved in this browser tab. Pick up where you left off, or start on a new claim; nothing is deleted until you choose to start a new one.':
    'Sigue guardada en esta pestaña del navegador. Continúa donde lo dejaste, o empieza con otra afirmación; no se borra nada hasta que decidas empezar otra.',
  Continue: 'Continuar',
  'Start again': 'Empezar de nuevo',

  // The questions
  'Win {stake}': 'Ganas {stake}',
  'Win the prize': 'Ganas el premio',
  '{prize} if {arm}': '{prize} si {arm}',
  '{prize} if this is {strong}: {span}': '{prize} si esto es {strong}: {span}',
  true: 'verdadero',
  false: 'falso',
  '{prize} if {describeLotteryWin}': '{prize} si {describeLotteryWin}',
  'the spinner lands in the shaded part': 'la ruleta se para en la parte marcada',
  'a ball drawn at random is a winning ball': 'una bola sacada al azar es ganadora',
  'the result is: {span}': 'el resultado es: {span}',
  'the result is one of: {span}': 'el resultado es uno de estos: {span}',
  'Which would you rather have?': '¿Qué preferirías?',
  'I can’t separate these': 'No puedo distinguirlas',
  'Approx. {n} questions left': {
    one: 'Queda aprox. {n} pregunta',
    other: 'Quedan aprox. {n} preguntas',
  },
  'More than before: your last answer pushed the search further out.':
    'Más que antes: tu última respuesta ha llevado la búsqueda más lejos.',
  'Stop here': 'Parar aquí',
  'Which is more likely?': '¿Qué es más probable?',
  'About equally likely': 'Más o menos igual de probables',
  '{n} winning balls': {
    one: '{n} bola ganadora',
    other: '{n} bolas ganadoras',
  },
  '{n} losing balls': {
    one: '{n} bola perdedora',
    other: '{n} bolas perdedoras',
  },
  '{counts} out of {total}': '{counts} de {total}',
  'A spinner with a shaded wedge that wins {chance} of the time':
    'Una ruleta con una parte marcada que gana el {chance} de las veces',
  'One ball is drawn at random from {count}: it wins {chance} of the time':
    'Se saca al azar una bola de {count}: gana el {chance} de las veces',

  // Several outcomes
  'very unlikely': 'muy improbable',
  unlikely: 'improbable',
  plausible: 'posible',
  likely: 'probable',
  'near-certain': 'casi seguro',
  'Write the claim these outcomes belong to.':
    'Escribe la afirmación a la que pertenecen estas opciones.',
  'Outcomes so far': 'Opciones hasta ahora',
  'no usable number': 'ningún número utilizable',
  'Enter a percentage above 0 and below 100, with at most two decimals.':
    'Escribe un porcentaje mayor que 0 y menor que 100, con dos decimales como máximo.',
  'Enter a percentage from 0 to 100, with at most two decimals.':
    'Escribe un porcentaje de 0 a 100, con dos decimales como máximo.',
  'Your own percentages, taken as typed. They should add up to 100%; Normalize scales them if you want that. They have not been checked yet. More questions to refine them are coming.':
    'Tus propios porcentajes, tal como los has escrito. Deberían sumar 100 %; «Normalizar» los ajusta si quieres. Aún no se han comprobado. Vienen más preguntas para afinarlos.',
  'Change my ratings': 'Cambiar mis valoraciones',
  'Change the outcomes': 'Cambiar las opciones',
  'First sketch': 'Primer esbozo',
  'A rough guess from the tiers you chose, scaled to add up to 100%. It has not been checked yet. More questions to refine this are coming.':
    'Una estimación aproximada a partir de los niveles que has elegido, ajustada para que sume 100 %. Aún no se ha comprobado. Vienen más preguntas para afinarla.',
  'Name the outcome first.': 'Primero ponle nombre a la opción.',
  'That outcome is already in the list.': 'Esa opción ya está en la lista.',
  'Shorten the outcome to {most} characters or fewer.':
    'Acorta la opción a {most} caracteres como máximo.',
  'Say how likely it is: pick a tier.': 'Di lo probable que es: elige un nivel.',
  'You are changing a list the checks found a problem with. Read the whole list again: the same problem may be somewhere else in it.':
    'Estás cambiando una lista en la que se encontró un problema. Vuelve a leerla entera: el mismo problema puede estar en otro lugar.',
  'Add the narrower outcomes that replace “{replaced}”.':
    'Añade las opciones más concretas que reemplazan a «{replaced}».',
  'The last outcomes were all very unlikely. Should “Everything else” be an outcome too?':
    'Las últimas opciones eran todas muy improbables. ¿Debería ser una opción también «Todo lo demás»?',
  'The last outcomes were all very unlikely, so something else may be what happens. Should “Everything else” be an outcome too?':
    'Las últimas opciones eran todas muy improbables, así que quizás pase otra cosa. ¿Debería ser una opción también «Todo lo demás»?',
  'Everything else': 'Todo lo demás',
  'Add “Everything else”': 'Añadir «Todo lo demás»',
  'No, there is nothing else': 'No, no hay nada más',
  'That is the most outcomes the tool handles ({most}). Remove one to add another.':
    'No se admiten más opciones ({most}). Quita una para añadir otra.',
  'What is the first outcome?': '¿Cuál es la primera opción?',
  'Is there another outcome?': '¿Hay otra opción?',
  Percent: 'Porcentaje',
  'Add outcome': 'Añadir opción',
  'That is all the outcomes': 'Esas son todas las opciones',
  'Use tiers instead of numbers': 'Usar niveles en lugar de números',
  'Use numbers instead of tiers': 'Usar números en lugar de niveles',
  'How likely is each outcome?': '¿Cómo de probable es cada opción?',
  'The outcomes come from the invite and cannot be changed. Rate each one.':
    'Las opciones vienen de la invitación y no se pueden cambiar. Valora cada una.',
  'That is all rated': 'Todas están valoradas',
  'Rate every outcome first.': 'Primero valora todas las opciones.',
  '{label}, percent': '{label}, porcentaje',
  'Some numbers are not usable yet.': 'Algunos números aún no se pueden usar.',
  'The numbers add up to 100%.': 'Los números suman 100 %.',
  '1 point too many': 'Sobra 1 punto',
  '1 point not yet placed': 'Falta 1 punto por repartir',
  '{amount} points too many': 'Sobran {amount} puntos',
  '{amount} points not yet placed': 'Faltan {amount} puntos por repartir',

  // Checks of the list
  'This list has a problem': 'Esta lista tiene un problema',
  '“{labelOf}” and “{labelOf2}” can both happen.':
    '«{labelOf}» y «{labelOf2}» pueden ocurrir a la vez.',
  'It could turn out to be none of these.': 'Podría no ser ninguna de estas.',
  'This is the wrong tool for outcomes that overlap or leave something out: their probabilities cannot add up to 100%. Fix the list, and the numbers will mean something. If you keep it as it is, the numbers carry a notice that they mean nothing.':
    'Esta herramienta no sirve para opciones que se solapan o que dejan algo fuera: sus probabilidades no pueden sumar 100 %. Corrige la lista, y los números significarán algo. Si la dejas así, los números llevarán un aviso de que no significan nada.',
  'Keep them as they are': 'Dejarlas como están',
  'Check {value} of {length}. The outcomes must not overlap, and together they must cover everything that could happen.':
    'Comprobación {value} de {length}. Las opciones no deben solaparse, y juntas deben cubrir todo lo que podría pasar.',
  'Can “{labelOf}” and “{labelOf2}” both happen?':
    '¿Pueden ocurrir «{labelOf}» y «{labelOf2}» a la vez?',
  'Could it turn out to be none of these?': '¿Podría no ser ninguna de estas?',
  'No, only one can happen': 'No, solo puede ocurrir una',
  'Yes, both can happen': 'Sí, pueden ocurrir las dos',
  'No, one of these will happen': 'No, ocurrirá una de estas',
  'Yes, it could': 'Sí, podría',
  'Another outcome already has that name.': 'Otra opción ya tiene ese nombre.',
  'Give it a name first.': 'Primero ponle un nombre.',
  'Add another outcome': 'Añadir otra opción',
  'The list is full. Use “Change the outcomes” to merge or remove some, then check it again.':
    'La lista está llena. Con «Cambiar las opciones» puedes juntar o quitar algunas; después vuelve a comprobarla.',
  'Percent for “Everything else”{input}': 'Porcentaje de «Todo lo demás»{input}',
  'Add it': 'Añadirla',
  '{a} or {b}': '{a} o {b}',
  'Rename “{a}” and “{b}”': 'Cambiar los nombres de «{a}» y «{b}»',
  'Merge “{a}” and “{b}”': 'Juntar «{a}» y «{b}»',
  'Replace “{a}” with narrower outcomes': 'Reemplazar «{a}» por opciones más concretas',
  'New name for “{a}”': 'Nuevo nombre de «{a}»',
  'Save names': 'Guardar los nombres',
  'Name of the merged outcome': 'Nombre de la opción conjunta',
  'Merge them': 'Juntarlas',
  'The outcomes overlap or leave something out, so these numbers do not mean anything: the probabilities of such outcomes cannot add up to 100%.':
    'Las opciones se solapan o dejan algo fuera, así que estos números no significan nada: las probabilidades de opciones así no pueden sumar 100 %.',

  // A number
  'Write the plausible minimum without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Escribe el mínimo plausible sin separador de miles (1000, no 1.000); usa un punto para los decimales.',
  'Enter the plausible minimum as a number.': 'Escribe el mínimo plausible como número.',
  'Write the plausible maximum without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Escribe el máximo plausible sin separador de miles (1000, no 1.000); usa un punto para los decimales.',
  'Enter the plausible maximum as a number.': 'Escribe el máximo plausible como número.',
  'Write the threshold without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Escribe el umbral sin separador de miles (1000, no 1.000); usa un punto para los decimales.',
  'Enter the threshold as a number.': 'Escribe el umbral como número.',
  'Write the claim this number belongs to.':
    'Escribe la afirmación a la que pertenece este número.',
  'Draw your distribution': 'Dibuja tu distribución',
  'Draw how likely each value is, relative to the others. The chance for each range follows from the curve. Questions can refine it from here.':
    'Dibuja lo probable que es cada valor en comparación con los demás. La probabilidad de cada rango resulta de la curva. Después, unas preguntas pueden afinarla.',
  'Give each range the chance that the number lands in it. Anything goes while you work; the total says how far you are from 100%, and Normalize scales the bars to 100% if you want that. Questions can refine it from here.':
    'Da a cada rango la probabilidad de que el número caiga en él. Mientras trabajas vale todo; el total dice cuánto te falta para 100 %, y «Normalizar» ajusta las barras a 100 % si quieres. Después, unas preguntas pueden afinarlas.',
  Bars: 'Barras',
  'Start the questions': 'Empezar las preguntas',
  'Use bars instead': 'Usar barras',
  'Draw a curve instead': 'Dibujar una curva',
  'Change the range': 'Cambiar el rango',
  'That threshold is already there.': 'Ese umbral ya está.',
  'A threshold has to lie between the minimum and the maximum.':
    'Un umbral tiene que estar entre el mínimo y el máximo.',
  'At most {value} thresholds fit.': 'Caben como máximo {value} umbrales.',
  'The maximum has to be above the minimum.': 'El máximo tiene que ser mayor que el mínimo.',
  'A threshold lies outside the range: remove it or widen the range.':
    'Hay un umbral fuera del rango: quítalo o amplía el rango.',
  'What range could the number take?': '¿Entre qué valores podría estar el número?',
  'Plausible minimum': 'Mínimo plausible',
  'Plausible maximum': 'Máximo plausible',
  'Unit (optional)': 'Unidad (opcional)',
  'Thresholds that matter': 'Umbrales que importan',
  'Values where the answer changes something for you (frost at 0, a missed connection at 8). The ranges always break there.':
    'Valores en los que la respuesta cambia algo para ti (helada a 0, un transbordo perdido a las 8). Los rangos siempre se dividen ahí.',
  Thresholds: 'Umbrales',
  'Remove threshold {value}': 'Quitar el umbral {value}',
  Threshold: 'Umbral',
  'Add threshold': 'Añadir umbral',
  'Draw the distribution': 'Dibujar la distribución',
  'relative likelihood': 'probabilidad relativa',
  'Drag a point up or down, or type a height for each point below. The height is a relative likelihood, on a scale of 0 to 100 that has no unit: only the shape counts, so it is not a percentage. Dashed lines mark where the ranges break.':
    'Arrastra un punto hacia arriba o hacia abajo, o escribe abajo una altura para cada punto. La altura es una probabilidad relativa, en una escala de 0 a 100 sin unidad: solo cuenta la forma, así que no es un porcentaje. Las líneas discontinuas marcan dónde se dividen los rangos.',
  'Curve points': 'Puntos de la curva',
  'Relative likelihood at {value}{unit}': 'Probabilidad relativa en {value}{unit}',
  'A height is a plain number from 0 to 100, not a percentage; blank counts as 0.':
    'Una altura es un simple número de 0 a 100, no un porcentaje; vacío cuenta como 0.',
  'Chance per range': 'Probabilidad por rango',
  'Some heights are not usable yet.': 'Algunas alturas aún no se pueden usar.',
  'Raise at least one point to draw a curve.': 'Sube al menos un punto para dibujar una curva.',
  'This curve cannot be cut into ranges: change a point.':
    'Esta curva no se puede dividir en rangos: cambia un punto.',
  'below {x}': 'menos de {x}',
  '{from} to below {to}': 'de {from} a menos de {to}',
  '{x} or more': '{x} o más',

  // The result
  'about {percent}': 'aprox. {percent}',
  'above {x}': 'más de {x}',
  'no range yet': 'aún sin rango',
  'at {percent}': 'en {percent}',
  'between {low} and {high}': 'entre {low} y {high}',
  'Resolution criteria (optional)': 'Cuándo se cumple (opcional)',
  'What would have to happen for the claim to count as true? Writing it down makes the claim sharper, for you and for anyone you share it with.':
    '¿Qué tendría que pasar para que la afirmación cuente como verdadera? Escribirlo la hace más clara, para ti y para quien la compartas.',
  "This is a shared result: someone else's answers about this claim.":
    'Este es un resultado compartido: las respuestas de otra persona sobre esta afirmación.',
  'Elicit your own belief on this claim': 'Averiguar qué crees tú sobre esta afirmación',
  'The claim: {span}': 'La afirmación: {span}',
  'Resolution criteria: {span}': 'Cuándo se cumple: {span}',
  'Your answers don’t hang together': 'Tus respuestas no encajan entre sí',
  'These answers don’t hang together': 'Estas respuestas no encajan entre sí',
  'The usual cause is that the claim can mean more than one thing. The number below is still what the answers say.':
    'La causa más común es que la afirmación se pueda entender de varias formas. El número de abajo sigue siendo lo que dicen las respuestas.',
  'The usual cause is that the claim can mean more than one thing. Say what would settle it below, then run it again with that in mind. The number below is still what your answers say.':
    'La causa más común es que la afirmación se pueda entender de varias formas. Escribe abajo cuándo se cumple y repítelo teniendo eso en cuenta. El número de abajo sigue siendo lo que dicen tus respuestas.',
  'Run it again': 'Repetirlo',
  'Your answers say the chance is': 'Según tus respuestas, la probabilidad es',
  'The answers say the chance is': 'Según las respuestas, la probabilidad es',
  'You could not tell the claim from the lotteries':
    'No has podido distinguir entre la afirmación y los sorteos',
  'The answers did not separate the claim from the lotteries':
    'Las respuestas no distinguen entre la afirmación y los sorteos',
  'Your answers say': 'Tus respuestas dicen',
  'The answers say': 'Las respuestas dicen',
  'No range yet': 'Aún sin rango',
  'Best single guess: {value}': 'Mejor estimación única: {value}',
  'No single best guess: your answers only bound one side.':
    'Sin una mejor estimación única: tus respuestas solo limitan un lado.',
  'No single best guess: the answers only bound one side.':
    'Sin una mejor estimación única: las respuestas solo limitan un lado.',
  'This is coarse: your answers only bound one side of your belief.':
    'Es aproximado: tus respuestas solo limitan un lado de lo que crees.',
  'This is coarse: the answers only bound one side of the belief.':
    'Es aproximado: las respuestas solo limitan un lado de la convicción.',
  'This is coarse: you stopped before the search was finished.':
    'Es aproximado: has parado antes de terminar la búsqueda.',
  'This is coarse: the search was stopped before it was finished.':
    'Es aproximado: la búsqueda se paró antes de terminar.',
  'This is coarse: answers you dropped leave the search unfinished.':
    'Es aproximado: las respuestas que has descartado dejan la búsqueda sin terminar.',
  'This is coarse: answers that were dropped leave the search unfinished.':
    'Es aproximado: las respuestas descartadas dejan la búsqueda sin terminar.',
  'No single best guess: you never preferred either side, which is an honest answer when you don’t know.':
    'Sin una mejor estimación única: nunca has preferido ningún lado, y es una respuesta honesta cuando no lo sabes.',
  'No single best guess: neither side was ever preferred, which is an honest answer when someone does not know.':
    'Sin una mejor estimación única: nunca se prefirió ningún lado, y es una respuesta honesta cuando alguien no lo sabe.',
  'The answers you kept don’t say which side of any of the chances offered you prefer, so there is nothing to report.':
    'Las respuestas que has conservado no dicen qué lado prefieres con ninguna de las probabilidades, así que no hay nada que mostrar.',
  'The answers that were kept don’t say which side of any of the chances offered was preferred, so there is nothing to report.':
    'Las respuestas conservadas no dicen qué lado se prefirió con ninguna de las probabilidades, así que no hay nada que mostrar.',
  'Something to ponder': 'Algo para pensar',
  'What you said about the claim and what you said about its being false add up to more than 100%. The range above is wider because of it.':
    'Lo que has dicho sobre la afirmación y sobre lo contrario suma más de 100 %. Por eso el rango de arriba es más ancho.',
  'What was said about the claim and what was said about its being false add up to more than 100%. The range above is wider because of it.':
    'Lo que se dijo sobre la afirmación y sobre lo contrario suma más de 100 %. Por eso el rango de arriba es más ancho.',
  'What you said about the claim and what you said about its being false add up to less than 100%. The range above is wider because of it.':
    'Lo que has dicho sobre la afirmación y sobre lo contrario suma menos de 100 %. Por eso el rango de arriba es más ancho.',
  'What was said about the claim and what was said about its being false add up to less than 100%. The range above is wider because of it.':
    'Lo que se dijo sobre la afirmación y sobre lo contrario suma menos de 100 %. Por eso el rango de arriba es más ancho.',
  'Answers that contradict each other': 'Respuestas que se contradicen',
  'an {percent} spinner': 'una ruleta con {percent}',
  'a {percent} spinner': 'una ruleta con {percent}',
  'an {percent} ball draw': 'un sorteo con {percent}',
  'a {percent} ball draw': 'un sorteo con {percent}',
  '{answer} at {percent}': '{answer} con {percent}',
  'answer {n} ({answer})': 'respuesta {n} ({answer})',
  'Preferred: {what} to {a}, but {b} to it.':
    'Se prefirió {what} antes que {a}, pero {b} antes que eso.',
  'You preferred {what} to {a}, but {b} to it.':
    'Preferiste {what} antes que {a}, pero {b} antes que eso.',
  'Answered: the comparison with {lottery} differently when it came back: first “{first}”, then “{second}”.':
    'La comparación con {lottery} se respondió distinto cuando volvió a salir: primero «{first}», luego «{second}».',
  'You answered the comparison with {lottery} differently when it came back: first “{first}”, then “{second}”.':
    'Respondiste distinto a la comparación con {lottery} cuando volvió a salir: primero «{first}», luego «{second}».',
  'That was a misclick, drop it {reference}{answer}':
    'Fue sin querer, descartar {reference}{answer}',
  '— {answer}, which disagrees with {other}': '— {answer}, que contradice: {other}',
  'Your answers only bound one side, so there is no single number yet. Set your own belief above, then {then}.':
    'Tus respuestas solo limitan un lado, así que aún no hay un número único. Pon arriba el tuyo, y luego {then}.',
  'The adjusted belief above is not a percentage yet. Fix it, then {then}.':
    'Tu propio número de arriba aún no es un porcentaje. Corrígelo, y luego {then}.',
  bet: 'apuesta',
  'try again': 'inténtalo otra vez',
  'Dropped as a misclick.': 'Descartada, fue sin querer.',
  'Bring back {answer}': 'Recuperar {answer}',
  'Bring it back': 'Recuperarla',
  'This one sits outside the range your other answers point to.':
    'Esta queda fuera del rango que indican tus otras respuestas.',
  'This one sits outside the range the other answers point to.':
    'Esta queda fuera del rango que indican las otras respuestas.',
  'After this, the range was {describeBand}.': 'Después de esto, el rango era {describeBand}.',
  'Your answers implied': 'Según tus respuestas',
  'The answers implied': 'Según las respuestas',
  'You then set your belief to': 'Después pusiste',
  'The belief was then set to': 'Después se puso',
  'Show the full trace of the answers': 'Mostrar todas las respuestas paso a paso',
  'Show the full trace of your answers': 'Mostrar todas tus respuestas paso a paso',
  'Answer {value}.': 'Respuesta {value}.',
  'Done with this claim?': '¿Has terminado con esta afirmación?',
  'Adjust your belief': 'Ajusta tu número',
  'The adjusted belief': 'El número ajustado',
  'Your belief': 'Tu número',
  'The answers imply': 'Según las respuestas',
  'Your answers imply': 'Según tus respuestas',
  'Your adjusted belief (%)': 'Tu número ajustado (%)',
  'Your adjusted belief': 'Tu número ajustado',
  'Your answers only bound one side, so there is no starting value: set your own.':
    'Tus respuestas solo limitan un lado, así que no hay un valor inicial: pon el tuyo.',
  'This was set above what the answers implied.':
    'Está por encima de lo que indicaban las respuestas.',
  'You set this above what your answers implied.':
    'Lo has puesto por encima de lo que indicaban tus respuestas.',
  'This was set below what the answers implied.':
    'Está por debajo de lo que indicaban las respuestas.',
  'You set this below what your answers implied.':
    'Lo has puesto por debajo de lo que indicaban tus respuestas.',
  'This was set within what the answers implied.':
    'Está dentro de lo que indicaban las respuestas.',
  'You set this within what your answers implied.':
    'Lo has puesto dentro de lo que indicaban tus respuestas.',

  // The result of several outcomes
  'Some of your numbers are not percentages yet. Fix them, then {then}.':
    'Algunos de tus números aún no son porcentajes. Corrígelos, y luego {then}.',
  'Your numbers are not at 100% yet ({gap}). Press Normalize, or fix them, then {then}.':
    'Tus números aún no suman 100 % ({gap}). Pulsa «Normalizar» o corrígelos, y luego {then}.',
  'Their result': 'Su resultado',
  'Your result': 'Tu resultado',
  'This is someone else’s result, opened from a link. Where it says “you”, it means the person who shared it. Nothing here can be changed.':
    'Este es el resultado de otra persona, abierto desde un enlace. Donde pone «tú», se refiere a quien lo compartió. Aquí no se puede cambiar nada.',
  'Stopped early, so some outcomes are still rough guesses.':
    'Se paró antes de tiempo, así que algunas opciones siguen siendo estimaciones aproximadas.',
  'You stopped early, so some outcomes are still rough guesses.':
    'Has parado antes de tiempo, así que algunas opciones siguen siendo estimaciones aproximadas.',
  'Result per outcome': 'Resultado por opción',
  '(range widened)': '(rango ampliado)',
  'Best single number: about {value}': 'Mejor número único: aprox. {value}',
  'No single number yet: the range has no upper or lower end.':
    'Aún sin un número único: al rango le falta un extremo.',
  'From the first guess': 'De la primera estimación',
  'From your first guess': 'De tu primera estimación',
  'From {n} answers': {
    one: 'De {n} respuesta',
    other: 'De {n} respuestas',
  },
  'Some of the answers do not fit together': 'Algunas de las respuestas no encajan entre sí',
  'Some of your answers do not fit together': 'Algunas de tus respuestas no encajan entre sí',
  'Nothing was rescaled: the ranges just got wider.':
    'No se ha reajustado nada: solo se han ampliado los rangos.',
  Insights: 'Observaciones',
  'Merge rare outcomes': 'Juntar las opciones raras',
  '{value} are each very unlikely (together about {value2}). You can merge them into “Everything else”; nothing is merged unless you choose to. Merging, and undoing it, resets your own numbers below.':
    '{value} son muy improbables cada una (juntas aprox. {value2}). Puedes juntarlas en «Todo lo demás»; no se junta nada si no quieres. Al juntarlas, y al deshacerlo, tus propios números de abajo vuelven al principio.',
  'Merge them into “Everything else”': 'Juntarlas en «Todo lo demás»',
  'Some outcomes are merged into “Everything else”.':
    'Algunas opciones están juntas en «Todo lo demás».',
  'Undo the merge': 'Volver a separarlas',
  'Your own numbers': 'Tus propios números',
  'They start at the best single number. Change any you know better; they should add up to 100%, and Normalize scales them if you want that.':
    'Empiezan con el mejor número único. Cambia los que conozcas mejor; deberían sumar 100 %, y «Normalizar» los ajusta si quieres.',
  'Started from the first guess: {numbers}.': 'Se empezó con la primera estimación: {numbers}.',
  'You started from your first guess: {numbers}.':
    'Empezaste con tu primera estimación: {numbers}.',
  'No question was answered.': 'No se respondió a ninguna pregunta.',
  Answers: 'Respuestas',
  'Your own numbers against the answers': 'Tus propios números frente a las respuestas',
  '{label}: the answers implied {implied}. They then set it to {adjusted}%.':
    '{label}: las respuestas indicaban {implied}. Después se puso {adjusted} %.',
  '{label}: your answers implied {implied}. You then set it to {adjusted}%.':
    '{label}: tus respuestas indicaban {implied}. Después pusiste {adjusted} %.',
  'Rate the same ranges yourself': 'Valora tú los mismos rangos',
  'Rate the same outcomes yourself': 'Valora tú las mismas opciones',
  'Their own numbers': 'Sus propios números',
  'Your top {count} outcomes ({labels}) cover {percent}.':
    'Tus {count} opciones más probables ({labels}) cubren {percent}.',
  two: 'dos',
  three: 'tres',
  four: 'cuatro',
  five: 'cinco',
  'You gave {label} almost nothing: that is a 1-in-{odds} claim.':
    'A {label} no le has dado casi nada: es una probabilidad de 1 entre {odds}.',
  'You picked {more} over {less} but sketched {less} higher.':
    'Has elegido {more} antes que {less}, pero en tu esbozo {less} era más probable.',
  '1 point': '1 punto',
  '{amount} points': '{amount} puntos',
  'The lowest chances you allowed add up to {points} more than 100%, so the ranges were widened to fit.':
    'Las probabilidades más bajas que admitiste suman {points} más de 100 %, así que los rangos se han ampliado para que encajen.',
  'The highest chances you allowed fall {points} short of 100%, so the ranges were widened to fit.':
    'A las probabilidades más altas que admitiste les falta para 100 %: {points}. Por eso los rangos se han ampliado para que encajen.',
  'Your answer about “{group}” together ({band}) does not fit your answers about the outcomes on their own, so the ranges were widened.':
    'Tu respuesta sobre «{group}» en conjunto ({band}) no encaja con tus respuestas sobre cada opción por separado, así que los rangos se han ampliado.',
  'Your comparisons of {more} and {less} contradict each other, so this one was left out.':
    'Tus comparaciones de {more} y {less} se contradicen, así que esta no cuenta.',
  'You picked {more} over {less}, which does not fit your other answers, so it was left out.':
    'Has elegido {more} antes que {less}, y eso no encaja con tus otras respuestas, así que no cuenta.',

  // Each answer, step by step
  'the {percent} spinner': 'la ruleta con {percent}',
  'the {percent} ball draw': 'el sorteo con {percent}',
  'the claim': 'la afirmación',
  'the claim being false': 'lo contrario de la afirmación',
  '{what} or a spinner that wins {percent} of the time':
    '{what} o una ruleta que gana el {percent} de las veces',
  '{what} or a ball draw that wins {percent} of the time':
    '{what} o un sorteo que gana el {percent} de las veces',
  '{what} or a spinner that wins {percent} of the time?':
    '¿{what} o una ruleta que gana el {percent} de las veces?',
  '{what} or a ball draw that wins {percent} of the time?':
    '¿{what} o un sorteo que gana el {percent} de las veces?',
  'Preferred {what}': 'Se prefirió {what}',
  'Could not separate them': 'No se pudo distinguir',
  'The claim was judged more likely than {percent}.':
    'La afirmación se consideró más probable que {percent}.',
  'You think the claim is more likely than {percent}.':
    'Crees que la afirmación es más probable que {percent}.',
  'The claim was judged false with more than {percent}, so true with less than {rest}.':
    'La afirmación se consideró falsa con más de {percent}, es decir, verdadera con menos de {rest}.',
  'You think the claim is false with more than {percent}, so true with less than {rest}.':
    'Crees que la afirmación es falsa con más de {percent}, es decir, verdadera con menos de {rest}.',
  'The claim was judged less likely than {percent}.':
    'La afirmación se consideró menos probable que {percent}.',
  'You think the claim is less likely than {percent}.':
    'Crees que la afirmación es menos probable que {percent}.',
  'The claim was judged false with less than {percent}, so true with more than {rest}.':
    'La afirmación se consideró falsa con menos de {percent}, es decir, verdadera con más de {rest}.',
  'You think the claim is false with less than {percent}, so true with more than {rest}.':
    'Crees que la afirmación es falsa con menos de {percent}, es decir, verdadera con más de {rest}.',
  '{what} and a {percent} spinner could not be told apart.':
    'No se pudo distinguir entre {what} y una ruleta con {percent}.',
  '{what} and a {percent} ball draw could not be told apart.':
    'No se pudo distinguir entre {what} y un sorteo con {percent}.',
  'You could not tell {what} and a {percent} spinner apart.':
    'No has podido distinguir entre {what} y una ruleta con {percent}.',
  'You could not tell {what} and a {percent} ball draw apart.':
    'No has podido distinguir entre {what} y un sorteo con {percent}.',
  'Which is more likely: {a} or {b}?': '¿Qué es más probable: {a} o {b}?',
  'You think {a} is more likely than {b}.': 'Crees que {a} es más probable que {b}.',
  'You put neither above the other, so no order between {a} and {b} was recorded.':
    'No has puesto ninguna por encima de la otra, así que no se anotó un orden entre {a} y {b}.',
  'the result being one of {names}': 'un resultado entre {names}',
  'The range your answers on {what} alone give: {band}.':
    'El rango que dan solo tus respuestas sobre {what}: {band}.',
  'You think {what} is more likely than {percent}.':
    'Crees que {what} es más probable que {percent}.',
  'You think {what} is less likely than {percent}.':
    'Crees que {what} es menos probable que {percent}.',

  // Sharing, and on to a wager
  'The result changed since you copied this link. Copy it again.':
    'El resultado ha cambiado desde que copiaste este enlace. Cópialo otra vez.',
  'Invite link copied': 'Enlace de invitación copiado',
  'Result link copied': 'Enlace del resultado copiado',
  'Could not copy automatically. Copy the link below.':
    'No se pudo copiar automáticamente. Copia el enlace de abajo.',
  'An invite lets a friend put their own number on the same claim, without seeing yours.':
    'Con una invitación, otra persona pone su propio número a la misma afirmación, sin ver el tuyo.',
  'The result link also carries your answers. Both links contain the claim itself.':
    'El enlace del resultado también contiene tus respuestas. Los dos enlaces contienen la propia afirmación.',
  'The link contains the claim and the outcomes, not your answers.':
    'El enlace contiene la afirmación y las opciones, no tus respuestas.',
  'Copy invite link': 'Copiar enlace de invitación',
  'Copy result link': 'Copiar enlace del resultado',
  'Invite link': 'Enlace de invitación',
  'Result link': 'Enlace del resultado',
  'Bet on this': 'Apostar sobre esto',
  'Save or bet on this': 'Guardar o apostar sobre esto',
  'your own numbers from elicitation; the ranges your answers gave: {ranges}':
    'tus propios números de «¿Cuánta seguridad tienes?»; los rangos de tus respuestas: {ranges}',
  'your own numbers from elicitation': 'tus propios números de «¿Cuánta seguridad tienes?»',
  '{band} from elicitation': '{band} de «¿Cuánta seguridad tienes?»',
} as const

export default elicit
