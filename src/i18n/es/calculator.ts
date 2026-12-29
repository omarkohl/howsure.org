/** The wager calculator with its FAQ, and the stakes */
const calculator = {
  Yes: 'Sí',
  No: 'No',
  '{trimmedClaim} – Wager Calculator': '{trimmedClaim} – Calculadora de apuestas',
  'URL copied to clipboard': 'URL copiada al portapapeles',
  'Could not copy automatically. Copy the URL from the address bar.':
    'No se pudo copiar automáticamente. Copia la URL de la barra de direcciones.',
  'What are you betting on?': '¿Sobre qué apuestan?',
  'Details {part}': 'Detalles {part}',
  '(Optional)': '(opcional)',
  'Add resolution criteria or context...': 'Añade cuándo se cumple, o más contexto...',
  Stakes: 'En juego',
  'Participants & Max Bets': 'Participantes y apuestas máximas',
  Outcomes: 'Opciones',
  Resolution: 'Resultado',
  'Reset Form?': '¿Vaciar el formulario?',
  'This will clear all your data and return the form to its default state. This action cannot be undone.':
    'Se borran todos tus datos y el formulario vuelve a su estado inicial. No se puede deshacer.',
  Reset: 'Vaciar',
  'Open FAQ ({position})': 'Abrir las preguntas frecuentes ({position})',
  FAQ: 'Preguntas',
  'Reset form ({position})': 'Vaciar el formulario ({position})',
  'Share wager ({position})': 'Compartir la apuesta ({position})',
  Share: 'Compartir',
  top: 'arriba',
  bottom: 'abajo',
  Confirm: 'Confirmar',
  Cancel: 'Cancelar',
  Delete: 'Borrar',
  'Frequently Asked Questions': 'Preguntas frecuentes',
  'Close help dialog': 'Cerrar la ayuda',
  'Copy link to this question': 'Copiar el enlace a esta pregunta',
  'Copied!': '¡Copiado!',
  'Link copied to clipboard': 'Enlace copiado al portapapeles',
  'Click to edit': 'Haz clic para editar',

  'this outcome': 'esta opción',
  outcome: 'opción',
  'Outcome label': 'Nombre de la opción',
  'Outcome {index}': 'Opción {index}',
  'Remove {label}': 'Quitar {label}',
  'Add Outcome': 'Añadir opción',
  'Delete Outcome?': '¿Borrar la opción?',
  'Are you sure you want to delete "{label}"? This will remove all predictions for this outcome.':
    '¿Seguro que quieres borrar «{label}»? Se borran todas las predicciones para esta opción.',
  'this participant': 'esta persona',
  participant: 'persona',
  'Participant name': 'Nombre de la persona',
  'Max bet for {name}': 'Apuesta máxima de {name}',
  "Use {name}'s max bet for everyone": 'Usar la apuesta máxima de {name} para todos',
  'Use this max bet for everyone': 'Usar esta apuesta máxima para todos',
  'Remove {name}': 'Quitar a {name}',
  'Enter the most each person is willing to lose. The lowest max bet is the amount everyone plays for.':
    'Escribe lo máximo que cada persona está dispuesta a perder. Todos juegan por la apuesta máxima más baja.',
  'Add Participant': 'Añadir persona',
  'Delete Participant?': '¿Borrar a esta persona?',
  'Are you sure you want to delete {name}? This will remove all their predictions.':
    '¿Seguro que quieres borrar a {name}? Se borran todas sus predicciones.',
  '{whose} probability for {label}': '{whose}: probabilidad de {label}',
  'Total:': 'Total:',
  'Probabilities must sum to 100%': 'Las probabilidades deben sumar 100 %',
  Normalize: 'Normalizar',

  'This participant': 'Esta persona',
  'Unnamed participant': 'Persona sin nombre',
  Participant: 'Persona',
  Outcome: 'Opción',
  'Brier scoring rewards honesty: the expected payout is highest when you report exactly what you believe. This experiment takes the probabilities entered above as the participant\'s true beliefs and lets you try a "strategic" deviation here, without changing the wager: slide the reported probability away from the belief and watch the expected payout drop. The other outcomes are scaled so the total stays at 100%.':
    'La puntuación de Brier premia la honestidad: el pago esperado es más alto cuando dices exactamente lo que crees. Este experimento toma las probabilidades de arriba como lo que la persona cree de verdad, y aquí puedes probar una desviación «estratégica» sin cambiar la apuesta: aleja la probabilidad indicada de la convicción y mira cómo baja el pago esperado. Las demás opciones se ajustan para que el total siga en 100 %.',
  'Reported probability for {part}: {part2} {part3}':
    'Probabilidad indicada para {part}: {part2} {part3}',
  '(true belief: {belief}%)': '(convicción real: {belief} %)',
  'Expected payout for {name}: {part}. That is the best possible, because it is the honest belief.':
    'Pago esperado para {name}: {part}. Es el mejor posible, porque es la convicción honesta.',
  'Expected payout for {name}: {part} instead of {part2} when honest, so {signed}.':
    'Pago esperado para {name}: {part} en lugar de {part2} con honestidad, es decir, {signed}.',
  'a hair less (under 0.01)': 'una pizca menos (menos de 0,01)',
  '{part} less': '{part} menos',

  'Preview payouts for each outcome': 'Ver los pagos con cada opción',
  "To preview payouts, every participant's probabilities need to add up to 100% ({name}).":
    'Para ver los pagos, las probabilidades de cada persona deben sumar 100 % ({name}).',
  'To preview payouts, give every participant a max bet above 0. The amount in play is the lowest max bet.':
    'Para ver los pagos, cada persona necesita una apuesta máxima mayor que 0. Se juega por la más baja.',
  'Add at least two participants and one outcome to preview payouts.':
    'Añade al menos dos personas y una opción para ver los pagos.',
  'Net payout for each participant, depending on how the wager resolves:':
    'Lo que gana o pierde cada persona, según el resultado de la apuesta:',
  "By their own probabilities: each outcome's payout times how likely they think it is, added up":
    'Según sus propias probabilidades: el pago de cada opción por lo probable que la considera, todo sumado',
  Expected: 'Esperado',
  "{label} is what each participant should expect on average, going by their own probabilities: each outcome's payout multiplied by how likely they think it is, added up. Everyone who reports their honest belief expects to come out ahead. Who actually does depends on what happens.{link}":
    '{label} es lo que cada persona puede esperar de media, según sus propias probabilidades: el pago de cada opción multiplicado por lo probable que la considera, todo sumado. Quien dice honestamente lo que cree espera salir ganando. Quién gana de verdad depende de lo que pase.{link}',
  'More about expected value': 'Más sobre el valor esperado',
  'Hide calculation': 'Ocultar el cálculo',
  'Show calculation': 'Mostrar el cálculo',
  'Why report honestly?': '¿Por qué ser honesto?',
  'Expected payout = Σ probability × payout, over every outcome. Amounts in {symbol}.':
    'Pago esperado = Σ probabilidad × pago, para todas las opciones. Cantidades en {symbol}.',

  Unknown: 'Desconocido',
  Unresolved: 'Sin resolver',
  'Error:': 'Error:',
  'Warning:': 'Aviso:',
  '{label} Probabilities do not add up to 100% for:':
    '{label} Las probabilidades no suman 100 % para:',
  'Please ensure all predictions sum to exactly 100% before resolving.':
    'Todas las predicciones deben sumar exactamente 100 % antes de poner el resultado.',
  '{label} The max bet is 0 for {names}. Payouts may not be meaningful.':
    '{label} La apuesta máxima de {names} es 0. Puede que los pagos no tengan sentido.',
  '(occurred)': '(ocurrió)',
  Sum: 'Suma',
  "Others' average:": 'Media de los demás:',
  'Payout:': 'Pago:',
  '(nudged so that all payouts sum to zero)': '(ajustado para que todos los pagos sumen cero)',
  "Brier score = Σ (probability − actual)², where actual is 1 for the outcome that occurred and 0 for every other outcome. Payout = amount in play × (others' average − own score) / 2. Amount in play: {amount}. Intermediate values are shown with up to four decimals.":
    'Puntuación de Brier = Σ (probabilidad − real)², donde real es 1 para la opción que ocurrió y 0 para todas las demás. Pago = cantidad en juego × (media de los demás − puntuación propia) / 2. Cantidad en juego: {amount}. Los valores intermedios se muestran con un máximo de cuatro decimales.',
  'Payout Summary': 'Resumen de pagos',
  'All participants have identical predictions. Therefore, all payouts are zero.':
    'Todas las predicciones son idénticas. Por eso todos los pagos son cero.',
  'Amount in play:': 'Cantidad en juego:',
  '(the lowest max bet)': '(la apuesta máxima más baja)',
  'Net Payouts': 'Ganancias y pérdidas',
  'Lower is better: 0 is a perfect prediction, 2 the worst possible':
    'Cuanto más bajo, mejor: 0 es una predicción perfecta, 2 la peor posible',
  'Brier score': 'Puntuación de Brier',
  Payout: 'Pago',
  'Simplified Settlements': 'Quién paga a quién',
  '{part} owes {part2} {part3}': '{part} debe a {part2} {part3}',
  'See the FAQ to understand {link}.': 'En las preguntas frecuentes se explica {link}.',
  'how these numbers are calculated': 'cómo se calculan estos números',
  'Error calculating payouts. Please check your inputs.':
    'Error al calcular los pagos. Comprueba lo que has escrito.',

  'Stakes:': 'En juego:',
  'Select stakes...': 'Elige lo que está en juego...',
  'Select Stakes': 'Elegir lo que está en juego',
  'Search...': 'Buscar...',
  'No options found.': 'No se ha encontrado nada.',
  'Non-monetary': 'Sin dinero',
  Currencies: 'Monedas',
  '{amount} (from {exact})': '{amount} (de {exact})',

  // Names of the stakes
  Cookies: 'Galletas',
  cookie: 'galleta',
  cookies: 'galletas',
  Hugs: 'Abrazos',
  hug: 'abrazo',
  hugs: 'abrazos',
  'I was wrong': 'Me equivoqué',
  "'I was wrong' admission": '«me equivoqué»',
  "'I was wrong' admissions": '«me equivoqué»',
  Other: 'Otra cosa',
  unit: 'unidad',
  units: 'unidades',
  'Loser admits they were wrong': 'Quien pierde admite que se equivocó',
  'Specify in details field': 'Explícalo en los detalles',
  'UAE Dirham': 'Dírham de los EAU',
  'Australian Dollar': 'Dólar australiano',
  'Brazilian Real': 'Real brasileño',
  'Canadian Dollar': 'Dólar canadiense',
  'Swiss Franc': 'Franco suizo',
  'Chilean Peso': 'Peso chileno',
  'Chinese Yuan': 'Yuan chino',
  'Czech Koruna': 'Corona checa',
  'Danish Krone': 'Corona danesa',
  Euro: 'Euro',
  'British Pound': 'Libra esterlina',
  'Hong Kong Dollar': 'Dólar de Hong Kong',
  'Hungarian Forint': 'Forinto húngaro',
  'Indonesian Rupiah': 'Rupia indonesia',
  'Israeli Shekel': 'Séquel israelí',
  'Indian Rupee': 'Rupia india',
  'Japanese Yen': 'Yen japonés',
  'South Korean Won': 'Won surcoreano',
  'Mexican Peso': 'Peso mexicano',
  'Norwegian Krone': 'Corona noruega',
  'New Zealand Dollar': 'Dólar neozelandés',
  'Polish Zloty': 'Esloti polaco',
  'Saudi Riyal': 'Rial saudí',
  'Swedish Krona': 'Corona sueca',
  'Singapore Dollar': 'Dólar de Singapur',
  'Thai Baht': 'Baht tailandés',
  'Turkish Lira': 'Lira turca',
  'Taiwan Dollar': 'Dólar taiwanés',
  'US Dollar': 'Dólar estadounidense',
  'South African Rand': 'Rand sudafricano',

  // The FAQ
  here: 'aquí',
  'Why use this app instead of simple 1:1 odds?':
    '¿Por qué usar esta aplicación y no una simple apuesta 1:1?',
  'Simple 1:1 odds betting (e.g., "loser pays winner $10") only works well for binary outcomes with two participants who strongly disagree. This app handles nuanced situations: multiple participants and outcomes, close predictions (like 60% vs 80% chance of rain), and ensures fair payouts through a proper scoring rule. This means honestly reporting your true belief maximizes your expected payout—no need to exaggerate or hedge your predictions.':
    'Una simple apuesta 1:1 (por ejemplo, «quien pierde paga 10 $») solo funciona bien con dos opciones y dos personas que piensan muy distinto. Esta aplicación también sirve para casos con matices: varias personas y opciones, o predicciones cercanas (como un 60 % y un 80 % de probabilidad de lluvia). Una regla de puntuación adecuada hace que los pagos sean justos. Es decir: tu pago esperado es más alto si dices honestamente lo que crees, sin exagerar ni cubrirte.',
  'Why should I bet on my beliefs?': '¿Por qué debería apostar por lo que creo?',
  "Talk is cheap. People often make confident claims not as a true expression of what they believe, but to impress others with their certainty. When being wrong costs nothing, there's little incentive to think carefully before speaking.":
    'Hablar es fácil. A menudo la gente afirma algo con seguridad no porque lo crea de verdad, sino para impresionar. Cuando equivocarse no cuesta nada, hay pocos motivos para pensar bien antes de hablar.',
  'Putting something at stake—even something small like cookies or bragging rights—encourages more honest and calibrated predictions. It helps us as individuals (and as a society) evolve toward thinking and saying more true things. As the saying goes: "Betting is a tax on bullshit."':
    'Poner algo en juego, aunque sea algo pequeño como galletas o el orgullo, lleva a predicciones más honestas y mejor calibradas. Nos ayuda, a cada persona y a la sociedad, a pensar y decir más cosas ciertas. Como suele decirse: «Apostar es un impuesto a las tonterías».',
  'Are you promoting gambling? No.': '¿Fomentan los juegos de azar? No.',
  "Gambling addiction is something that can destroy lives and is therefore nothing we want to encourage! If you may have a compulsive gambling habit please do not use this app. The purpose of Wager Calculator is accountability: helping people reflect on the confidence behind their claims and predictions. When there's even a small stake involved, people tend to moderate outlandish predictions and think more carefully about what they actually believe.":
    'La adicción al juego puede destruir vidas, y no queremos fomentarla de ninguna manera. Si puede que tengas un problema con el juego, no uses esta aplicación. El objetivo de la calculadora de apuestas es la responsabilidad: ayudar a la gente a pensar en la seguridad con la que afirma y predice algo. Cuando hay algo en juego, aunque sea pequeño, se moderan las predicciones exageradas y se piensa mejor en lo que se cree de verdad.',
  'That being said, you don\'t have to bet money. This app supports stakes like "cookies," "hugs," or "I was wrong" (meaning the loser must tell the winner "I was wrong!" several times). You can even specify something custom using "other" and explain it in the wager details.':
    'Dicho esto, no tienes que apostar dinero. También se puede jugar por «galletas», «abrazos» o «me equivoqué» (quien pierde tiene que decir varias veces a quien gana: «¡Me equivoqué!»). Incluso puedes elegir «Otra cosa» y explicarla en los detalles de la apuesta.',
  'Do I have to bet money? No.': '¿Tengo que apostar dinero? No.',
  'No, you don\'t have to bet money. This app supports stakes like "cookies," "hugs," or "I was wrong" (meaning the loser must tell the winner "I was wrong!" several times). You can even specify something custom using "other" and explain it in the wager details.':
    'No, no tienes que apostar dinero. También se puede jugar por «galletas», «abrazos» o «me equivoqué» (quien pierde tiene que decir varias veces a quien gana: «¡Me equivoqué!»). Incluso puedes elegir «Otra cosa» y explicarla en los detalles de la apuesta.',
  'Why use Brier scoring?': '¿Por qué la puntuación de Brier?',
  'Brier scoring is a "proper scoring rule," meaning participants maximize their expected payout by reporting their true beliefs. They will always perform worse if they make a prediction that does not match their real belief. This makes wagers fair and incentivizes honesty. Note that we use the original definition by Brier (with results between 0 and 2) because it\'s suitable for multi-categorical oucomes whereas the most well known definition (with results between 0 and 1) is only applicable to binary outcomes. You can read more about scoring rules {link}.':
    'La puntuación de Brier es una «regla de puntuación propia»: el pago esperado de cada persona es más alto cuando dice lo que cree de verdad. Con una predicción que no corresponde a lo que cree, siempre espera menos. Eso hace justas las apuestas y premia la honestidad. Usamos la definición original de Brier (con resultados entre 0 y 2), porque sirve para más de dos opciones. La definición más conocida (con resultados entre 0 y 1) solo sirve para dos. Puedes leer más sobre reglas de puntuación {link}.',
  'What if we all predict the same thing?': '¿Y si todos predecimos lo mismo?',
  'If all participants have identical predictions, everyone gets the same Brier score. Since payouts are based on differences in scores, all payouts will be zero.':
    'Si todas las predicciones son idénticas, todos obtienen la misma puntuación de Brier. Como los pagos dependen de las diferencias entre puntuaciones, todos los pagos son cero.',
  'What happens if different participants choose different maximum bets?':
    '¿Qué pasa si las personas eligen apuestas máximas distintas?',
  "The amount used will be the minimum of all participants' maximum bets. If Alice bets up to $10, Bob up to $15, and Carol up to $20, the maximum amount any player could lose is $10. There are no automatic side bets between different players.":
    'Vale la más baja de las apuestas máximas. Si Alice apuesta hasta 10 $, Bob hasta 15 $ y Carol hasta 20 $, nadie puede perder más de 10 $. No hay apuestas adicionales automáticas entre algunas de las personas.',
  'Why do my probabilities need to sum to 100%?': '¿Por qué mis probabilidades deben sumar 100 %?',
  'Probabilities represent your belief about which outcome will occur. Since exactly one outcome must occur, your probabilities must sum to 100%. The outcomes must be exhaustive (i.e. cover all possibilities) and mutually exclusive (i.e. only one of them resolves as true). If in doubt you can always add one outcome "Other" for results you did not anticipate.':
    'Las probabilidades dicen qué opción crees que ocurrirá. Como ocurre exactamente una, deben sumar 100 %. Las opciones deben cubrir todas las posibilidades y excluirse entre sí (es decir, solo una resulta cierta). En caso de duda, siempre puedes añadir la opción «Otra cosa» para resultados que no habías previsto.',
  'How are settlements simplified?': '¿Cómo se simplifican los pagos?',
  "After calculating payouts, the app minimizes the number of transactions needed to achieve everyone's net payout. For example, if Alice owes Bob $5 and Bob owes Carol $5, the app simplifies it to Alice pays Carol $5 directly.":
    'Después de calcular los pagos, la aplicación busca el menor número de transferencias. Por ejemplo, si Alice debe 5 $ a Bob y Bob debe 5 $ a Carol, Alice paga los 5 $ directamente a Carol.',
  'Can I bet on more than two outcomes?': '¿Puedo apostar sobre más de dos opciones?',
  'Yes! Brier scoring works for any number of mutually exclusive outcomes. Add up to 8 outcomes using the "Add Outcome" button.':
    '¡Sí! La puntuación de Brier funciona con cualquier número de opciones que se excluyan entre sí. Añade hasta 8 con el botón «Añadir opción».',
  '“Make ranges…” below the outcomes writes them for you, from the boundaries, and also for years, months and days. For the score, their order does not matter: a near miss counts like a far one.':
    '«Crear rangos…», debajo de las opciones, las escribe por ti a partir de los límites, también para años, meses y días. Para la puntuación no importa su orden: fallar por poco cuenta igual que fallar por mucho.',
  'Make ranges…': 'Crear rangos…',
  'Make ranges': 'Crear rangos',
  'What are the ranges about?': '¿De qué son los rangos?',
  Numbers: 'Números',
  Years: 'Años',
  Months: 'Meses',
  Days: 'Días',
  Boundaries: 'Límites',
  'Boundary {n}': 'Límite {n}',
  'With each of these days, a new range starts.':
    'Con cada uno de estos días empieza un rango nuevo.',
  'With a space between them, such as {example}': 'Separados por un espacio, como {example}',
  'Unit of the number': 'Unidad del número',
  'Such as °C or km': 'Como °C o km',
  'Perhaps it never happens': 'Quizás no pase nunca',
  'For the score, the order of the ranges does not matter: a near miss counts like a far one.':
    'Para la puntuación no importa el orden de los rangos: fallar por poco cuenta igual que fallar por mucho.',
  'This replaces the present outcomes and their numbers.':
    'Esto reemplaza las opciones actuales y sus números.',
  'Use these outcomes': 'Usar estas opciones',
  'Enter at least one boundary.': 'Escribe al menos un límite.',
  '“{text}” is a whole range. Type only the boundaries, with a space between them.':
    '«{text}» es un rango completo. Escribe solo los límites, separados por un espacio.',
  '“{text}” is not a number.': '«{text}» no es un número.',
  '“{text}” is not a year.': '«{text}» no es un año.',
  '“{text}” is not a month.': '«{text}» no es un mes.',
  'This day does not exist.': 'Este día no existe.',
  'These are {n} outcomes, and there can be at most {most}.':
    'Son {n} opciones, y puede haber como máximo {most}.',
  'before {x}': 'antes de {x}',
  '{from} to {to}': 'de {from} a {to}',
  '{x} or later': '{x} o más tarde',
  never: 'nunca',
  'Can I wager on continuous values like temperature or a number?':
    '¿Puedo apostar sobre valores continuos, como una temperatura o un número?',
  'Yes, by dividing the range into buckets.': 'Sí, dividiéndolos en rangos.',
  '{label} You and a friend disagree on how long a meeting will run. Create these outcomes: "Under 30 minutes," "30-45 minutes," "45-60 minutes," and "Over 60 minutes." Each person assigns probabilities (e.g., you might predict 10% / 40% / 35% / 15%). When the meeting ends at 52 minutes, the "45-60 minutes" outcome wins and payouts are calculated normally.':
    '{label} Tú y otra persona no están de acuerdo en cuánto durará una reunión. Crean estas opciones: «Menos de 30 minutos», «30-45 minutos», «45-60 minutos» y «Más de 60 minutos». Cada persona reparte sus probabilidades (por ejemplo, 10 % / 40 % / 35 % / 15 %). Si la reunión termina a los 52 minutos, gana «45-60 minutos», y los pagos se calculan como siempre.',
  'Example:': 'Ejemplo:',
  'This approach works for any continuous value—just pick bucket boundaries that capture meaningful distinctions for your wager.':
    'Esto funciona con cualquier valor continuo: solo hay que elegir límites que sean importantes para la apuesta.',
  "We're considering adding direct support for probability distributions as input. If you'd like this feature, please vote or comment {link}.":
    'Estamos pensando en admitir directamente distribuciones de probabilidad. Si te interesa, vota o comenta {link}.',
  '(Technical) Should I always report my true belief?':
    '(Técnico) ¿Debería decir siempre lo que creo de verdad?',
  'This is a technical corner case unlikely to affect most users. The short answer: yes, report your true belief—especially if participants decide on their predictions and stakes independently.':
    'Este es un caso especial técnico que casi no afecta a nadie. La respuesta corta: sí, di lo que crees de verdad, sobre todo si cada persona decide sus predicciones y su apuesta por separado.',
  'Brier scoring maximizes your {word} (EV) when you report honestly. However, EV maximization assumes you value each dollar equally—whether it\'s your first or your thousandth. In reality, losing $1,000 often hurts more than winning $1,000 feels good. Economists call this "diminishing marginal utility of money."':
    'Con la puntuación de Brier, tu {word} es más alto cuando dices honestamente lo que crees. Pero eso supone que cada dólar vale lo mismo para ti, sea el primero o el que hace mil. En realidad, perder 1000 $ suele doler más de lo que alegra ganar 1000 $. En economía se llama «utilidad marginal decreciente del dinero».',
  'expected value': 'valor esperado',
  'If all these conditions apply, you might rationally deviate from your true belief:':
    'Si se cumplen todas estas condiciones, puede ser racional desviarte de lo que crees:',
  "You see your opponent's probabilities and max stake before submitting yours":
    'Ves las probabilidades y la apuesta máxima de la otra persona antes de indicar las tuyas',
  "Your opponent won't adjust after seeing your submission":
    'La otra persona no cambia nada después de ver las tuyas',
  'Their max stake exceeds your financial comfort zone':
    'Su apuesta máxima es más alta de lo que te resulta cómodo',
  'Avoiding large losses matters more to you than maximizing EV':
    'Evitar grandes pérdidas te importa más que el mayor valor esperado',
  "In such cases, you could increase your stated max stake while slightly shifting your probability toward your opponent's—this caps your maximum loss while potentially increasing EV compared to a lower stake at your true belief. For more technical details, see {link}.":
    'En ese caso podrías subir tu apuesta máxima y acercar un poco tu probabilidad a la de la otra persona. Eso limita tu pérdida y puede dar un valor esperado más alto que una apuesta menor con lo que crees de verdad. Más detalles técnicos en {link}.',
  'this post': 'este artículo (en inglés)',
  'How to avoid this issue:': 'Cómo evitar este problema:',
  '{label} We recommend this anyway to avoid gambling issues. When stakes are small (or things like cookies/bragging rights), the marginal utility concern disappears.':
    '{label} Lo recomendamos de todos modos, para evitar problemas con el juego. Si se juega por poco (o por galletas o el orgullo), este problema desaparece.',
  'Keep stakes small or non-monetary.': 'Apuesten poco, o algo que no sea dinero.',
  '{label} Make all participants commit to predictions and stakes independently before revealing them. This removes the information asymmetry that enables the exploit.{__ACCOUNTS__}':
    '{label} Todas las personas fijan sus predicciones y su apuesta por separado antes de mostrarlas. Así nadie sabe más que los demás, y el truco no funciona.{__ACCOUNTS__}',
  'Commit to predictions independently.': 'Decidan por separado.',
  'If you invite the others to a wager with your account, nobody sees the numbers of the others before it starts.':
    'Si invitas a los demás a una apuesta con tu cuenta, nadie ve los números de los demás antes del inicio.',
  'Why are payouts different for different resolutions? Is that fair?':
    '¿Por qué los pagos son distintos según el resultado? ¿Es justo?',
  "This is exactly how Brier scoring works—and it's what makes it fair. Your payout depends on how accurate your prediction was relative to other participants, not on which outcome occurs.":
    'Así funciona exactamente la puntuación de Brier, y por eso es justa. Tu pago depende de lo precisa que fue tu predicción en comparación con las demás, no de qué opción ocurre.',
  "If you assigned a high probability to an outcome that actually happened, your Brier score will be low (good). If you assigned low probability to what happened, your score will be high (bad). The difference between your score and everyone else's average determines your payout.":
    'Si diste una probabilidad alta a lo que ocurrió, tu puntuación de Brier es baja (bien). Si le diste una probabilidad baja, es alta (mal). La diferencia entre tu puntuación y la media de los demás decide tu pago.',
  'This means different resolutions produce different payouts because they reward different predictions. If Alice predicted 80% for outcome A and Bob predicted 40%, one of them will be proven more accurate when we see which outcome occurs—and the payouts reflect that.':
    'Resultados distintos dan pagos distintos, porque premian predicciones distintas. Si Alice dijo 80 % para la opción A y Bob 40 %, el resultado muestra quién fue más preciso, y los pagos lo reflejan.',
  'Note that every participant has a positive expected value by their own beliefs. Multiply the probability a participant assigns to each outcome by what they win or lose on that resolution, add it all up, and the result is never negative. With two participants it is even the same amount for both. That\'s why it\'s fair. Use "Preview payouts for each outcome" under Resolution to see this for your own wager.':
    'Según lo que cree, cada persona tiene un valor esperado positivo. Multiplica la probabilidad que una persona da a cada opción por lo que gana o pierde con ella, súmalo todo, y el resultado nunca es negativo. Con dos personas es incluso la misma cantidad para ambas. Por eso es justo. «Ver los pagos con cada opción», en «Resultado», lo muestra para tu propia apuesta.',
  'What is expected value (EV)?': '¿Qué es el valor esperado?',
  'Expected value is what you would win or lose on average if the wager were repeated many times. Take each possible resolution, multiply your payout for it by how likely you think it is, and add everything up.':
    'El valor esperado es lo que ganarías o perderías de media si la apuesta se repitiera muchas veces. Para cada resultado posible, multiplica tu pago por lo probable que lo consideras, y súmalo todo.',
  '{label} Alice says 70% Yes and Bob says 40% Yes, with $10 in play. If Yes happens Alice wins $2.70, if No happens she loses $3.30. Her expected value is 0.7 × 2.70 + 0.3 × (−3.30) = +$0.90. Bob, by his own probabilities, also expects +$0.90: 0.4 × (−2.70) + 0.6 × 3.30.':
    '{label} Alice dice 70 % para «Sí» y Bob 40 %, con 10 $ en juego. Si es «Sí», Alice gana 2,70 $; si es «No», pierde 3,30 $. Su valor esperado es 0,7 × 2,70 + 0,3 × (−3,30) = +0,90 $. Bob, según sus propias probabilidades, también espera +0,90 $: 0,4 × (−2,70) + 0,6 × 3,30.',
  "Both can expect to come out ahead at the same time because expected value is computed from each person's {word} beliefs. Only one of them is actually closer to the truth, and that person will tend to win.":
    'Las dos personas pueden esperar salir ganando al mismo tiempo, porque el valor esperado se calcula con las convicciones {word} de cada una. Solo una está más cerca de la verdad, y esa tenderá a ganar.',
  own: 'propias',
  'Brier scoring is designed so that your expected value is highest when you report exactly what you believe. Any other report lowers it by (amount in play / 2) × the squared distance between your report and your belief. Use "Preview payouts for each outcome" under Resolution to see the expected values for your wager and to try shading a prediction.':
    'La puntuación de Brier está hecha para que tu valor esperado sea más alto cuando dices exactamente lo que crees. Cualquier otra respuesta lo reduce en (cantidad en juego / 2) × el cuadrado de la distancia entre lo que dices y lo que crees. «Ver los pagos con cada opción», en «Resultado», muestra los valores esperados de tu apuesta, y ahí puedes probar a desviar una predicción.',
  'How can everyone expect to win at the same time?':
    '¿Cómo pueden esperar ganar todos al mismo tiempo?',
  'They can all be right—about their expected value! Expected value is calculated based on {word}, not on some objective "true" probability.':
    'Todos pueden tener razón… sobre su valor esperado. Se calcula con {word}, no con una probabilidad objetiva «verdadera».',
  'your own beliefs': 'tus propias convicciones',
  "If you believe there's a 60% chance of rain and I believe there's an 80% chance, we're both acting rationally based on our different information or interpretations. If you think your 60% prediction is incorrect then fix it, either increase or decrease it! Everyone who reports their honest belief has a positive EV (expected value); with two participants it is even the same amount for both. This doesn't mean everyone is equally correct—it means everyone is equally incentivized to be honest.":
    'Si tú crees que la probabilidad de lluvia es del 60 % y yo creo que es del 80 %, los dos actuamos racionalmente según lo que sabemos o cómo lo interpretamos. Si crees que tu 60 % no es correcto, cámbialo, hacia arriba o hacia abajo. Quien dice honestamente lo que cree tiene un valor esperado positivo; con dos personas es incluso igual para ambas. Eso no significa que todos tengan la misma razón, sino que la honestidad conviene a todos por igual.',
  "After the outcome is revealed, we'll see whose prediction was actually better. The person who was more accurate gets paid, but beforehand, everyone expects to come out ahead by their own lights.":
    'Cuando se conoce el resultado, vemos qué predicción fue mejor. La persona más precisa cobra, pero antes todos esperan, desde su punto de vista, salir ganando.',
  'How can you assign a probability to a single event?':
    '¿Cómo se puede dar una probabilidad a algo que pasa una sola vez?',
  'Probability here represents your confidence or degree of belief, not a frequency. When you say "40% chance Tom wins the election," you\'re expressing your uncertainty given the information you have.':
    'Aquí, la probabilidad representa tu seguridad o grado de convicción, no una frecuencia. Cuando dices «Tom gana las elecciones con un 40 %», expresas tu incertidumbre con la información que tienes.',
  "Think of it this way: if you take all your wagers where you assign 40% probability then you expect to win 40% of those wagers. Or more practically: saying 40% means you'd consider it roughly fair if someone offered you 3:2 odds ($2 bet pays $5 total if Tom wins the election).":
    'Míralo así: si tomas todas tus apuestas en las que dices 40 %, esperas ganar el 40 % de ellas. O de forma más práctica: decir 40 % significa que te parecería más o menos justa una cuota de 3:2 (con 2 $ apostados cobras 5 $ en total si Tom gana las elecciones).',
  'Probabilities aren\'t just for repeatable events like coin flips. They\'re a useful way to quantify uncertainty about anything—elections, one-time negotiations, whether your friend will arrive on time. Being precise about your uncertainty (40% rather than "maybe") helps you think more clearly and makes your predictions falsifiable.':
    'Las probabilidades no son solo para cosas que se repiten, como lanzar una moneda. Sirven para expresar la incertidumbre sobre cualquier cosa: unas elecciones, una negociación única, si alguien llegará a tiempo. Ser preciso con tu incertidumbre (40 % en lugar de «quizás») te ayuda a pensar con más claridad y permite comprobar tus predicciones.',
  "This interpretation of probability is called {part} probability. It can be applied to anything, even situations where for many people {part2} probability seems more intuitive, like the probability of gettings heads on the flip of a fair coin. The probability is 50% both because it's the proportion of heads that will turn up in the long run and because it's the strength of your belief that the next flip will turn up heads.":
    'Esta interpretación se llama probabilidad {part}. Se puede aplicar a todo, también cuando a mucha gente la probabilidad {part2} le parece más intuitiva, como al lanzar una moneda. La probabilidad de cara es del 50 % tanto porque a la larga sale cara la mitad de las veces como porque esa es la fuerza de tu convicción de que saldrá cara la próxima vez.',
  Bayesian: 'bayesiana',
  Frequentist: 'frecuentista',
  'Is my data stored on the server?': '¿Se guardan mis datos en el servidor?',
  'Is my data stored on the server? No.': '¿Se guardan mis datos en el servidor? No.',
  'Only what you save in an account, see {link}. Everything else stays in your browser. When you share a wager, all the data is encoded in the URL itself.':
    'Solo lo que guardas en una cuenta, mira {link}. Todo lo demás se queda en tu navegador. Cuando compartes una apuesta, todos los datos están en la propia URL.',
  'No data is stored on any server. All calculations happen in your browser. When you share a wager, all the data is encoded in the URL itself.':
    'No se guarda nada en ningún servidor. Todo se calcula en tu navegador. Cuando compartes una apuesta, todos los datos están en la propia URL.',
  'How does sharing work?': '¿Cómo funciona compartir?',
  "All data is compressed and stored in the URL anchor (the part after #), which never leaves your browser or gets sent to any server. When you share the URL (e.g. via a messenger app), others see exactly what you see. If they make changes, they'll have a new URL to share back with you—nothing is synced automatically{__ACCOUNTS__}":
    'Todos los datos están comprimidos en la última parte de la URL (después de #), que nunca sale de tu navegador hacia ningún servidor. Cuando compartes la URL (por ejemplo, en un chat), los demás ven exactamente lo que ves tú. Si cambian algo, tienen una URL nueva que pueden enviarte: nada se sincroniza automáticamente{__ACCOUNTS__}',
  '. With an account, you can invite the others to a wager instead: then all of you see the same.':
    '. Con una cuenta, en cambio, puedes invitar a los demás a una apuesta: entonces todos ven lo mismo.',
  "since there's no server storage.": ', porque no se guarda nada en un servidor.',
  'How exactly is everything calculated?': '¿Cómo se calcula todo exactamente?',
  'Brier scoring is a proper scoring rule that incentivizes honest probability assessments. Lower scores mean "better prediction" (0 = perfect, 2 = worst possible). Note that we use the original definition by Brier (with results between 0 and 2) because it\'s suitable for multi-categorical oucomes whereas the most well known definition (with results between 0 and 1) is only applicable to binary outcomes. You can read more about scoring rules {link}.':
    'La puntuación de Brier es una regla de puntuación propia que premia las probabilidades honestas. Una puntuación más baja significa una mejor predicción (0 = perfecta, 2 = la peor posible). Usamos la definición original de Brier (con resultados entre 0 y 2), porque sirve para más de dos opciones. La definición más conocida (con resultados entre 0 y 1) solo sirve para dos. Puedes leer más sobre reglas de puntuación {link}.',
  'The Formula': 'La fórmula',
  'For each participant, we calculate their Brier score:':
    'Para cada persona calculamos la puntuación de Brier:',
  '{label} = number of instances (always 1 for a single wager)':
    '{label} = número de casos (siempre 1 en una sola apuesta)',
  '{label} = number of possible outcomes': '{label} = número de opciones posibles',
  '{label} = predicted probability for outcome i (as decimal, e.g., 0.7 for 70%)':
    '{label} = probabilidad predicha para la opción i (como decimal, por ejemplo 0,7 para 70 %)',
  '{label} = 1 if outcome i occurs, 0 otherwise': '{label} = 1 si ocurre la opción i, si no 0',
  'Calculating Payouts': 'Cálculo de los pagos',
  'Payouts reward better predictions relative to other participants:':
    'Los pagos premian las predicciones que son mejores que las de los demás:',
  'Payout = (amount_in_play) × (avg_others_brier - my_brier) / 2':
    'Pago = cantidad_en_juego × (media_de_los_demás - mi_puntuación) / 2',
  'Division by 2 ensures the maximum payout cannot exceed your maximum bet (since the worst possible Brier score is 2).':
    'Dividir por 2 garantiza que el pago máximo no supere tu apuesta máxima (porque la peor puntuación de Brier es 2).',
  'Worked Example': 'Un ejemplo completo',
  'Artem, Baani and Chau are hosting a party and they disagree in their predictions how many people will attend.':
    'Artem, Baani y Chau organizan una fiesta y no están de acuerdo en cuánta gente vendrá.',
  'Artem is willing to bet a max of $50, Baani $40 and Chau $30, therefore the amount that is used is $30 (the minimum of all participants).':
    'Artem apuesta como máximo 50 $, Baani 40 $ y Chau 30 $. Por eso juegan por 30 $ (la apuesta máxima más baja).',
  'They classify their prediction into three buckets "Less than 5 guests", "Between 5 and 10 guests" and "More than 10 guests".':
    'Dividen su predicción en tres opciones: «Menos de 5», «De 5 a 10» y «Más de 10» personas invitadas.',
  'Predictions:': 'Predicciones:',
  'Artem: 70% less than 5 guests, 20% 5-10 guests and 10% more than 10 guests.':
    'Artem: 70 % menos de 5, 20 % de 5 a 10 y 10 % más de 10.',
  'Baani: 10% less than 5 guests, 80% 5-10 guests and 10% more than 10 guests.':
    'Baani: 10 % menos de 5, 80 % de 5 a 10 y 10 % más de 10.',
  'Chau: 20% less than 5 guests, 60% 5-10 guests and 20% more than 10 guests.':
    'Chau: 20 % menos de 5, 60 % de 5 a 10 y 20 % más de 10.',
  '{label} 9 people come to the party.': '{label} Vienen 9 personas a la fiesta.',
  'Outcome:': 'Resultado:',
  'Brier Scores:': 'Puntuaciones de Brier:',
  'Payouts:': 'Pagos:',
  'Baani had the best (lowest) Brier score and receives $9.45; Chau receives $5.40. Artem had the worst (highest) Brier score and pays out to both of them.':
    'Baani tiene la mejor puntuación de Brier (la más baja) y recibe 9,45 $; Chau recibe 5,40 $. Artem tiene la peor (la más alta) y paga a las otras dos personas.',
  'See this example in action: {link}': 'Mira este ejemplo en la calculadora: {link}',
  'Open interactive example': 'Abrir el ejemplo interactivo',

  // The FAQ of "How sure are you?"
  'How does it work?': '¿Cómo funciona?',
  'You are asked, again and again, which you would rather have: win a prize if the claim turns out true, or win the same prize if a spinner lands in a shaded part that wins, say, 40% of the time (for chances under 10% or over 90%, one ball is drawn at random from a grid of balls, some of them winners, instead). Because the prize is the same either way, only your sense of how likely the claim is can decide. Prefer the claim and you think it is more likely than 40%; prefer the spinner and you think it is less likely.':
    'Se te pregunta una y otra vez qué preferirías: ganar un premio si la afirmación resulta cierta, o ganar el mismo premio si una ruleta se para en una parte marcada que gana, por ejemplo, el 40 % de las veces. (Con probabilidades por debajo del 10 % o por encima del 90 %, en su lugar se saca al azar una bola entre muchas, algunas de ellas ganadoras.) Como el premio es el mismo, solo puede decidir lo probable que te parece la afirmación. Si prefieres la afirmación, te parece más probable que el 40 %; si prefieres la ruleta, menos probable.',
  'The chance moves (the shaded part grows or shrinks, or more or fewer balls win) until the tool finds where you stop being sure which you prefer, and the stretch in between is your range. “I can’t separate these” is an honest answer: it sends the search further out, it does not end it.':
    'La probabilidad cambia (la parte marcada crece o se reduce, o ganan más o menos bolas) hasta que la herramienta encuentra dónde dejas de estar seguro de lo que prefieres. El tramo intermedio es tu rango. «No puedo distinguirlas» es una respuesta honesta: hace que la búsqueda siga más lejos, no la termina.',
  'A quick run takes about six questions. A thorough run takes around fifteen to eighteen and comes out tighter. Nothing here is a wager, and nobody pays anything.':
    'La forma rápida tiene unas seis preguntas. La minuciosa tiene unas quince a dieciocho y da un rango más estrecho. Nada de esto es una apuesta, y nadie paga nada.',
  'Why do the chances jump in odd steps?': '¿Por qué las probabilidades saltan de forma tan rara?',
  'Moving from 1% to 2% is a big change in what you believe; moving from 50% to 51% is not. So the search steps evenly in {word} (for example 50%, 25%, 10%, 4%, 1%) instead of halving percentages. The same number of questions then gives real resolution in the tails as well as in the middle.':
    'Pasar del 1 % al 2 % es un gran cambio en lo que crees; pasar del 50 % al 51 % no. Por eso la búsqueda avanza a pasos iguales en {word} (por ejemplo 50 %, 25 %, 10 %, 4 %, 1 %), en lugar de partir los porcentajes por la mitad. Así, el mismo número de preguntas da un resultado preciso tanto en los extremos como en el centro.',
  'log-odds': 'log-odds (logaritmo de la cuota)',
  'The width of your range and the best single guess are measured the same way. The best guess is the middle of the range in log-odds, which is the middle in odds, not in percent. A range of 1% to 10% runs from odds of about 1 to 99 to odds of about 1 to 9; the middle is odds of about 1 to 30, which is 3.2%, the same factor (about 3.3) from each end. The middle in percent, 5.5%, would sit much closer to the 10% end.':
    'El ancho de tu rango y la mejor estimación única se miden igual. La mejor estimación es el centro del rango en log-odds, es decir, el centro de las cuotas, no de los porcentajes. Un rango del 1 % al 10 % va de una cuota de aproximadamente 1 a 99 hasta aproximadamente 1 a 9; el centro es de aproximadamente 1 a 30, es decir, 3,2 %, a la misma proporción (unas 3,3 veces) de cada extremo. El centro en porcentaje, 5,5 %, estaría mucho más cerca del 10 %.',
  'Why a range and not one number?': '¿Por qué un rango y no un solo número?',
  'Nearby chances feel the same, so a single number would claim more precision than anyone has. The range is the stretch where you could not tell which you preferred. A wide range is honest uncertainty, not a mistake; a narrow one means you were sure.':
    'Las probabilidades cercanas se sienten iguales, así que un solo número fingiría más precisión de la que nadie tiene. El rango es el tramo donde no sabías decir qué preferías. Un rango ancho es incertidumbre honesta, no un error; uno estrecho significa que lo tenías claro.',
  'Answers that do not fit together are not refused or corrected. They show up as extra width, and the pairs that contradict each other are listed so you can drop an answer you misclicked.':
    'Las respuestas que no encajan entre sí no se rechazan ni se corrigen. Hacen más ancho el rango, y las que se contradicen aparecen en una lista, para que puedas descartar una respuesta que marcaste sin querer.',
  'Afterwards you can set a number of your own. It is kept next to what your answers implied, so the two can be compared, and it is the number “Bet on this” uses.':
    'Después puedes poner tu propio número. Se guarda junto a lo que indicaban tus respuestas, para poder compararlos, y es el número que usa «Apostar sobre esto».',
  'Why am I asked to name a stake?': '¿Por qué tengo que decir qué hay en juego?',
  'Only to make you take the questions seriously: pick an amount big enough that you would genuinely think before answering. The amount does not feed into any calculation, because the prize is the same in both options and so cancels out.':
    'Solo para que te tomes en serio las preguntas: elige una cantidad tan grande que de verdad pensarías antes de responder. La cantidad no entra en ningún cálculo, porque el premio es el mismo en las dos opciones y no influye.',
}
export default calculator
