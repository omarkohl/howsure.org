/** "How sure are you?" */
const elicit = {
  '“{text}”': '«{text}»',

  // The start
  'Write the claim you want to put a number on.':
    'Escreve a afirmação à qual queres dar um número.',
  'Shorten the claim to {most} characters or fewer.':
    'Encurta a afirmação para {most} caracteres ou menos.',
  'Enter an amount above zero, with at most two decimals.':
    'Escreve uma quantia acima de zero, com duas casas decimais no máximo.',
  'You were invited to put your own number on this claim. Your answers stay with you.':
    'Convidaram-te a dar o teu próprio número a esta afirmação. As tuas respostas ficam contigo.',
  'You have a run in progress in this tab; starting here replaces it.':
    'Tens uma ronda a meio neste separador; começar aqui substitui-a.',
  'Resolution criteria from the invite:': 'Critérios de resolução do convite:',
  'Something that will turn out true or false': 'Algo que se vai revelar verdadeiro ou falso',
  'A question with several possible answers': 'Uma pergunta com várias respostas possíveis',
  'Something that will turn out to be a number': 'Algo que se vai revelar um número',
  'What kind of claim?': 'Que tipo de afirmação?',
  'Yes or no': 'Sim ou não',
  'It will turn out true or false.': 'Vai revelar-se verdadeira ou falsa.',
  'One of several outcomes': 'Uma de várias respostas',
  'Exactly one of a list will happen.': 'Vai acontecer exatamente uma de uma lista.',
  'A number': 'Um número',
  'Something measured, such as a temperature or a time.':
    'Algo que se mede, como uma temperatura ou um tempo.',
  Stake: 'Quantia',
  'Pick an amount big enough that you would genuinely think before answering.':
    'Escolhe uma quantia suficientemente grande para pensares a sério antes de responder.',
  Amount: 'Quantia',
  Currency: 'Moeda',
  'How thorough?': 'Quão a fundo?',
  Quick: 'Rápido',
  'About 6 questions, a coarse range.': 'Cerca de 6 perguntas, um intervalo largo.',
  Thorough: 'A fundo',
  'About 14 to 18 questions, a tighter range.':
    'Cerca de 14 a 18 perguntas, um intervalo mais apertado.',
  'Fixed by the invite': 'Fixado pelo convite',
  'The invite fixes these outcomes, so your answer can be compared with the sender’s:':
    'O convite fixa estas respostas, para a tua resposta se poder comparar com a de quem convidou:',
  'The invite fixes the range (in {unit}) and its parts, so your answer can be compared with the sender’s:':
    'O convite fixa o intervalo (em {unit}) e as suas partes, para a tua resposta se poder comparar com a de quem convidou:',
  'The invite fixes the range and its parts, so your answer can be compared with the sender’s:':
    'O convite fixa o intervalo e as suas partes, para a tua resposta se poder comparar com a de quem convidou:',
  'Outcomes from the invite': 'Respostas do convite',
  'You stopped before answering, so there is no result.':
    'Paraste antes de responder, por isso não há resultado.',
  'Start a new claim': 'Começar uma afirmação nova',
  'How does this work?': 'Como funciona isto?',
  'You have a finished estimate from {date}': 'Tens uma estimativa terminada de {date}',
  'You have an unfinished estimate from {date}': 'Tens uma estimativa por terminar de {date}',
  'It is still saved in this browser tab. Pick up where you left off, or start on a new claim; nothing is deleted until you choose to start a new one.':
    'Continua guardada neste separador. Retoma onde ficaste, ou começa uma afirmação nova; nada se apaga até escolheres começar uma nova.',
  Continue: 'Continuar',
  'Start again': 'Começar de novo',

  // The questions
  'Win {stake}': 'Ganha {stake}',
  'Win the prize': 'Ganha o prémio',
  '{prize} if {arm}': '{prize} se {arm}',
  '{prize} if this is {strong}: {span}': '{prize} se isto for {strong}: {span}',
  true: 'verdadeiro',
  false: 'falso',
  '{prize} if {describeLotteryWin}': '{prize} se {describeLotteryWin}',
  'the spinner lands in the shaded part': 'a roleta parar na parte sombreada',
  'a ball drawn at random is a winning ball': 'uma bola tirada ao acaso for premiada',
  'the result is: {span}': 'o resultado for: {span}',
  'the result is one of: {span}': 'o resultado for um destes: {span}',
  'Which would you rather have?': 'O que preferes?',
  'I can’t separate these': 'Não consigo distinguir',
  'Approx. {n} questions left': {
    one: 'Falta cerca de {n} pergunta',
    other: 'Faltam cerca de {n} perguntas',
  },
  'More than before: your last answer pushed the search further out.':
    'Mais do que antes: a tua última resposta fez a procura ir mais longe.',
  'Stop here': 'Parar aqui',
  'Which is more likely?': 'O que é mais provável?',
  'About equally likely': 'Igualmente prováveis',
  '{n} winning balls': { one: '{n} bola premiada', other: '{n} bolas premiadas' },
  '{n} losing balls': { one: '{n} bola sem prémio', other: '{n} bolas sem prémio' },
  '{counts} out of {total}': '{counts} de {total}',
  'A spinner with a shaded wedge that wins {chance} of the time':
    'Uma roleta com uma fatia sombreada que ganha {chance} das vezes',
  'One ball is drawn at random from {count}: it wins {chance} of the time':
    'Tira-se ao acaso uma bola de {count}: ganha {chance} das vezes',

  // Several outcomes
  'very unlikely': 'muito improvável',
  unlikely: 'improvável',
  plausible: 'plausível',
  likely: 'provável',
  'near-certain': 'quase certo',
  'Write the claim these outcomes belong to.':
    'Escreve a afirmação a que estas respostas pertencem.',
  'Outcomes so far': 'Respostas até agora',
  'no usable number': 'sem número utilizável',
  'Enter a percentage above 0 and below 100, with at most two decimals.':
    'Escreve uma percentagem acima de 0 e abaixo de 100, com duas casas decimais no máximo.',
  'Enter a percentage from 0 to 100, with at most two decimals.':
    'Escreve uma percentagem de 0 a 100, com duas casas decimais no máximo.',
  'Your own percentages, taken as typed. They should add up to 100%; Normalize scales them if you want that. They have not been checked yet. More questions to refine them are coming.':
    'As tuas percentagens, tal como as escreveste. Devem somar 100%; Normalizar ajusta-as, se quiseres. Ainda não foram verificadas. Em breve haverá mais perguntas para as afinar.',
  'Change my ratings': 'Mudar as minhas avaliações',
  'Change the outcomes': 'Mudar as respostas',
  'First sketch': 'Primeiro esboço',
  'A rough guess from the tiers you chose, scaled to add up to 100%. It has not been checked yet. More questions to refine this are coming.':
    'Uma estimativa aproximada a partir dos níveis que escolheste, ajustada para somar 100%. Ainda não foi verificada. Em breve haverá mais perguntas para a afinar.',
  'Name the outcome first.': 'Dá primeiro um nome à resposta.',
  'That outcome is already in the list.': 'Essa resposta já está na lista.',
  'Shorten the outcome to {most} characters or fewer.':
    'Encurta a resposta para {most} caracteres ou menos.',
  'Say how likely it is: pick a tier.': 'Diz quão provável é: escolhe um nível.',
  'You are changing a list the checks found a problem with. Read the whole list again: the same problem may be somewhere else in it.':
    'Estás a mudar uma lista em que as verificações encontraram um problema. Lê a lista toda outra vez: o mesmo problema pode estar noutro sítio.',
  'Add the narrower outcomes that replace “{replaced}”.':
    'Junta as respostas mais estreitas que substituem «{replaced}».',
  'The last outcomes were all very unlikely. Should “Everything else” be an outcome too?':
    'As últimas respostas eram todas muito improváveis. «Tudo o resto» também deve ser uma resposta?',
  'The last outcomes were all very unlikely, so something else may be what happens. Should “Everything else” be an outcome too?':
    'As últimas respostas eram todas muito improváveis, por isso pode acontecer outra coisa. «Tudo o resto» também deve ser uma resposta?',
  'Everything else': 'Tudo o resto',
  'Add “Everything else”': 'Juntar «Tudo o resto»',
  'No, there is nothing else': 'Não, não há mais nada',
  'That is the most outcomes the tool handles ({most}). Remove one to add another.':
    'É o máximo de respostas que a ferramenta suporta ({most}). Remove uma para juntar outra.',
  'What is the first outcome?': 'Qual é a primeira resposta?',
  'Is there another outcome?': 'Há mais alguma resposta?',
  Percent: 'Percentagem',
  'Add outcome': 'Juntar resposta',
  'That is all the outcomes': 'São todas as respostas',
  'Use tiers instead of numbers': 'Usar níveis em vez de números',
  'Use numbers instead of tiers': 'Usar números em vez de níveis',
  'How likely is each outcome?': 'Quão provável é cada resposta?',
  'The outcomes come from the invite and cannot be changed. Rate each one.':
    'As respostas vêm do convite e não se podem mudar. Avalia cada uma.',
  'That is all rated': 'Está tudo avaliado',
  'Rate every outcome first.': 'Avalia primeiro todas as respostas.',
  '{label}, percent': '{label}, percentagem',
  'Some numbers are not usable yet.': 'Alguns números ainda não se podem usar.',
  'The numbers add up to 100%.': 'Os números somam 100%.',
  '1 point too many': '1 ponto a mais',
  '1 point not yet placed': '1 ponto por distribuir',
  '{amount} points too many': '{amount} pontos a mais',
  '{amount} points not yet placed': '{amount} pontos por distribuir',

  // Checks of the list
  'This list has a problem': 'Esta lista tem um problema',
  '“{labelOf}” and “{labelOf2}” can both happen.':
    '«{labelOf}» e «{labelOf2}» podem acontecer as duas.',
  'It could turn out to be none of these.': 'Pode acabar por não ser nenhuma destas.',
  'This is the wrong tool for outcomes that overlap or leave something out: their probabilities cannot add up to 100%. Fix the list, and the numbers will mean something. If you keep it as it is, the numbers carry a notice that they mean nothing.':
    'Esta ferramenta não serve para respostas que se sobrepõem ou deixam algo de fora: as suas probabilidades não podem somar 100%. Corrige a lista, e os números passam a significar algo. Se a mantiveres assim, os números levam um aviso de que não significam nada.',
  'Keep them as they are': 'Manter assim',
  'Check {value} of {length}. The outcomes must not overlap, and together they must cover everything that could happen.':
    'Verificação {value} de {length}. As respostas não se podem sobrepor, e em conjunto têm de cobrir tudo o que pode acontecer.',
  'Can “{labelOf}” and “{labelOf2}” both happen?':
    '«{labelOf}» e «{labelOf2}» podem acontecer as duas?',
  'Could it turn out to be none of these?': 'Pode acabar por não ser nenhuma destas?',
  'No, only one can happen': 'Não, só pode acontecer uma',
  'Yes, both can happen': 'Sim, podem acontecer as duas',
  'No, one of these will happen': 'Não, vai acontecer uma destas',
  'Yes, it could': 'Sim, pode',
  'Another outcome already has that name.': 'Já há outra resposta com esse nome.',
  'Give it a name first.': 'Dá-lhe primeiro um nome.',
  'Add another outcome': 'Juntar outra resposta',
  'The list is full. Use “Change the outcomes” to merge or remove some, then check it again.':
    'A lista está cheia. Usa «Mudar as respostas» para unir ou remover algumas, e verifica outra vez.',
  'Percent for “Everything else”{input}': 'Percentagem de «Tudo o resto»{input}',
  'Add it': 'Juntar',
  '{a} or {b}': '{a} ou {b}',
  'Rename “{a}” and “{b}”': 'Mudar o nome de «{a}» e «{b}»',
  'Merge “{a}” and “{b}”': 'Unir «{a}» e «{b}»',
  'Replace “{a}” with narrower outcomes': 'Substituir «{a}» por respostas mais estreitas',
  'New name for “{a}”': 'Novo nome para «{a}»',
  'Save names': 'Guardar nomes',
  'Name of the merged outcome': 'Nome da resposta unida',
  'Merge them': 'Unir',
  'The outcomes overlap or leave something out, so these numbers do not mean anything: the probabilities of such outcomes cannot add up to 100%.':
    'As respostas sobrepõem-se ou deixam algo de fora, por isso estes números não significam nada: as probabilidades de respostas assim não podem somar 100%.',

  // A number
  'Write the plausible minimum without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Escreve o mínimo plausível sem separador de milhares (1000, não 1.000); usa um ponto para as decimais.',
  'Enter the plausible minimum as a number.': 'Escreve o mínimo plausível como um número.',
  'Write the plausible maximum without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Escreve o máximo plausível sem separador de milhares (1000, não 1.000); usa um ponto para as decimais.',
  'Enter the plausible maximum as a number.': 'Escreve o máximo plausível como um número.',
  'Write the threshold without a thousands separator (1000, not 1,000); use a dot for decimals.':
    'Escreve o limiar sem separador de milhares (1000, não 1.000); usa um ponto para as decimais.',
  'Enter the threshold as a number.': 'Escreve o limiar como um número.',
  'Write the claim this number belongs to.': 'Escreve a afirmação a que este número pertence.',
  'Draw your distribution': 'Desenha a tua distribuição',
  'Draw how likely each value is, relative to the others. The chance for each range follows from the curve. Questions can refine it from here.':
    'Desenha quão provável é cada valor em relação aos outros. A probabilidade de cada intervalo resulta da curva. A partir daqui, perguntas podem afiná-la.',
  'Give each range the chance that the number lands in it. Anything goes while you work; the total says how far you are from 100%, and Normalize scales the bars to 100% if you want that. Questions can refine it from here.':
    'Dá a cada intervalo a probabilidade de o número calhar nele. Enquanto trabalhas, tudo é permitido; o total diz a que distância estás de 100%, e Normalizar ajusta as barras para 100%, se quiseres. A partir daqui, perguntas podem afinar isto.',
  Bars: 'Barras',
  'Start the questions': 'Começar as perguntas',
  'Use bars instead': 'Usar barras',
  'Draw a curve instead': 'Desenhar uma curva',
  'Change the range': 'Mudar o intervalo',
  'That threshold is already there.': 'Esse limiar já existe.',
  'A threshold has to lie between the minimum and the maximum.':
    'Um limiar tem de ficar entre o mínimo e o máximo.',
  'At most {value} thresholds fit.': 'Cabem no máximo {value} limiares.',
  'The maximum has to be above the minimum.': 'O máximo tem de ser maior do que o mínimo.',
  'A threshold lies outside the range: remove it or widen the range.':
    'Há um limiar fora do intervalo: remove-o ou alarga o intervalo.',
  'What range could the number take?': 'Que intervalo pode o número ter?',
  'Plausible minimum': 'Mínimo plausível',
  'Plausible maximum': 'Máximo plausível',
  'Unit (optional)': 'Unidade (opcional)',
  'Thresholds that matter': 'Limiares que importam',
  'Values where the answer changes something for you (frost at 0, a missed connection at 8). The ranges always break there.':
    'Valores em que a resposta muda algo para ti (geada aos 0, uma ligação perdida aos 8). Os intervalos partem-se sempre aí.',
  Thresholds: 'Limiares',
  'Remove threshold {value}': 'Remover o limiar {value}',
  Threshold: 'Limiar',
  'Add threshold': 'Juntar limiar',
  'Draw the distribution': 'Desenhar a distribuição',
  'relative likelihood': 'verosimilhança relativa',
  'Drag a point up or down, or type a height for each point below. The height is a relative likelihood, on a scale of 0 to 100 that has no unit: only the shape counts, so it is not a percentage. Dashed lines mark where the ranges break.':
    'Arrasta um ponto para cima ou para baixo, ou escreve abaixo uma altura para cada ponto. A altura é uma verosimilhança relativa, numa escala de 0 a 100 sem unidade: só a forma conta, por isso não é uma percentagem. As linhas tracejadas marcam onde os intervalos se partem.',
  'Curve points': 'Pontos da curva',
  'Relative likelihood at {value}{unit}': 'Verosimilhança relativa em {value}{unit}',
  'A height is a plain number from 0 to 100, not a percentage; blank counts as 0.':
    'Uma altura é um número simples de 0 a 100, não uma percentagem; vazio conta como 0.',
  'Chance per range': 'Probabilidade por intervalo',
  'Some heights are not usable yet.': 'Algumas alturas ainda não se podem usar.',
  'Raise at least one point to draw a curve.':
    'Levanta pelo menos um ponto para desenhar uma curva.',
  'This curve cannot be cut into ranges: change a point.':
    'Esta curva não se pode cortar em intervalos: muda um ponto.',
  'below {x}': 'abaixo de {x}',
  '{from} to below {to}': '{from} até abaixo de {to}',
  '{x} or more': '{x} ou mais',

  // The result
  'about {percent}': 'cerca de {percent}',
  'above {x}': 'acima de {x}',
  'no range yet': 'ainda sem intervalo',
  'at {percent}': 'a {percent}',
  'between {low} and {high}': 'entre {low} e {high}',
  'Resolution criteria (optional)': 'Critérios de resolução (opcional)',
  'What would have to happen for the claim to count as true? Writing it down makes the claim sharper, for you and for anyone you share it with.':
    'O que teria de acontecer para a afirmação contar como verdadeira? Escrevê-lo torna a afirmação mais precisa, para ti e para quem a partilhares.',
  "This is a shared result: someone else's answers about this claim.":
    'Este é um resultado partilhado: as respostas de outra pessoa sobre esta afirmação.',
  'Elicit your own belief on this claim': 'Descobre a tua própria convicção sobre esta afirmação',
  'The claim: {span}': 'A afirmação: {span}',
  'Resolution criteria: {span}': 'Critérios de resolução: {span}',
  'Your answers don’t hang together': 'As tuas respostas não batem certo',
  'These answers don’t hang together': 'Estas respostas não batem certo',
  'The usual cause is that the claim can mean more than one thing. The number below is still what the answers say.':
    'A causa habitual é a afirmação poder significar mais do que uma coisa. O número abaixo continua a ser o que as respostas dizem.',
  'The usual cause is that the claim can mean more than one thing. Say what would settle it below, then run it again with that in mind. The number below is still what your answers say.':
    'A causa habitual é a afirmação poder significar mais do que uma coisa. Diz abaixo o que a decidiria, e faz tudo outra vez com isso em mente. O número abaixo continua a ser o que as tuas respostas dizem.',
  'Run it again': 'Fazer outra vez',
  'Your answers say the chance is': 'As tuas respostas dizem que a probabilidade é',
  'The answers say the chance is': 'As respostas dizem que a probabilidade é',
  'You could not tell the claim from the lotteries':
    'Não conseguiste distinguir a afirmação dos sorteios',
  'The answers did not separate the claim from the lotteries':
    'As respostas não separaram a afirmação dos sorteios',
  'Your answers say': 'As tuas respostas dizem',
  'The answers say': 'As respostas dizem',
  'No range yet': 'Ainda sem intervalo',
  'Best single guess: {value}': 'Melhor palpite único: {value}',
  'No single best guess: your answers only bound one side.':
    'Não há um melhor palpite único: as tuas respostas só limitam um lado.',
  'No single best guess: the answers only bound one side.':
    'Não há um melhor palpite único: as respostas só limitam um lado.',
  'This is coarse: your answers only bound one side of your belief.':
    'Isto é aproximado: as tuas respostas só limitam um lado da tua convicção.',
  'This is coarse: the answers only bound one side of the belief.':
    'Isto é aproximado: as respostas só limitam um lado da convicção.',
  'This is coarse: you stopped before the search was finished.':
    'Isto é aproximado: paraste antes de a procura terminar.',
  'This is coarse: the search was stopped before it was finished.':
    'Isto é aproximado: a procura foi parada antes de terminar.',
  'This is coarse: answers you dropped leave the search unfinished.':
    'Isto é aproximado: as respostas que retiraste deixam a procura por terminar.',
  'This is coarse: answers that were dropped leave the search unfinished.':
    'Isto é aproximado: as respostas retiradas deixam a procura por terminar.',
  'No single best guess: you never preferred either side, which is an honest answer when you don’t know.':
    'Não há um melhor palpite único: nunca preferiste nenhum dos lados, o que é uma resposta honesta quando não se sabe.',
  'No single best guess: neither side was ever preferred, which is an honest answer when someone does not know.':
    'Não há um melhor palpite único: nunca se preferiu nenhum dos lados, o que é uma resposta honesta quando alguém não sabe.',
  'The answers you kept don’t say which side of any of the chances offered you prefer, so there is nothing to report.':
    'As respostas que mantiveste não dizem que lado preferes em nenhuma das probabilidades oferecidas, por isso não há nada a mostrar.',
  'The answers that were kept don’t say which side of any of the chances offered was preferred, so there is nothing to report.':
    'As respostas que se mantiveram não dizem que lado se preferiu em nenhuma das probabilidades oferecidas, por isso não há nada a mostrar.',
  'Something to ponder': 'Para pensar',
  'What you said about the claim and what you said about its being false add up to more than 100%. The range above is wider because of it.':
    'O que disseste sobre a afirmação e sobre ela ser falsa soma mais de 100%. Por isso o intervalo acima é mais largo.',
  'What was said about the claim and what was said about its being false add up to more than 100%. The range above is wider because of it.':
    'O que se disse sobre a afirmação e sobre ela ser falsa soma mais de 100%. Por isso o intervalo acima é mais largo.',
  'What you said about the claim and what you said about its being false add up to less than 100%. The range above is wider because of it.':
    'O que disseste sobre a afirmação e sobre ela ser falsa soma menos de 100%. Por isso o intervalo acima é mais largo.',
  'What was said about the claim and what was said about its being false add up to less than 100%. The range above is wider because of it.':
    'O que se disse sobre a afirmação e sobre ela ser falsa soma menos de 100%. Por isso o intervalo acima é mais largo.',
  'Answers that contradict each other': 'Respostas que se contradizem',
  'an {percent} spinner': 'uma roleta de {percent}',
  'a {percent} spinner': 'uma roleta de {percent}',
  'an {percent} ball draw': 'um sorteio de bolas de {percent}',
  'a {percent} ball draw': 'um sorteio de bolas de {percent}',
  '{answer} at {percent}': '{answer} a {percent}',
  'answer {n} ({answer})': 'resposta {n} ({answer})',
  'Preferred: {what} to {a}, but {b} to it.':
    'Preferiu-se: {what} em vez de {a}, mas {b} em vez disso.',
  'You preferred {what} to {a}, but {b} to it.':
    'Preferiste {what} em vez de {a}, mas {b} em vez disso.',
  'Answered: the comparison with {lottery} differently when it came back: first “{first}”, then “{second}”.':
    'A comparação com {lottery} teve resposta diferente quando voltou: primeiro «{first}», depois «{second}».',
  'You answered the comparison with {lottery} differently when it came back: first “{first}”, then “{second}”.':
    'Respondeste de forma diferente à comparação com {lottery} quando ela voltou: primeiro «{first}», depois «{second}».',
  'That was a misclick, drop it {reference}{answer}':
    'Foi um toque por engano, retirar {reference}{answer}',
  '— {answer}, which disagrees with {other}': '— {answer}, que discorda de {other}',
  'Your answers only bound one side, so there is no single number yet. Set your own belief above, then {then}.':
    'As tuas respostas só limitaram um lado, por isso ainda não há um número único. Define acima a tua convicção, depois {then}.',
  'The adjusted belief above is not a percentage yet. Fix it, then {then}.':
    'A convicção ajustada acima ainda não é uma percentagem. Corrige-a, depois {then}.',
  bet: 'aposta',
  'try again': 'tenta outra vez',
  'Dropped as a misclick.': 'Retirada como toque por engano.',
  'Bring back {answer}': 'Repor {answer}',
  'Bring it back': 'Repor',
  'This one sits outside the range your other answers point to.':
    'Esta fica fora do intervalo que as tuas outras respostas indicam.',
  'This one sits outside the range the other answers point to.':
    'Esta fica fora do intervalo que as outras respostas indicam.',
  'After this, the range was {describeBand}.': 'Depois disto, o intervalo ficou {describeBand}.',
  'Your answers implied': 'As tuas respostas indicavam',
  'The answers implied': 'As respostas indicavam',
  'You then set your belief to': 'Depois definiste a tua convicção em',
  'The belief was then set to': 'A convicção foi depois definida em',
  'Show the full trace of the answers': 'Mostrar o percurso completo das respostas',
  'Show the full trace of your answers': 'Mostrar o percurso completo das tuas respostas',
  'Answer {value}.': 'Resposta {value}.',
  'Done with this claim?': 'Terminaste esta afirmação?',
  'Adjust your belief': 'Ajustar a tua convicção',
  'The adjusted belief': 'A convicção ajustada',
  'Your belief': 'A tua convicção',
  'The answers imply': 'As respostas indicam',
  'Your answers imply': 'As tuas respostas indicam',
  'Your adjusted belief (%)': 'A tua convicção ajustada (%)',
  'Your adjusted belief': 'A tua convicção ajustada',
  'Your answers only bound one side, so there is no starting value: set your own.':
    'As tuas respostas só limitaram um lado, por isso não há valor inicial: define o teu.',
  'This was set above what the answers implied.':
    'Isto foi definido acima do que as respostas indicavam.',
  'You set this above what your answers implied.':
    'Definiste isto acima do que as tuas respostas indicavam.',
  'This was set below what the answers implied.':
    'Isto foi definido abaixo do que as respostas indicavam.',
  'You set this below what your answers implied.':
    'Definiste isto abaixo do que as tuas respostas indicavam.',
  'This was set within what the answers implied.':
    'Isto foi definido dentro do que as respostas indicavam.',
  'You set this within what your answers implied.':
    'Definiste isto dentro do que as tuas respostas indicavam.',

  // The result of several outcomes
  'Some of your numbers are not percentages yet. Fix them, then {then}.':
    'Alguns dos teus números ainda não são percentagens. Corrige-os, depois {then}.',
  'Your numbers are not at 100% yet ({gap}). Press Normalize, or fix them, then {then}.':
    'Os teus números ainda não estão em 100% ({gap}). Carrega em Normalizar, ou corrige-os, depois {then}.',
  'Their result': 'O resultado desta pessoa',
  'Your result': 'O teu resultado',
  'This is someone else’s result, opened from a link. Where it says “you”, it means the person who shared it. Nothing here can be changed.':
    'Este é o resultado de outra pessoa, aberto a partir de uma ligação. Onde diz «tu», refere-se a quem o partilhou. Nada aqui se pode mudar.',
  'Stopped early, so some outcomes are still rough guesses.':
    'Parou-se cedo, por isso algumas respostas ainda são estimativas grosseiras.',
  'You stopped early, so some outcomes are still rough guesses.':
    'Paraste cedo, por isso algumas respostas ainda são estimativas grosseiras.',
  'Result per outcome': 'Resultado por resposta',
  '(range widened)': '(intervalo alargado)',
  'Best single number: about {value}': 'Melhor número único: cerca de {value}',
  'No single number yet: the range has no upper or lower end.':
    'Ainda sem número único: o intervalo não tem limite superior ou inferior.',
  'From the first guess': 'Do primeiro palpite',
  'From your first guess': 'Do teu primeiro palpite',
  'From {n} answers': { one: 'De {n} resposta', other: 'De {n} respostas' },
  'Some of the answers do not fit together': 'Algumas das respostas não batem certo entre si',
  'Some of your answers do not fit together': 'Algumas das tuas respostas não batem certo entre si',
  'Nothing was rescaled: the ranges just got wider.':
    'Nada foi reajustado: os intervalos só ficaram mais largos.',
  Insights: 'Observações',
  'Merge rare outcomes': 'Unir respostas raras',
  '{value} are each very unlikely (together about {value2}). You can merge them into “Everything else”; nothing is merged unless you choose to. Merging, and undoing it, resets your own numbers below.':
    '{value} são cada uma muito improváveis (em conjunto, cerca de {value2}). Podes uni-las em «Tudo o resto»; nada se une a menos que escolhas. Unir, e desfazer, repõe os teus próprios números abaixo.',
  'Merge them into “Everything else”': 'Unir em «Tudo o resto»',
  'Some outcomes are merged into “Everything else”.':
    'Algumas respostas foram unidas em «Tudo o resto».',
  'Undo the merge': 'Desfazer a união',
  'Your own numbers': 'Os teus próprios números',
  'They start at the best single number. Change any you know better; they should add up to 100%, and Normalize scales them if you want that.':
    'Começam no melhor número único. Muda os que souberes melhor; devem somar 100%, e Normalizar ajusta-os, se quiseres.',
  'Started from the first guess: {numbers}.': 'Começou-se pelo primeiro palpite: {numbers}.',
  'You started from your first guess: {numbers}.':
    'Começaste pelo teu primeiro palpite: {numbers}.',
  'No question was answered.': 'Nenhuma pergunta teve resposta.',
  Answers: 'Respostas',
  'Your own numbers against the answers': 'Os teus números comparados com as respostas',
  '{label}: the answers implied {implied}. They then set it to {adjusted}%.':
    '{label}: as respostas indicavam {implied}. Depois definiu-se {adjusted}%.',
  '{label}: your answers implied {implied}. You then set it to {adjusted}%.':
    '{label}: as tuas respostas indicavam {implied}. Depois definiste {adjusted}%.',
  'Rate the same ranges yourself': 'Avaliar os mesmos intervalos',
  'Rate the same outcomes yourself': 'Avaliar as mesmas respostas',
  'Their own numbers': 'Os números desta pessoa',
  'Your top {count} outcomes ({labels}) cover {percent}.':
    'As tuas {count} respostas principais ({labels}) cobrem {percent}.',
  two: 'duas',
  three: 'três',
  four: 'quatro',
  five: 'cinco',
  'You gave {label} almost nothing: that is a 1-in-{odds} claim.':
    'Deste quase nada a {label}: é afirmar 1 em {odds}.',
  'You picked {more} over {less} but sketched {less} higher.':
    'Escolheste {more} em vez de {less}, mas no esboço deste mais a {less}.',
  '1 point': '1 ponto',
  '{amount} points': '{amount} pontos',
  'The lowest chances you allowed add up to {points} more than 100%, so the ranges were widened to fit.':
    'As probabilidades mais baixas que permitiste somam {points} a mais do que 100%, por isso os intervalos foram alargados para caber.',
  'The highest chances you allowed fall {points} short of 100%, so the ranges were widened to fit.':
    'Às probabilidades mais altas que permitiste faltam {points} para 100%, por isso os intervalos foram alargados para caber.',
  'Your answer about “{group}” together ({band}) does not fit your answers about the outcomes on their own, so the ranges were widened.':
    'A tua resposta sobre «{group}» em conjunto ({band}) não bate certo com as tuas respostas sobre cada uma, por isso os intervalos foram alargados.',
  'Your comparisons of {more} and {less} contradict each other, so this one was left out.':
    'As tuas comparações entre {more} e {less} contradizem-se, por isso esta ficou de fora.',
  'You picked {more} over {less}, which does not fit your other answers, so it was left out.':
    'Escolheste {more} em vez de {less}, o que não bate certo com as tuas outras respostas, por isso ficou de fora.',

  // Each answer, step by step
  'the {percent} spinner': 'a roleta de {percent}',
  'the {percent} ball draw': 'o sorteio de bolas de {percent}',
  'the claim': 'a afirmação',
  'the claim being false': 'a afirmação ser falsa',
  '{what} or a spinner that wins {percent} of the time':
    '{what} ou uma roleta que ganha {percent} das vezes',
  '{what} or a ball draw that wins {percent} of the time':
    '{what} ou um sorteio de bolas que ganha {percent} das vezes',
  '{what} or a spinner that wins {percent} of the time?':
    '{what} ou uma roleta que ganha {percent} das vezes?',
  '{what} or a ball draw that wins {percent} of the time?':
    '{what} ou um sorteio de bolas que ganha {percent} das vezes?',
  'Preferred {what}': 'Preferiu {what}',
  'Could not separate them': 'Não os conseguiu distinguir',
  'The claim was judged more likely than {percent}.':
    'A afirmação foi considerada mais provável do que {percent}.',
  'You think the claim is more likely than {percent}.':
    'Achas que a afirmação é mais provável do que {percent}.',
  'The claim was judged false with more than {percent}, so true with less than {rest}.':
    'A afirmação foi considerada falsa com mais de {percent}, ou seja, verdadeira com menos de {rest}.',
  'You think the claim is false with more than {percent}, so true with less than {rest}.':
    'Achas que a afirmação é falsa com mais de {percent}, ou seja, verdadeira com menos de {rest}.',
  'The claim was judged less likely than {percent}.':
    'A afirmação foi considerada menos provável do que {percent}.',
  'You think the claim is less likely than {percent}.':
    'Achas que a afirmação é menos provável do que {percent}.',
  'The claim was judged false with less than {percent}, so true with more than {rest}.':
    'A afirmação foi considerada falsa com menos de {percent}, ou seja, verdadeira com mais de {rest}.',
  'You think the claim is false with less than {percent}, so true with more than {rest}.':
    'Achas que a afirmação é falsa com menos de {percent}, ou seja, verdadeira com mais de {rest}.',
  '{what} and a {percent} spinner could not be told apart.':
    'Não se conseguiu distinguir entre {what} e uma roleta de {percent}.',
  '{what} and a {percent} ball draw could not be told apart.':
    'Não se conseguiu distinguir entre {what} e um sorteio de bolas de {percent}.',
  'You could not tell {what} and a {percent} spinner apart.':
    'Não conseguiste distinguir entre {what} e uma roleta de {percent}.',
  'You could not tell {what} and a {percent} ball draw apart.':
    'Não conseguiste distinguir entre {what} e um sorteio de bolas de {percent}.',
  'Which is more likely: {a} or {b}?': 'O que é mais provável: {a} ou {b}?',
  'You think {a} is more likely than {b}.': 'Achas que {a} é mais provável do que {b}.',
  'You put neither above the other, so no order between {a} and {b} was recorded.':
    'Não puseste nenhum acima do outro, por isso não se registou uma ordem entre {a} e {b}.',
  'the result being one of {names}': 'o resultado ser um de {names}',
  'The range your answers on {what} alone give: {band}.':
    'O intervalo que só as tuas respostas sobre {what} dão: {band}.',
  'You think {what} is more likely than {percent}.':
    'Achas que {what} é mais provável do que {percent}.',
  'You think {what} is less likely than {percent}.':
    'Achas que {what} é menos provável do que {percent}.',

  // Sharing, and on to a wager
  'The result changed since you copied this link. Copy it again.':
    'O resultado mudou desde que copiaste esta ligação. Copia outra vez.',
  'Invite link copied': 'Ligação de convite copiada',
  'Result link copied': 'Ligação do resultado copiada',
  'Could not copy automatically. Copy the link below.':
    'Não foi possível copiar automaticamente. Copia a ligação abaixo.',
  'An invite lets a friend put their own number on the same claim, without seeing yours.':
    'Um convite permite a um amigo dar o seu número à mesma afirmação, sem ver o teu.',
  'The result link also carries your answers. Both links contain the claim itself.':
    'A ligação do resultado também leva as tuas respostas. Ambas as ligações contêm a própria afirmação.',
  'The link contains the claim and the outcomes, not your answers.':
    'A ligação contém a afirmação e as respostas possíveis, não as tuas respostas.',
  'Copy invite link': 'Copiar ligação de convite',
  'Copy result link': 'Copiar ligação do resultado',
  'Invite link': 'Ligação de convite',
  'Result link': 'Ligação do resultado',
  'Bet on this': 'Apostar nisto',
  'Save or bet on this': 'Guardar ou apostar nisto',
  'your own numbers from elicitation; the ranges your answers gave: {ranges}':
    'os teus próprios números da descoberta; os intervalos que as tuas respostas deram: {ranges}',
  'your own numbers from elicitation': 'os teus próprios números da descoberta',
  '{band} from elicitation': '{band} da descoberta',
} as const

export default elicit
