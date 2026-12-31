/** The wager calculator with its FAQ, and the stakes */
const calculator = {
  Yes: 'Sim',
  No: 'Não',
  '{trimmedClaim} – Wager Calculator': '{trimmedClaim} – Calculadora de apostas',
  'URL copied to clipboard': 'Endereço copiado para a área de transferência',
  'Could not copy automatically. Copy the URL from the address bar.':
    'Não foi possível copiar automaticamente. Copia o endereço da barra de endereço.',
  Stakes: 'O que se aposta',
  Outcomes: 'Respostas',
  Resolution: 'Resultado',
  'Reset Form?': 'Repor o formulário?',
  'This will clear all your data and return the form to its default state. This action cannot be undone.':
    'Isto apaga todos os teus dados e repõe o formulário como no início. Não se pode desfazer.',
  Reset: 'Repor',
  'Works without an account': 'Funciona sem conta',
  'Bets at most': 'Aposta no máximo',
  'Open FAQ': 'Abrir as perguntas frequentes',
  FAQ: 'Perguntas frequentes',
  'Reset form': 'Repor formulário',
  'Share wager': 'Partilhar aposta',
  Share: 'Partilhar',
  Confirm: 'Confirmar',
  Cancel: 'Cancelar',
  Delete: 'Eliminar',
  'Frequently Asked Questions': 'Perguntas frequentes',
  'Close help dialog': 'Fechar a ajuda',
  'Copy link to this question': 'Copiar ligação para esta pergunta',
  'Copied!': 'Copiado!',
  'Link copied to clipboard': 'Ligação copiada para a área de transferência',

  'this outcome': 'esta resposta',
  outcome: 'resposta',
  'Outcome label': 'Texto da resposta',
  'Outcome {index}': 'Resposta {index}',
  'Remove {label}': 'Remover {label}',
  'Add Outcome': 'Juntar resposta',
  'Delete Outcome?': 'Eliminar resposta?',
  'Are you sure you want to delete "{label}"? This will remove all predictions for this outcome.':
    'Queres mesmo eliminar \\"{label}\\"? Isto remove todas as previsões desta resposta.',
  'this participant': 'este participante',
  participant: 'participante',
  'Participant name': 'Nome do participante',
  'Max bet for {name}': 'Aposta máxima de {name}',
  "Use {name}'s max bet for everyone": 'Usar a aposta máxima de {name} para todos',
  'Use this max bet for everyone': 'Usar esta aposta máxima para todos',
  'Remove {name}': 'Remover {name}',
  'Enter the most each person is willing to lose. The lowest max bet is the amount everyone plays for.':
    'Escreve o máximo que cada pessoa está disposta a perder. A aposta máxima mais baixa é a quantia pela qual todos jogam.',
  'Add Participant': 'Juntar participante',
  'Delete Participant?': 'Eliminar participante?',
  'Are you sure you want to delete {name}? This will remove all their predictions.':
    'Queres mesmo eliminar {name}? Isto remove todas as suas previsões.',
  '{whose} probability for {label}': 'Probabilidade de {whose} para {label}',
  'Total:': 'Total:',
  'Probabilities must sum to 100%': 'As probabilidades têm de somar 100%',
  Normalize: 'Normalizar',

  'This participant': 'Este participante',
  'Unnamed participant': 'Participante sem nome',
  Participant: 'Participante',
  Outcome: 'Resposta',
  'Brier scoring rewards honesty: the expected payout is highest when you report exactly what you believe. This experiment takes the probabilities entered above as the participant\'s true beliefs and lets you try a "strategic" deviation here, without changing the wager: slide the reported probability away from the belief and watch the expected payout drop. The other outcomes are scaled so the total stays at 100%.':
    'A pontuação de Brier recompensa a honestidade: o pagamento esperado é maior quando dizes exatamente o que achas. Esta experiência toma as probabilidades acima como as verdadeiras convicções do participante e deixa-te tentar aqui um desvio «estratégico», sem mudar a aposta: afasta a probabilidade declarada da convicção e vê o pagamento esperado descer. As outras respostas são ajustadas para o total continuar em 100%.',
  'Reported probability for {part}: {part2} {part3}':
    'Probabilidade declarada para {part}: {part2} {part3}',
  '(true belief: {belief}%)': '(convicção verdadeira: {belief}%)',
  'Expected payout for {name}: {part}. That is the best possible, because it is the honest belief.':
    'Pagamento esperado de {name}: {part}. É o melhor possível, porque é a convicção honesta.',
  'Expected payout for {name}: {part} instead of {part2} when honest, so {signed}.':
    'Pagamento esperado de {name}: {part} em vez de {part2} sendo honesto, ou seja, {signed}.',
  'a hair less (under 0.01)': 'um nadinha menos (abaixo de 0,01)',
  '{part} less': '{part} menos',

  'Preview payouts for each outcome': 'Antever os pagamentos de cada resposta',
  "To preview payouts, every participant's probabilities need to add up to 100% ({name}).":
    'Para antever os pagamentos, as probabilidades de cada participante têm de somar 100% ({name}).',
  'To preview payouts, give every participant a max bet above 0. The amount in play is the lowest max bet.':
    'Para antever os pagamentos, dá a cada participante uma aposta máxima acima de 0. A quantia em jogo é a aposta máxima mais baixa.',
  'Add at least two participants and one outcome to preview payouts.':
    'Junta pelo menos dois participantes e uma resposta para antever os pagamentos.',
  'Net payout for each participant, depending on how the wager resolves:':
    'Pagamento líquido de cada participante, consoante o resultado da aposta:',
  "By their own probabilities: each outcome's payout times how likely they think it is, added up":
    'Segundo as suas próprias probabilidades: o pagamento de cada resposta vezes a probabilidade que lhe dão, somados',
  Expected: 'Esperado',
  "{label} is what each participant should expect on average, going by their own probabilities: each outcome's payout multiplied by how likely they think it is, added up. Everyone who reports their honest belief expects to come out ahead. Who actually does depends on what happens.{link}":
    '{label} é o que cada participante deve esperar em média, segundo as suas próprias probabilidades: o pagamento de cada resposta multiplicado pela probabilidade que lhe dá, tudo somado. Quem declara a sua convicção honesta conta sair a ganhar. Quem de facto ganha depende do que acontecer.{link}',
  'More about expected value': 'Mais sobre o valor esperado',
  'Hide calculation': 'Ocultar o cálculo',
  'Show calculation': 'Mostrar o cálculo',
  'Why report honestly?': 'Porquê declarar honestamente?',
  'Expected payout = Σ probability × payout, over every outcome. Amounts in {symbol}.':
    'Pagamento esperado = Σ probabilidade × pagamento, sobre todas as respostas. Quantias em {symbol}.',

  Unknown: 'Desconhecido',
  Unresolved: 'Sem resultado',
  'Error:': 'Erro:',
  'Warning:': 'Aviso:',
  '{label} Probabilities do not add up to 100% for:':
    '{label} As probabilidades não somam 100% para:',
  'Please ensure all predictions sum to exactly 100% before resolving.':
    'Garante que todas as previsões somam exatamente 100% antes de dar o resultado.',
  '{label} The max bet is 0 for {names}. Payouts may not be meaningful.':
    '{label} A aposta máxima é 0 para {names}. Os pagamentos podem não fazer sentido.',
  '(occurred)': '(aconteceu)',
  Sum: 'Soma',
  "Others' average:": 'Média dos outros:',
  'Payout:': 'Pagamento:',
  '(nudged so that all payouts sum to zero)': '(ajustado para que todos os pagamentos somem zero)',
  "Brier score = Σ (probability − actual)², where actual is 1 for the outcome that occurred and 0 for every other outcome. Payout = amount in play × (others' average − own score) / 2. Amount in play: {amount}. Intermediate values are shown with up to four decimals.":
    'Pontuação de Brier = Σ (probabilidade − real)², em que real é 1 para a resposta que aconteceu e 0 para todas as outras. Pagamento = quantia em jogo × (média dos outros − pontuação própria) / 2. Quantia em jogo: {amount}. Os valores intermédios são mostrados com até quatro casas decimais.',
  'Payout Summary': 'Resumo dos pagamentos',
  'All participants have identical predictions. Therefore, all payouts are zero.':
    'Todos os participantes têm previsões iguais. Por isso, todos os pagamentos são zero.',
  'Amount in play:': 'Quantia em jogo:',
  '(the lowest max bet)': '(a aposta máxima mais baixa)',
  'Net Payouts': 'Pagamentos líquidos',
  'Lower is better: 0 is a perfect prediction, 2 the worst possible':
    'Menos é melhor: 0 é uma previsão perfeita, 2 a pior possível',
  'Brier score': 'Pontuação de Brier',
  Payout: 'Pagamento',
  'Simplified Settlements': 'Acertos simplificados',
  '{part} owes {part2} {part3}': '{part} deve a {part2} {part3}',
  'See the FAQ to understand {link}.': 'Vê as perguntas frequentes para perceber {link}.',
  'how these numbers are calculated': 'como se calculam estes números',
  'Error calculating payouts. Please check your inputs.':
    'Erro ao calcular os pagamentos. Verifica o que escreveste.',

  'Stakes:': 'Em jogo:',
  'Select stakes...': 'Escolher o que se aposta...',
  'Select Stakes': 'Escolher o que se aposta',
  'Search...': 'Procurar...',
  'No options found.': 'Não há opções.',
  'Non-monetary': 'Sem dinheiro',
  Currencies: 'Moedas',
  '{amount} (from {exact})': '{amount} (de {exact})',

  // Names of the stakes
  Cookies: 'Bolachas',
  cookie: 'bolacha',
  cookies: 'bolachas',
  Hugs: 'Abraços',
  hug: 'abraço',
  hugs: 'abraços',
  'I was wrong': 'Eu estava errado',
  "'I was wrong' admission": 'admissão de «Eu estava errado»',
  "'I was wrong' admissions": 'admissões de «Eu estava errado»',
  Other: 'Outro',
  unit: 'unidade',
  units: 'unidades',
  'Loser admits they were wrong': 'Quem perde admite que estava errado',
  'Specify in details field': 'Indicar nos detalhes',
  'UAE Dirham': 'Dirham dos EAU',
  'Australian Dollar': 'Dólar australiano',
  'Brazilian Real': 'Real brasileiro',
  'Canadian Dollar': 'Dólar canadiano',
  'Swiss Franc': 'Franco suíço',
  'Chilean Peso': 'Peso chileno',
  'Chinese Yuan': 'Yuan chinês',
  'Czech Koruna': 'Coroa checa',
  'Danish Krone': 'Coroa dinamarquesa',
  Euro: 'Euro',
  'British Pound': 'Libra esterlina',
  'Hong Kong Dollar': 'Dólar de Hong Kong',
  'Hungarian Forint': 'Florim húngaro',
  'Indonesian Rupiah': 'Rupia indonésia',
  'Israeli Shekel': 'Shekel israelita',
  'Indian Rupee': 'Rupia indiana',
  'Japanese Yen': 'Iene japonês',
  'South Korean Won': 'Won sul-coreano',
  'Mexican Peso': 'Peso mexicano',
  'Norwegian Krone': 'Coroa norueguesa',
  'New Zealand Dollar': 'Dólar neozelandês',
  'Polish Zloty': 'Zlóti polaco',
  'Saudi Riyal': 'Rial saudita',
  'Swedish Krona': 'Coroa sueca',
  'Singapore Dollar': 'Dólar de Singapura',
  'Thai Baht': 'Baht tailandês',
  'Turkish Lira': 'Lira turca',
  'Taiwan Dollar': 'Dólar de Taiwan',
  'US Dollar': 'Dólar dos EUA',
  'South African Rand': 'Rand sul-africano',

  // The FAQ
  here: 'aqui',
  'Why use this app instead of simple 1:1 odds?':
    'Porquê usar esta aplicação em vez de apostas simples de um para um?',
  'Simple 1:1 odds betting (e.g., "loser pays winner $10") only works well for binary outcomes with two participants who strongly disagree. This app handles nuanced situations: multiple participants and outcomes, close predictions (like 60% vs 80% chance of rain), and ensures fair payouts through a proper scoring rule. This means honestly reporting your true belief maximizes your expected payout—no need to exaggerate or hedge your predictions.':
    'As apostas simples de um para um (por exemplo, \\"quem perde paga 10 $ a quem ganha\\") só funcionam bem para resultados binários com dois participantes que discordam muito. Esta aplicação lida com situações mais finas: vários participantes e respostas, previsões próximas (como 60% contra 80% de probabilidade de chuva), e garante pagamentos justos através de uma regra de pontuação própria. Isto significa que declarar honestamente a tua convicção maximiza o teu pagamento esperado, sem precisares de exagerar ou de te precaver.',
  'Why should I bet on my beliefs?': 'Porque devo apostar nas minhas convicções?',
  "Talk is cheap. People often make confident claims not as a true expression of what they believe, but to impress others with their certainty. When being wrong costs nothing, there's little incentive to think carefully before speaking.":
    'Falar é fácil. Muitas vezes, as pessoas fazem afirmações confiantes não como expressão do que de facto acham, mas para impressionar os outros com a sua certeza. Quando estar errado não custa nada, há pouco incentivo para pensar bem antes de falar.',
  'Putting something at stake—even something small like cookies or bragging rights—encourages more honest and calibrated predictions. It helps us as individuals (and as a society) evolve toward thinking and saying more true things. As the saying goes: "Betting is a tax on bullshit."':
    'Pôr algo em jogo, mesmo algo pequeno como bolachas ou o direito de se gabar, incentiva previsões mais honestas e calibradas. Ajuda-nos, como indivíduos (e como sociedade), a pensar e a dizer mais coisas verdadeiras. Como se costuma dizer: \\"Apostar é um imposto sobre o disparate.\\"',
  'Are you promoting gambling? No.': 'Estão a promover o jogo de azar? Não.',
  "Gambling addiction is something that can destroy lives and is therefore nothing we want to encourage! If you may have a compulsive gambling habit please do not use this app. The purpose of Wager Calculator is accountability: helping people reflect on the confidence behind their claims and predictions. When there's even a small stake involved, people tend to moderate outlandish predictions and think more carefully about what they actually believe.":
    'O vício do jogo pode destruir vidas e por isso não é de todo algo que queiramos incentivar! Se achas que podes ter um problema de jogo compulsivo, por favor não uses esta aplicação. O objetivo da Calculadora de apostas é a responsabilização: ajudar as pessoas a refletir sobre a confiança por trás das suas afirmações e previsões. Quando há algo em jogo, mesmo pouco, as pessoas tendem a moderar previsões exageradas e a pensar melhor no que de facto acham.',
  'That being said, you don\'t have to bet money. This app supports stakes like "cookies," "hugs," or "I was wrong" (meaning the loser must tell the winner "I was wrong!" several times). You can even specify something custom using "other" and explain it in the wager details.':
    'Dito isto, não tens de apostar dinheiro. A aplicação permite apostar \\"bolachas\\", \\"abraços\\" ou \\"Eu estava errado\\" (ou seja, quem perde tem de dizer várias vezes a quem ganha \\"Eu estava errado!\\"). Até podes definir algo teu com \\"outro\\" e explicá-lo nos detalhes da aposta.',
  'Do I have to bet money? No.': 'Tenho de apostar dinheiro? Não.',
  'No, you don\'t have to bet money. This app supports stakes like "cookies," "hugs," or "I was wrong" (meaning the loser must tell the winner "I was wrong!" several times). You can even specify something custom using "other" and explain it in the wager details.':
    'Não, não tens de apostar dinheiro. A aplicação permite apostar \\"bolachas\\", \\"abraços\\" ou \\"Eu estava errado\\" (ou seja, quem perde tem de dizer várias vezes a quem ganha \\"Eu estava errado!\\"). Até podes definir algo teu com \\"outro\\" e explicá-lo nos detalhes da aposta.',
  'Why use Brier scoring?': 'Porquê usar a pontuação de Brier?',
  'Brier scoring is a "proper scoring rule," meaning participants maximize their expected payout by reporting their true beliefs. They will always perform worse if they make a prediction that does not match their real belief. This makes wagers fair and incentivizes honesty. Note that we use the original definition by Brier (with results between 0 and 2) because it\'s suitable for multi-categorical oucomes whereas the most well known definition (with results between 0 and 1) is only applicable to binary outcomes. You can read more about scoring rules {link}.':
    'A pontuação de Brier é uma \\"regra de pontuação própria\\", ou seja, os participantes maximizam o seu pagamento esperado declarando as suas verdadeiras convicções. Saem sempre pior se fizerem uma previsão que não corresponde ao que de facto acham. Isto torna as apostas justas e incentiva a honestidade. Repara que usamos a definição original de Brier (com resultados entre 0 e 2), porque serve para resultados com várias categorias, enquanto a definição mais conhecida (entre 0 e 1) só se aplica a resultados binários. Podes ler mais sobre regras de pontuação {link}.',
  'What if we all predict the same thing?': 'E se todos previrmos o mesmo?',
  'If all participants have identical predictions, everyone gets the same Brier score. Since payouts are based on differences in scores, all payouts will be zero.':
    'Se todos os participantes têm previsões iguais, todos têm a mesma pontuação de Brier. Como os pagamentos vêm das diferenças entre pontuações, todos os pagamentos serão zero.',
  'What happens if different participants choose different maximum bets?':
    'O que acontece se os participantes escolherem apostas máximas diferentes?',
  "The amount used will be the minimum of all participants' maximum bets. If Alice bets up to $10, Bob up to $15, and Carol up to $20, the maximum amount any player could lose is $10. There are no automatic side bets between different players.":
    'A quantia usada é o mínimo das apostas máximas de todos os participantes. Se a Alice aposta até 10 $, o Bob até 15 $ e a Carol até 20 $, o máximo que alguém pode perder é 10 $. Não há apostas paralelas automáticas entre pessoas.',
  'Why do my probabilities need to sum to 100%?':
    'Porque é que as minhas probabilidades têm de somar 100%?',
  'Probabilities represent your belief about which outcome will occur. Since exactly one outcome must occur, your probabilities must sum to 100%. The outcomes must be exhaustive (i.e. cover all possibilities) and mutually exclusive (i.e. only one of them resolves as true). If in doubt you can always add one outcome "Other" for results you did not anticipate.':
    'As probabilidades representam a tua convicção sobre qual das respostas vai acontecer. Como tem de acontecer exatamente uma, as probabilidades têm de somar 100%. As respostas têm de cobrir todas as possibilidades e excluir-se umas às outras (só uma se verifica). Em caso de dúvida, podes juntar uma resposta \\"Outro\\" para resultados que não previste.',
  'How are settlements simplified?': 'Como se simplificam os acertos?',
  "After calculating payouts, the app minimizes the number of transactions needed to achieve everyone's net payout. For example, if Alice owes Bob $5 and Bob owes Carol $5, the app simplifies it to Alice pays Carol $5 directly.":
    'Depois de calcular os pagamentos, a aplicação reduz ao mínimo o número de transferências necessárias. Por exemplo, se a Alice deve 5 $ ao Bob e o Bob deve 5 $ à Carol, a aplicação simplifica: a Alice paga 5 $ diretamente à Carol.',
  'Can I bet on more than two outcomes?': 'Posso apostar em mais de duas respostas?',
  'Yes! Brier scoring works for any number of mutually exclusive outcomes. Add up to 8 outcomes using the "Add Outcome" button.':
    'Sim! A pontuação de Brier funciona com qualquer número de respostas que se excluam umas às outras. Junta até 8 respostas com o botão \\"Juntar resposta\\".',
  '“Make ranges…” below the outcomes writes them for you, from the boundaries, and also for years, months and days. For the score, their order does not matter: a near miss counts like a far one.':
    '«Criar intervalos…», abaixo das respostas, escreve-os por ti a partir dos limites, também para anos, meses e dias. Para a pontuação, a ordem não importa: falhar por pouco conta como falhar por muito.',
  'Make ranges…': 'Criar intervalos…',
  'Make ranges': 'Criar intervalos',
  'What are the ranges about?': 'De que são os intervalos?',
  Numbers: 'Números',
  Years: 'Anos',
  Months: 'Meses',
  Days: 'Dias',
  Boundaries: 'Limites',
  'Boundary {n}': 'Limite {n}',
  'With each of these days, a new range starts.':
    'Em cada um destes dias começa um novo intervalo.',
  'With a space between them, such as {example}': 'Com um espaço entre eles, por exemplo {example}',
  'Unit of the number': 'Unidade do número',
  'Such as °C or km': 'Por exemplo °C ou km',
  'Perhaps it never happens': 'Talvez nunca aconteça',
  'For the score, the order of the ranges does not matter: a near miss counts like a far one.':
    'Para a pontuação, a ordem dos intervalos não importa: falhar por pouco conta como falhar por muito.',
  'This replaces the present outcomes and their numbers.':
    'Isto substitui as respostas atuais e os seus números.',
  'Use these outcomes': 'Usar estas respostas',
  'Enter at least one boundary.': 'Escreve pelo menos um limite.',
  '“{text}” is a whole range. Type only the boundaries, with a space between them.':
    '«{text}» é um intervalo inteiro. Escreve só os limites, com um espaço entre eles.',
  '“{text}” is not a number.': '«{text}» não é um número.',
  '“{text}” is not a year.': '«{text}» não é um ano.',
  '“{text}” is not a month.': '«{text}» não é um mês.',
  'This day does not exist.': 'Este dia não existe.',
  'These are {n} outcomes, and there can be at most {most}.':
    'São {n} respostas, e no máximo podem ser {most}.',
  'before {x}': 'antes de {x}',
  '{from} to {to}': '{from} a {to}',
  '{x} or later': '{x} ou mais tarde',
  never: 'nunca',
  'Can I wager on continuous values like temperature or a number?':
    'Posso apostar em valores contínuos, como a temperatura ou um número?',
  'Yes, by dividing the range into buckets.': 'Sim, dividindo o intervalo em partes.',
  '{label} You and a friend disagree on how long a meeting will run. Create these outcomes: "Under 30 minutes," "30-45 minutes," "45-60 minutes," and "Over 60 minutes." Each person assigns probabilities (e.g., you might predict 10% / 40% / 35% / 15%). When the meeting ends at 52 minutes, the "45-60 minutes" outcome wins and payouts are calculated normally.':
    '{label} Tu e um amigo discordam sobre quanto vai durar uma reunião. Criem estas respostas: \\"Menos de 30 minutos\\", \\"30-45 minutos\\", \\"45-60 minutos\\" e \\"Mais de 60 minutos\\". Cada um atribui probabilidades (por exemplo, podes prever 10% / 40% / 35% / 15%). Quando a reunião acaba aos 52 minutos, ganha a resposta \\"45-60 minutos\\" e os pagamentos são calculados normalmente.',
  'Example:': 'Exemplo:',
  'This approach works for any continuous value—just pick bucket boundaries that capture meaningful distinctions for your wager.':
    'Isto funciona para qualquer valor contínuo: basta escolher limites que captem diferenças com significado para a tua aposta.',
  "We're considering adding direct support for probability distributions as input. If you'd like this feature, please vote or comment {link}.":
    'Estamos a considerar permitir escrever diretamente distribuições de probabilidade. Se queres esta funcionalidade, vota ou comenta {link}.',
  '(Technical) Should I always report my true belief?':
    '(Técnico) Devo declarar sempre a minha verdadeira convicção?',
  'This is a technical corner case unlikely to affect most users. The short answer: yes, report your true belief—especially if participants decide on their predictions and stakes independently.':
    'Este é um caso técnico raro que dificilmente afeta a maioria. A resposta curta: sim, declara a tua verdadeira convicção, sobretudo se os participantes decidem as previsões e o que apostam de forma independente.',
  'Brier scoring maximizes your {word} (EV) when you report honestly. However, EV maximization assumes you value each dollar equally—whether it\'s your first or your thousandth. In reality, losing $1,000 often hurts more than winning $1,000 feels good. Economists call this "diminishing marginal utility of money."':
    'A pontuação de Brier maximiza o teu {word} (VE) quando declaras honestamente. Porém, maximizar o VE supõe que dás o mesmo valor a cada euro, seja o primeiro ou o milésimo. Na realidade, perder 1000 € costuma doer mais do que ganhar 1000 € sabe bem. Os economistas chamam a isto \\"utilidade marginal decrescente do dinheiro\\".',
  'expected value': 'valor esperado',
  'If all these conditions apply, you might rationally deviate from your true belief:':
    'Se todas estas condições se verificarem, pode ser racional afastares-te da tua verdadeira convicção:',
  "You see your opponent's probabilities and max stake before submitting yours":
    'Vês as probabilidades e a aposta máxima do adversário antes de enviares as tuas',
  "Your opponent won't adjust after seeing your submission":
    'O adversário não vai ajustar depois de ver o que enviaste',
  'Their max stake exceeds your financial comfort zone':
    'A aposta máxima dele excede o que te é confortável',
  'Avoiding large losses matters more to you than maximizing EV':
    'Evitar grandes perdas importa-te mais do que maximizar o VE',
  "In such cases, you could increase your stated max stake while slightly shifting your probability toward your opponent's—this caps your maximum loss while potentially increasing EV compared to a lower stake at your true belief. For more technical details, see {link}.":
    'Nesses casos, podias aumentar a tua aposta máxima declarada e deslocar um pouco a tua probabilidade para a do adversário: isto limita a tua perda máxima e pode aumentar o VE em relação a uma aposta menor com a tua verdadeira convicção. Para mais detalhes técnicos, vê {link}.',
  'this post': 'esta publicação',
  'How to avoid this issue:': 'Como evitar este problema:',
  '{label} We recommend this anyway to avoid gambling issues. When stakes are small (or things like cookies/bragging rights), the marginal utility concern disappears.':
    '{label} Recomendamos isto de qualquer forma, para evitar problemas de jogo. Quando a aposta é pequena (ou coisas como bolachas ou o direito de se gabar), a questão da utilidade marginal desaparece.',
  'Keep stakes small or non-monetary.': 'Apostem pouco, ou coisas que não sejam dinheiro.',
  '{label} Make all participants commit to predictions and stakes independently before revealing them. This removes the information asymmetry that enables the exploit.{__ACCOUNTS__}':
    '{label} Façam todos os participantes comprometer-se com as previsões e as apostas de forma independente, antes de as revelar. Isto elimina a assimetria de informação que permite o truque.{__ACCOUNTS__}',
  'Commit to predictions independently.': 'Comprometam-se com as previsões de forma independente.',
  'If you invite the others to a wager with your account, nobody sees the numbers of the others before it starts.':
    'Se convidares os outros para uma aposta com a tua conta, ninguém vê os números dos outros antes de começar.',
  'Why are payouts different for different resolutions? Is that fair?':
    'Porque é que os pagamentos mudam com o resultado? Isso é justo?',
  "This is exactly how Brier scoring works—and it's what makes it fair. Your payout depends on how accurate your prediction was relative to other participants, not on which outcome occurs.":
    'É exatamente assim que funciona a pontuação de Brier, e é o que a torna justa. O teu pagamento depende de quão certa foi a tua previsão em relação às dos outros, não de qual resposta acontece.',
  "If you assigned a high probability to an outcome that actually happened, your Brier score will be low (good). If you assigned low probability to what happened, your score will be high (bad). The difference between your score and everyone else's average determines your payout.":
    'Se deste uma probabilidade alta a uma resposta que aconteceu, a tua pontuação de Brier é baixa (bom). Se deste uma probabilidade baixa ao que aconteceu, é alta (mau). A diferença entre a tua pontuação e a média das outras determina o teu pagamento.',
  'This means different resolutions produce different payouts because they reward different predictions. If Alice predicted 80% for outcome A and Bob predicted 40%, one of them will be proven more accurate when we see which outcome occurs—and the payouts reflect that.':
    'Por isso, resultados diferentes dão pagamentos diferentes, porque recompensam previsões diferentes. Se a Alice previu 80% para a resposta A e o Bob 40%, um deles revela-se mais certeiro quando vemos o que acontece, e os pagamentos refletem-no.',
  'Note that every participant has a positive expected value by their own beliefs. Multiply the probability a participant assigns to each outcome by what they win or lose on that resolution, add it all up, and the result is never negative. With two participants it is even the same amount for both. That\'s why it\'s fair. Use "Preview payouts for each outcome" under Resolution to see this for your own wager.':
    'Repara que cada participante tem um valor esperado positivo segundo as suas próprias convicções. Multiplica a probabilidade que um participante dá a cada resposta pelo que ganha ou perde nesse resultado, soma tudo, e o total nunca é negativo. Com dois participantes, é até igual para os dois. Por isso é justo. Usa \\"Antever os pagamentos de cada resposta\\", em Resultado, para ver isto na tua aposta.',
  'What is expected value (EV)?': 'O que é o valor esperado (VE)?',
  'Expected value is what you would win or lose on average if the wager were repeated many times. Take each possible resolution, multiply your payout for it by how likely you think it is, and add everything up.':
    'O valor esperado é o que ganharias ou perderias em média se a aposta se repetisse muitas vezes. Para cada resultado possível, multiplica o teu pagamento pela probabilidade que lhe dás, e soma tudo.',
  '{label} Alice says 70% Yes and Bob says 40% Yes, with $10 in play. If Yes happens Alice wins $2.70, if No happens she loses $3.30. Her expected value is 0.7 × 2.70 + 0.3 × (−3.30) = +$0.90. Bob, by his own probabilities, also expects +$0.90: 0.4 × (−2.70) + 0.6 × 3.30.':
    '{label} A Alice diz 70% Sim e o Bob 40% Sim, com 10 $ em jogo. Se for Sim, a Alice ganha 2,70 $; se for Não, perde 3,30 $. O valor esperado dela é 0,7 × 2,70 + 0,3 × (−3,30) = +0,90 $. O Bob, segundo as suas probabilidades, também espera +0,90 $: 0,4 × (−2,70) + 0,6 × 3,30.',
  "Both can expect to come out ahead at the same time because expected value is computed from each person's {word} beliefs. Only one of them is actually closer to the truth, and that person will tend to win.":
    'Ambos podem contar sair a ganhar ao mesmo tempo porque o valor esperado se calcula com as convicções {word} de cada um. Só um está de facto mais perto da verdade, e essa pessoa tende a ganhar.',
  own: 'próprias',
  'Brier scoring is designed so that your expected value is highest when you report exactly what you believe. Any other report lowers it by (amount in play / 2) × the squared distance between your report and your belief. Use "Preview payouts for each outcome" under Resolution to see the expected values for your wager and to try shading a prediction.':
    'A pontuação de Brier é feita para que o teu valor esperado seja o maior quando dizes exatamente o que achas. Qualquer outra declaração baixa-o em (quantia em jogo / 2) × o quadrado da distância entre o que declaras e o que achas. Usa \\"Antever os pagamentos de cada resposta\\", em Resultado, para veres os valores esperados da tua aposta e experimentar mexer numa previsão.',
  'How can everyone expect to win at the same time?':
    'Como podem todos contar ganhar ao mesmo tempo?',
  'They can all be right—about their expected value! Expected value is calculated based on {word}, not on some objective "true" probability.':
    'Podem estar todos certos, quanto ao seu valor esperado! O valor esperado calcula-se com base {word}, não numa probabilidade \\"verdadeira\\" objetiva.',
  'your own beliefs': 'nas tuas próprias convicções',
  "If you believe there's a 60% chance of rain and I believe there's an 80% chance, we're both acting rationally based on our different information or interpretations. If you think your 60% prediction is incorrect then fix it, either increase or decrease it! Everyone who reports their honest belief has a positive EV (expected value); with two participants it is even the same amount for both. This doesn't mean everyone is equally correct—it means everyone is equally incentivized to be honest.":
    'Se achas que há 60% de probabilidade de chuva e eu acho que há 80%, estamos ambos a agir racionalmente com a nossa informação ou interpretação. Se achas que os teus 60% estão errados, corrige: aumenta ou baixa! Quem declara a sua convicção honesta tem um VE (valor esperado) positivo; com dois participantes, é até igual para os dois. Isto não significa que todos estejam igualmente certos, mas que todos têm o mesmo incentivo para ser honestos.',
  "After the outcome is revealed, we'll see whose prediction was actually better. The person who was more accurate gets paid, but beforehand, everyone expects to come out ahead by their own lights.":
    'Depois de se saber o resultado, vemos de quem era de facto a melhor previsão. Quem foi mais certeiro recebe, mas antes, cada um conta sair a ganhar segundo o que acha.',
  'How can you assign a probability to a single event?':
    'Como se dá uma probabilidade a um acontecimento único?',
  'Probability here represents your confidence or degree of belief, not a frequency. When you say "40% chance Tom wins the election," you\'re expressing your uncertainty given the information you have.':
    'Aqui, a probabilidade representa a tua confiança ou grau de crença, não uma frequência. Quando dizes \\"40% de probabilidade de o Tom ganhar a eleição\\", estás a exprimir a tua incerteza com a informação que tens.',
  "Think of it this way: if you take all your wagers where you assign 40% probability then you expect to win 40% of those wagers. Or more practically: saying 40% means you'd consider it roughly fair if someone offered you 3:2 odds ($2 bet pays $5 total if Tom wins the election).":
    'Pensa assim: de todas as apostas em que dás 40%, esperas ganhar 40%. Ou, de forma mais prática: dizer 40% significa que acharias mais ou menos justo que te oferecessem 3:2 (apostar 2 $ paga 5 $ no total se o Tom ganhar a eleição).',
  'Probabilities aren\'t just for repeatable events like coin flips. They\'re a useful way to quantify uncertainty about anything—elections, one-time negotiations, whether your friend will arrive on time. Being precise about your uncertainty (40% rather than "maybe") helps you think more clearly and makes your predictions falsifiable.':
    'As probabilidades não servem só para acontecimentos repetíveis, como atirar moedas. São uma forma útil de quantificar a incerteza sobre qualquer coisa: eleições, uma negociação única, se o teu amigo vai chegar a horas. Ser preciso sobre a tua incerteza (40% em vez de \\"talvez\\") ajuda-te a pensar com mais clareza e torna as tuas previsões verificáveis.',
  "This interpretation of probability is called {part} probability. It can be applied to anything, even situations where for many people {part2} probability seems more intuitive, like the probability of gettings heads on the flip of a fair coin. The probability is 50% both because it's the proportion of heads that will turn up in the long run and because it's the strength of your belief that the next flip will turn up heads.":
    'Esta interpretação da probabilidade chama-se probabilidade {part}. Pode aplicar-se a tudo, mesmo a situações em que a muitas pessoas a probabilidade {part2} parece mais intuitiva, como a de sair cara ao atirar uma moeda equilibrada. A probabilidade é 50% tanto porque é a proporção de caras a longo prazo como porque é a força da tua crença de que o próximo lançamento dá cara.',
  Bayesian: 'bayesiana',
  Frequentist: 'frequencista',
  'Is my data stored on the server?': 'Os meus dados são guardados no servidor?',
  'Is my data stored on the server? No.': 'Os meus dados são guardados no servidor? Não.',
  'Only what you save in an account, see {link}. Everything else stays in your browser. When you share a wager, all the data is encoded in the URL itself.':
    'Só o que guardas numa conta, vê {link}. Tudo o resto fica no teu navegador. Quando partilhas uma aposta, todos os dados estão codificados no próprio endereço.',
  'No data is stored on any server. All calculations happen in your browser. When you share a wager, all the data is encoded in the URL itself.':
    'Nenhum dado é guardado em servidor algum. Todos os cálculos são feitos no teu navegador. Quando partilhas uma aposta, todos os dados estão codificados no próprio endereço.',
  'How does sharing work?': 'Como funciona a partilha?',
  "All data is compressed and stored in the URL anchor (the part after #), which never leaves your browser or gets sent to any server. When you share the URL (e.g. via a messenger app), others see exactly what you see. If they make changes, they'll have a new URL to share back with you—nothing is synced automatically{__ACCOUNTS__}":
    'Todos os dados são comprimidos e guardados na âncora do endereço (a parte depois de #), que nunca sai do teu navegador nem é enviada a um servidor. Quando partilhas o endereço (por exemplo, numa aplicação de mensagens), os outros veem exatamente o que tu vês. Se fizerem alterações, terão um endereço novo para te enviar de volta: nada é sincronizado automaticamente{__ACCOUNTS__}',
  '. With an account, you can invite the others to a wager instead: then all of you see the same.':
    '. Com uma conta, podes antes convidar os outros para uma aposta: assim todos veem o mesmo.',
  "since there's no server storage.": 'pois não há armazenamento no servidor.',
  'How exactly is everything calculated?': 'Como é que tudo é calculado exatamente?',
  'Brier scoring is a proper scoring rule that incentivizes honest probability assessments. Lower scores mean "better prediction" (0 = perfect, 2 = worst possible). Note that we use the original definition by Brier (with results between 0 and 2) because it\'s suitable for multi-categorical oucomes whereas the most well known definition (with results between 0 and 1) is only applicable to binary outcomes. You can read more about scoring rules {link}.':
    'A pontuação de Brier é uma regra de pontuação própria que incentiva avaliações honestas de probabilidade. Pontuações mais baixas significam \\"melhor previsão\\" (0 = perfeita, 2 = a pior possível). Repara que usamos a definição original de Brier (com resultados entre 0 e 2), porque serve para resultados com várias categorias, enquanto a definição mais conhecida (entre 0 e 1) só se aplica a resultados binários. Podes ler mais sobre regras de pontuação {link}.',
  'The Formula': 'A fórmula',
  'For each participant, we calculate their Brier score:':
    'Para cada participante, calculamos a sua pontuação de Brier:',
  '{label} = number of instances (always 1 for a single wager)':
    '{label} = número de casos (sempre 1 numa só aposta)',
  '{label} = number of possible outcomes': '{label} = número de respostas possíveis',
  '{label} = predicted probability for outcome i (as decimal, e.g., 0.7 for 70%)':
    '{label} = probabilidade prevista para a resposta i (em decimal, por exemplo, 0,7 para 70%)',
  '{label} = 1 if outcome i occurs, 0 otherwise':
    '{label} = 1 se a resposta i acontecer, 0 caso contrário',
  'Calculating Payouts': 'Cálculo dos pagamentos',
  'Payouts reward better predictions relative to other participants:':
    'Os pagamentos recompensam previsões melhores do que as dos outros participantes:',
  'Payout = (amount_in_play) × (avg_others_brier - my_brier) / 2':
    'Pagamento = (quantia_em_jogo) × (média_brier_dos_outros - o_meu_brier) / 2',
  'Division by 2 ensures the maximum payout cannot exceed your maximum bet (since the worst possible Brier score is 2).':
    'A divisão por 2 garante que o pagamento não excede a tua aposta máxima (pois a pior pontuação de Brier possível é 2).',
  'Worked Example': 'Exemplo resolvido',
  'Artem, Baani and Chau are hosting a party and they disagree in their predictions how many people will attend.':
    'O Artem, a Baani e o Chau organizam uma festa e discordam nas previsões de quantas pessoas vão aparecer.',
  'Artem is willing to bet a max of $50, Baani $40 and Chau $30, therefore the amount that is used is $30 (the minimum of all participants).':
    'O Artem aposta no máximo 50 $, a Baani 40 $ e o Chau 30 $, por isso a quantia usada é 30 $ (o mínimo de todos).',
  'They classify their prediction into three buckets "Less than 5 guests", "Between 5 and 10 guests" and "More than 10 guests".':
    'Classificam as previsões em três partes: \\"Menos de 5 convidados\\", \\"Entre 5 e 10 convidados\\" e \\"Mais de 10 convidados\\".',
  'Predictions:': 'Previsões:',
  'Artem: 70% less than 5 guests, 20% 5-10 guests and 10% more than 10 guests.':
    'Artem: 70% menos de 5 convidados, 20% 5-10 convidados e 10% mais de 10 convidados.',
  'Baani: 10% less than 5 guests, 80% 5-10 guests and 10% more than 10 guests.':
    'Baani: 10% menos de 5 convidados, 80% 5-10 convidados e 10% mais de 10 convidados.',
  'Chau: 20% less than 5 guests, 60% 5-10 guests and 20% more than 10 guests.':
    'Chau: 20% menos de 5 convidados, 60% 5-10 convidados e 20% mais de 10 convidados.',
  '{label} 9 people come to the party.': '{label} Vêm 9 pessoas à festa.',
  'Outcome:': 'Resultado:',
  'Brier Scores:': 'Pontuações de Brier:',
  'Payouts:': 'Pagamentos:',
  'Baani had the best (lowest) Brier score and receives $9.45; Chau receives $5.40. Artem had the worst (highest) Brier score and pays out to both of them.':
    'A Baani teve a melhor pontuação de Brier (a mais baixa) e recebe 9,45 $; o Chau recebe 5,40 $. O Artem teve a pior (a mais alta) e paga a ambos.',
  'See this example in action: {link}': 'Vê este exemplo em ação: {link}',
  'Open interactive example': 'Abrir o exemplo interativo',

  // The FAQ of "How sure are you?"
  'How does it work?': 'Como funciona?',
  'You are asked, again and again, which you would rather have: win a prize if the claim turns out true, or win the same prize if a spinner lands in a shaded part that wins, say, 40% of the time (for chances under 10% or over 90%, one ball is drawn at random from a grid of balls, some of them winners, instead). Because the prize is the same either way, only your sense of how likely the claim is can decide. Prefer the claim and you think it is more likely than 40%; prefer the spinner and you think it is less likely.':
    'Perguntam-te, várias vezes, o que preferes: ganhar um prémio se a afirmação se revelar verdadeira, ou ganhar o mesmo prémio se uma roleta parar numa parte sombreada que ganha, por exemplo, 40% das vezes (para probabilidades abaixo de 10% ou acima de 90%, tira-se antes ao acaso uma bola de uma grelha de bolas, algumas delas premiadas). Como o prémio é o mesmo nos dois casos, só a tua noção de quão provável é a afirmação pode decidir. Se preferes a afirmação, achas que é mais provável do que 40%; se preferes a roleta, achas que é menos provável.',
  'The chance moves (the shaded part grows or shrinks, or more or fewer balls win) until the tool finds where you stop being sure which you prefer, and the stretch in between is your range. “I can’t separate these” is an honest answer: it sends the search further out, it does not end it.':
    'A probabilidade vai mudando (a parte sombreada cresce ou encolhe, ou há mais ou menos bolas premiadas) até a ferramenta encontrar onde deixas de ter certeza do que preferes, e o trecho entre os dois é o teu intervalo. «Não consigo distinguir» é uma resposta honesta: faz a procura ir mais longe, não a termina.',
  'A quick run takes about six questions. A thorough run takes around fifteen to eighteen and comes out tighter. Nothing here is a wager, and nobody pays anything.':
    'Uma ronda rápida tem cerca de seis perguntas. Uma ronda cuidada tem cerca de quinze a dezoito e dá um resultado mais apertado. Nada aqui é uma aposta, e ninguém paga nada.',
  'Why do the chances jump in odd steps?':
    'Porque é que as probabilidades saltam em passos estranhos?',
  'Moving from 1% to 2% is a big change in what you believe; moving from 50% to 51% is not. So the search steps evenly in {word} (for example 50%, 25%, 10%, 4%, 1%) instead of halving percentages. The same number of questions then gives real resolution in the tails as well as in the middle.':
    'Passar de 1% para 2% é uma grande mudança no que achas; passar de 50% para 51% não é. Por isso, a procura avança em passos iguais em {word} (por exemplo 50%, 25%, 10%, 4%, 1%) em vez de dividir percentagens ao meio. Assim, o mesmo número de perguntas dá boa resolução tanto nos extremos como no meio.',
  'log-odds': 'log-odds',
  'The width of your range and the best single guess are measured the same way. The best guess is the middle of the range in log-odds, which is the middle in odds, not in percent. A range of 1% to 10% runs from odds of about 1 to 99 to odds of about 1 to 9; the middle is odds of about 1 to 30, which is 3.2%, the same factor (about 3.3) from each end. The middle in percent, 5.5%, would sit much closer to the 10% end.':
    'A largura do teu intervalo e o melhor palpite único medem-se da mesma forma. O melhor palpite é o meio do intervalo em log-odds, ou seja, o meio em odds, não em percentagem. Um intervalo de 1% a 10% vai de odds de cerca de 1 para 99 até cerca de 1 para 9; o meio são odds de cerca de 1 para 30, que é 3,2%, o mesmo fator (cerca de 3,3) até cada extremo. O meio em percentagem, 5,5%, ficaria muito mais perto do extremo de 10%.',
  'Why a range and not one number?': 'Porquê um intervalo e não um número?',
  'Nearby chances feel the same, so a single number would claim more precision than anyone has. The range is the stretch where you could not tell which you preferred. A wide range is honest uncertainty, not a mistake; a narrow one means you were sure.':
    'Probabilidades próximas parecem iguais, por isso um único número afirmaria mais precisão do que alguém tem. O intervalo é o trecho em que não conseguias dizer o que preferias. Um intervalo largo é incerteza honesta, não um erro; um estreito significa que tinhas certeza.',
  'Answers that do not fit together are not refused or corrected. They show up as extra width, and the pairs that contradict each other are listed so you can drop an answer you misclicked.':
    'Respostas que não batem certo entre si não são recusadas nem corrigidas. Aparecem como largura extra, e os pares que se contradizem são listados para poderes retirar uma resposta em que tocaste por engano.',
  'Afterwards you can set a number of your own. It is kept next to what your answers implied, so the two can be compared, and it is the number “Bet on this” uses.':
    'Depois podes definir um número teu. Fica ao lado do que as tuas respostas indicavam, para se poderem comparar, e é o número que «Apostar nisto» usa.',
  'Why am I asked to name a stake?': 'Porque me pedem para indicar uma quantia?',
  'Only to make you take the questions seriously: pick an amount big enough that you would genuinely think before answering. The amount does not feed into any calculation, because the prize is the same in both options and so cancels out.':
    'Só para levares as perguntas a sério: escolhe uma quantia suficientemente grande para pensares a sério antes de responder. A quantia não entra em nenhum cálculo, porque o prémio é o mesmo nas duas opções e por isso anula-se.',
}
export default calculator
