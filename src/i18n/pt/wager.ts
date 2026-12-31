/** The page of a wager or prediction, its forms, and the questions to the others */
const wager = {
  // Questions to the others
  'Disputed.': 'Contestado.',
  'It does not count until all agree.': 'Não conta até todos concordarem.',
  'Who agrees': 'Quem concorda',
  'no answer yet': 'ainda sem resposta',
  agree: 'concordo',
  'do not agree': 'não concordo',
  agrees: 'concorda',
  'does not agree': 'não concorda',
  'All have to agree until {time}. Silence does not count.':
    'Todos têm de concordar até {time}. O silêncio não conta.',
  'Until all agree, the present result goes on counting.':
    'Até todos concordarem, o resultado atual continua a contar.',
  'Proposed: {time}': 'Proposto: {time}',
  'Withdraw the proposal': 'Retirar a proposta',
  'Withdraw the proposal?': 'Retirar a proposta?',
  'All answers to it are gone, and everything stays as it is. It can be proposed again.':
    'Todas as respostas a ela desaparecem, e tudo fica como está. Pode ser proposta outra vez.',
  Withdraw: 'Retirar',
  'Change my answer': 'Mudar a minha resposta',
  'Answer the question': 'Responder à pergunta',
  'Until now, you agree.': 'Até agora, concordas.',
  'Until now, you do not agree.': 'Até agora, não concordas.',
  'With your yes, the wager is cancelled at once, and you cannot undo this.':
    'Com o teu sim, a aposta é cancelada de imediato, e não podes desfazer isto.',
  'With your yes, it counts at once.': 'Com o teu sim, conta de imediato.',
  'If you do not agree, it does not count, and all see that.':
    'Se não concordares, não conta, e todos veem isso.',
  'If you do not agree, everything stays as it is.': 'Se não concordares, tudo fica como está.',
  'It needs your answer: silence does not count.':
    'É preciso a tua resposta: o silêncio não conta.',
  'Silence does not count.': 'O silêncio não conta.',
  'If you do not answer, that counts as a yes soon.':
    'Se não responderes, isso conta em breve como um sim.',
  'If they do not answer, that counts as a yes soon.':
    'Se não responderem, isso conta em breve como um sim.',
  'If you do not answer, that counts as a yes after {time}.':
    'Se não responderes, isso conta como um sim depois de {time}.',
  'If they do not answer, that counts as a yes after {time}.':
    'Se não responderem, isso conta como um sim depois de {time}.',
  'Somebody who has left': 'Alguém que saiu',
  'Somebody with a deleted account': 'Alguém com a conta eliminada',
  'You propose “{result}”.': 'Propões «{result}».',
  '{name} proposes “{result}”.': '{name} propõe «{result}».',
  'You propose another result': 'Propões outro resultado',
  '{name} proposes another result': '{name} propõe outro resultado',
  'You propose a result': 'Propões um resultado',
  '{name} proposes a result': '{name} propõe um resultado',
  'You propose to cancel the wager': 'Propões cancelar a aposta',
  '{name} proposes to cancel the wager': '{name} propõe cancelar a aposta',
  'You propose to change the text': 'Propões mudar o texto',
  '{name} proposes to change the text': '{name} propõe mudar o texto',
  'You propose that this wager is not shown any more to {group}':
    'Propões que esta aposta deixe de ser mostrada a {group}',
  '{name} proposes that this wager is not shown any more to {group}':
    '{name} propõe que esta aposta deixe de ser mostrada a {group}',
  'You propose to show this wager to {group}': 'Propões mostrar esta aposta a {group}',
  '{name} proposes to show this wager to {group}': '{name} propõe mostrar esta aposta a {group}',
  'whether to cancel the wager': 'se se cancela a aposta',
  'whether to change the text': 'se se muda o texto',
  'who sees the wager': 'quem vê a aposta',
  'The wager is cancelled.': 'A aposta está cancelada.',
  'It is cancelled when all in it have agreed.': 'É cancelada quando todos nela concordarem.',
  'The wager is not cancelled: the proposal is over.':
    'A aposta não é cancelada: a proposta terminou.',
  'The text is changed.': 'O texto foi mudado.',
  'It changes when all have agreed.': 'Muda quando todos concordarem.',
  'The text stays as it is: the proposal is over.': 'O texto fica como está: a proposta terminou.',
  '{name} sees this wager now.': '{name} agora vê esta aposta.',
  '{name} does not see this wager any more.': '{name} já não vê esta aposta.',
  'It counts when all have agreed.': 'Conta quando todos concordarem.',
  'Nothing changes about who sees the wager: the proposal is over.':
    'Nada muda sobre quem vê a aposta: a proposta terminou.',
  'You agree.': 'Concordas.',
  'You do not agree.': 'Não concordas.',
  '{name} agrees.': '{name} concorda.',
  '{name} does not agree.': '{name} não concorda.',
  'The result counts now: {resultInWords}.': 'O resultado já conta: {resultInWords}.',
  'The proposal is withdrawn.': 'A proposta foi retirada.',
  'Outcome {value}': 'Resposta {value}',
  'Propose something else': 'Propor outra coisa',
  'Correct the result': 'Corrigir o resultado',

  // What a proposal means
  'Known since {day}': 'Conhecido desde {day}',
  '{group} has {members}. You are in it.': '{group} tem {members}. Estás nele.',
  '{group} has {members}. You are not in it.': '{group} tem {members}. Não estás nele.',
  'The whole wager, once it has started: the numbers, notes and amounts of everybody, the result, who does not agree to it, and who has paid. Before the start, they see what it is about and who has made it, but no numbers.':
    'A aposta toda, depois de começar: os números, notas e quantias de todos, o resultado, quem não concorda com ele e quem pagou. Antes do início, veem do que trata e quem a criou, mas nenhum número.',
  'Everybody in the group can read it, also people who join later.':
    'Todas as pessoas do grupo a podem ler, também quem entrar mais tarde.',
  'What somebody has opened can stay on their device, even if the group does not see it any more.':
    'O que alguém abriu pode ficar no seu dispositivo, mesmo que o grupo já não o veja.',
  'Numbers outside of the wagers stay hidden, unless people share these themselves.':
    'Os números fora das apostas ficam escondidos, a menos que as pessoas os partilhem.',
  'Now:': 'Agora:',
  'Proposed:': 'Proposto:',
  'Careful: {names} are the names of other outcomes now.': {
    one: 'Atenção: {names} é agora o nome de outra resposta.',
    other: 'Atenção: {names} são agora os nomes de outras respostas.',
  },
  'The numbers of all stay where they are, so they mean something else then.':
    'Os números de todos ficam onde estão, por isso passam a significar outra coisa.',
  'But who pays whom stays the same.': 'Mas quem paga a quem continua igual.',
  'Your {percent} for “{from}” then counts for “{to}”.':
    'Os teus {percent} para «{from}» passam a contar para «{to}».',
  'Your numbers for “{from}” then count for “{to}”.':
    'Os teus números para «{from}» passam a contar para «{to}».',
  'The result “{from}” then reads “{to}”.': 'O resultado «{from}» passa a ler-se «{to}».',
  'The numbers and amounts of all stay as they are, and so does who pays whom with the present result.':
    'Os números e quantias de todos ficam como estão, e também quem paga a quem com o resultado atual.',
  'The numbers and amounts of all stay as they are.':
    'Os números e quantias de todos ficam como estão.',
  'This counts what is received already: {names}.':
    'Isto conta com o que já foi recebido: {names}.',
  'Nothing is left to pay.': 'Não falta pagar nada.',
  'Nobody has to pay.': 'Ninguém tem de pagar.',
  'Without a valid result, nothing counts, and there are no scores. What was paid goes back:':
    'Sem resultado válido, nada conta, e não há pontuações. O que foi pago volta:',
  'Who would have to pay': 'Quem teria de pagar',
  'Nobody has to pay, and there are no scores: without a valid result, nothing counts.':
    'Ninguém tem de pagar, e não há pontuações: sem resultado válido, nada conta.',
  'The wager started on {time}, when the result was known already. {strong}':
    'A aposta começou em {time}, quando o resultado já se sabia. {strong}',
  'It would count all the same.': 'Contaria na mesma.',
  'So it would not count.': 'Por isso não contaria.',
  'You win and lose nothing': 'Não ganhas nem perdes nada',
  'You win {amount}': 'Ganhas {amount}',
  'You lose {amount}': 'Perdes {amount}',
  '{name} wins and loses nothing': '{name} não ganha nem perde nada',
  '{name} wins {amount}': '{name} ganha {amount}',
  '{name} loses {amount}': '{name} perde {amount}',
  '{names} bet up to {amount} each.': '{names} apostam até {amount} cada.',
  'If it is cancelled, this goes:': 'Se for cancelada, desaparece isto:',
  'With the present result, nobody wins or loses anything there.':
    'Com o resultado atual, ninguém ganha nem perde nada nela.',
  'If it is cancelled, nobody can win or lose that.':
    'Se for cancelada, ninguém pode ganhar nem perder isso.',
  'What goes': 'O que desaparece',
  'After that:': 'Depois disso:',
  'Everybody goes on seeing the numbers, and they still count for the own scores.':
    'Todos continuam a ver os números, e estes continuam a contar para as pontuações de cada um.',

  // To cancel
  'Cancel the wager': 'Cancelar a aposta',
  'Cancel the wager?': 'Cancelar a aposta?',
  'It is cancelled at once, as nobody else in it has an account. You cannot undo this.':
    'É cancelada de imediato, pois mais ninguém nela tem conta. Não podes desfazer isto.',
  'This needs a yes of {names} within 7 days. One no, or a proposed result, ends the proposal. As long as it is open, nobody can propose to change the text.':
    'Isto precisa de um sim de {names} em 7 dias. Um não, ou um resultado proposto, termina a proposta. Enquanto estiver aberta, ninguém pode propor mudar o texto.',
  'Cancel it for good': 'Cancelar de vez',
  'Propose it': 'Propor',

  // Another text
  'Write down the claim.': 'Escreve a afirmação.',
  'Each outcome needs a name.': 'Cada resposta precisa de um nome.',
  'Nothing is different yet.': 'Ainda nada é diferente.',
  'Propose a change': 'Propor uma alteração',
  Propose: 'Propor',
  'You can only propose something with one.': 'Só podes propor algo com uma conta.',
  'All have bet on the present text.': 'Todos apostaram com o texto atual.',
  'Until it is decided, the present text counts.': 'Até ser decidido, conta o texto atual.',
  'People have bet on them, so you can rename them, but not add or remove any.':
    'Há quem tenha apostado nelas, por isso podes mudar-lhes o nome, mas não juntar nem remover.',
  'There is a result, so you can rename them, but not add or remove any.':
    'Há um resultado, por isso podes mudar-lhes o nome, mas não juntar nem remover.',
  'There are older numbers for them, so you can rename them, but not add or remove any.':
    'Há números anteriores para elas, por isso podes mudar-lhes o nome, mas não juntar nem remover.',
  'What changes': 'O que muda',
  'If all agree': 'Se todos concordarem',

  // Editing and new numbers
  'You have saved other numbers in the meantime, perhaps on another device: {numbers}. Those in this form are not saved. “Save” replaces the others with them, “Cancel” keeps the others.':
    'Guardaste outros números entretanto, talvez noutro dispositivo: {numbers}. Os deste formulário não estão guardados. «Guardar» substitui os outros por estes, «Cancelar» mantém os outros.',
  'Your numbers are not saved. See above who takes part now, then save again.':
    'Os teus números não foram guardados. Vê acima quem participa agora e guarda outra vez.',
  'Who takes part: {statesInWords}. Nobody notices that you change something.':
    'Quem participa: {statesInWords}. Ninguém repara que mudas algo.',
  'You and your guests bet at most': 'Tu e as tuas pessoas sem conta apostam no máximo',
  'What do you think now?': 'O que achas agora?',
  'The wager stays as it is.': 'A aposta fica como está.',
  'What has changed?': 'O que mudou?',
  'Others have agreed to the text and the outcomes, so only the day can change here. For the rest, choose “Propose a change” in “More”: all have to agree.':
    'Há quem tenha concordado com o texto e as respostas, por isso aqui só se pode mudar o dia. Para o resto, escolhe «Propor uma alteração» em «Mais»: todos têm de concordar.',
  'Your numbers for the new outcomes': 'Os teus números para as respostas novas',
  'Other outcomes need other numbers. These replace your entry and count from now on.':
    'Outras respostas precisam de outros números. Estes substituem a tua entrada e contam a partir de agora.',

  // The log
  'The numbers of the wager are not here, as the result was known before it. The wager counts all the same.':
    'Os números da aposta não estão aqui, pois o resultado já se sabia antes dela. A aposta conta na mesma.',
  'The result was known before the first number.':
    'O resultado já se sabia antes do primeiro número.',
  'Probability of “{label}”': 'Probabilidade de «{label}»',
  'Probability of “{label}” over time. The table below has the same numbers.':
    'Probabilidade de «{label}» ao longo do tempo. A tabela abaixo tem os mesmos números.',
  'Choose a name to see that line better.': 'Escolhe um nome para veres melhor essa linha.',
  'The numbers as a table': 'Os números numa tabela',
  When: 'Quando',
  Who: 'Quem',
  Probability: 'Probabilidade',
  'Entry of {time} deleted': 'Entrada de {time} eliminada',
  'Delete this entry?': 'Eliminar esta entrada?',
  '“{numbers}” of {time} will be gone. You cannot undo this.':
    '«{numbers}» de {time} vai desaparecer. Não podes desfazer isto.',
  'Your score changes with it.': 'A tua pontuação muda com isto.',
  'waiting to be sent': 'à espera de envio',
  'Delete the entry of {time}': 'Eliminar a entrada de {time}',
  '{time} · only you see these numbers': '{time} · só tu vês estes números',
  'Wager · waiting for answers': 'Aposta · à espera de respostas',
  'nothing to pay': 'nada a pagar',
  '{won}, Brier score {value}': '{won}, pontuação de Brier {value}',
  'were ready to bet {amount}': 'estavam prontos a apostar {amount}',
  'was ready to bet {amount}': 'estava pronto a apostar {amount}',
  'Started {time}': 'Começou em {time}',
  'Wager · up to {amount} each': 'Aposta · até {amount} cada',
  cancelled: 'cancelada',
  'Since {time}. Nobody pays anything for it.': 'Desde {time}. Ninguém paga nada por ela.',
  'It does not count: when it started, the result was known already.':
    'Não conta: quando começou, o resultado já se sabia.',
  'win {amount}': 'ganha {amount}',
  'lose {amount}': 'perde {amount}',
  'wins {amount}': 'ganha {amount}',
  'loses {amount}': 'perde {amount}',

  // The page
  Payments: 'Pagamentos',
  'The result is cleared. What is received counts for the next result.':
    'O resultado foi retirado. O que foi recebido conta para o próximo resultado.',
  'The wager waits for answers. You see its numbers once it has started.':
    'A aposta espera por respostas. Vês os números quando tiver começado.',
  'no score': 'sem pontuação',
  'score {number}. {comparison}': 'pontuação {number}. {comparison}',
  '0 is perfect, 2 is the worst. Each number counts for as long as it was the last one.':
    '0 é perfeito, 2 é o pior. Cada número conta enquanto foi o último.',
  'Your score: {number}. {comparison}': 'A tua pontuação: {number}. {comparison}',
  '0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it, also those outside of the wager.':
    '0 é perfeito, 2 é o pior. Cada um dos teus números conta pelo tempo que o mantiveste, também os de fora da aposta.',
  '0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it.':
    '0 é perfeito, 2 é o pior. Cada um dos teus números conta pelo tempo que o mantiveste.',
  'Without a valid result there is no score.': 'Sem resultado válido não há pontuação.',
  'Your score is in your own copy, once that has a result.':
    'A tua pontuação está na tua própria cópia, quando ela tiver um resultado.',
  'You have no score of your own: the result was known before your first number.':
    'Não tens pontuação própria: o resultado já se sabia antes do teu primeiro número.',
  'There is no score: the result was known before your first number.':
    'Não há pontuação: o resultado já se sabia antes do teu primeiro número.',
  'If you do not trust it, you can cancel the wager under “Log”, if all in it agree.':
    'Se não confias nisto, podes cancelar a aposta em «Registo», se todos nela concordarem.',
  '{cancelled} the wager for up to {amount} each. Nobody pays anything for it.':
    '{cancelled} a aposta de até {amount} cada. Ninguém paga nada por ela.',
  'Cancelled:': 'Cancelada:',
  'You risk at most {amount}.': 'Arriscas no máximo {amount}.',
  'Each of them risks at most {amount}.': 'Cada um arrisca no máximo {amount}.',
  'Rounding can add up to {amount}.': 'O arredondamento pode juntar até {amount}.',
  'The wager for up to {amount} each does not count: it started on {time}, when the result was known already.':
    'A aposta de até {amount} cada não conta: começou em {time}, quando o resultado já se sabia.',
  'The wager for up to {amount} each': 'A aposta de até {amount} cada',
  'Wins or loses': 'Ganha ou perde',
  'Since {time} you say {numbers}.': 'Desde {time} dizes {numbers}.',
  'Since {time} {name} says {numbers}.': 'Desde {time} {name} diz {numbers}.',
  'Finished wager': 'Aposta terminada',
  'Open wager': 'Aposta em aberto',
  'Finished prediction': 'Previsão terminada',
  'Open prediction': 'Previsão em aberto',
  'Made earlier': 'Criada antes',
  'Some numbers of the wager are older than the moment at which the server got them. “Log” shows both.':
    'Alguns números da aposta são anteriores ao momento em que o servidor os recebeu. «Registo» mostra ambos.',
  'This wager is from {time}. The server got it on {time2}.':
    'Esta aposta é de {time}. O servidor recebeu-a em {time2}.',
  'The first time counts. Nobody can check it.': 'Conta a primeira data. Ninguém a pode verificar.',
  'Made {time}, received {time2}': 'Criado em {time}, recebido em {time2}',
  'The wager is from today. {button}': 'A aposta é de hoje. {button}',
  'Your number is from today. {button}': 'O teu número é de hoje. {button}',
  'Day of the wager': 'Dia da aposta',
  'Day of your number': 'Dia do teu número',
  'It counts from this day on. Whoever sees it also sees when you have entered it, as nobody can check the day.':
    'Conta a partir desse dia. Quem o vê também vê quando o escreveste, pois ninguém pode verificar o dia.',
  'Only your number is from that day. The wager starts when {names} have answered. Was it made on that day too? Then add them as guests by name: with a link, they can take it over later.':
    'Só o teu número é desse dia. A aposta começa quando {names} tiverem respondido. Também foi feita nesse dia? Então junta essas pessoas sem conta, pelo nome: com uma ligação, podem ficar com a aposta mais tarde.',
  'Say since which day the result is known.': 'Diz desde que dia se sabe o resultado.',
  'Say from which day it is.': 'Diz de que dia é.',
  'The prediction is saved, but the wager has not started. {notStarted}':
    'A previsão foi guardada, mas a aposta não começou. {notStarted}',
  'This is your own copy.': 'Esta é a tua própria cópia.',
  'You take part already, with the numbers of your first try. What you have typed since is in this form: “Save” replaces the first numbers.':
    'Já participas, com os números da tua primeira tentativa. O que escreveste desde então está neste formulário: «Guardar» substitui os primeiros números.',
  'You take part.': 'Participas.',
  'You take part. Everybody has answered, so the wager has started.':
    'Participas. Todos responderam, por isso a aposta começou.',
  'The invitations are made. Below is a link for each person.':
    'Os convites estão feitos. Abaixo há uma ligação para cada pessoa.',
  'The wager has started.': 'A aposta começou.',
  'The wager has not started. It is a prediction again.':
    'A aposta não começou. Voltou a ser uma previsão.',
  'Saved on this device. It is sent when there is a connection.':
    'Guardado neste dispositivo. É enviado quando houver ligação.',
  'This page does not exist, or it is not shared with you. A wager that has not started can be withdrawn by whoever has made it. {link}.':
    'Esta página não existe, ou não está partilhada contigo. Uma aposta que não começou pode ser retirada por quem a criou. {link}.',
  'Go to your predictions': 'Ir para as tuas previsões',
  'This page could not be loaded': 'Não foi possível carregar esta página',
  '{label} has a new link.': '{label} tem uma ligação nova.',
  'The invitation is withdrawn.': 'O convite foi retirado.',
  'Marked: {what} {amount}.': 'Marcado: {what} {amount}.',
  'Not paid yet: {what}.': 'Ainda não pago: {what}.',
  'Not received yet: {what}.': 'Ainda não recebido: {what}.',
  '{name} does not see this any more.': '{name} já não vê isto.',
  'You have left the wager.': 'Deixaste a aposta.',
  'You are back in the wager.': 'Estás de volta à aposta.',
  'Saved.': 'Guardado.',
  'The entry is deleted.': 'A entrada foi eliminada.',
  'What you change is sent when there is a connection.':
    'O que mudares é enviado quando houver ligação.',
  'But you need one to invite somebody, or to start, withdraw or leave the wager.':
    'Mas precisas de ligação para convidar alguém, ou para começar, retirar ou deixar a aposta.',
  'But you need one to propose something or to answer to a proposal.':
    'Mas precisas de ligação para propor algo ou responder a uma proposta.',
  'What you have chosen in the form is not sent.': 'O que escolheste no formulário não é enviado.',
  '{group} sees all your numbers now.': '{group} agora vê todos os teus números.',
  '{group} sees this now.': '{group} agora vê isto.',
  'It is not shared.': 'Não está partilhado.',
  'Your change is not sent.': 'A tua alteração não foi enviada.',
  'You see all numbers of {name} in {names}.': 'Vês todos os números de {name} em {names}.',
  'Change result': 'Mudar o resultado',
  Resolve: 'Resolver',
  'Predict again': 'Prever outra vez',
  'Predict this too': 'Prever isto também',
  'Wager again': 'Apostar outra vez',
  'Copy as a new wager': 'Copiar como aposta nova',
  'Make it a wager': 'Fazer disto uma aposta',
  'Start without {names}': 'Começar sem {names}',
  'Start without them': 'Começar sem essas pessoas',
  'At the moment, nobody can propose a change. Try again later.':
    'De momento, ninguém pode propor uma alteração. Tenta mais tarde.',
  'Saved in your account': 'Guardado na tua conta',
  'Delete wager': 'Eliminar aposta',
  'Delete prediction': 'Eliminar previsão',
  'Delete this wager?': 'Eliminar esta aposta?',
  'Delete this prediction?': 'Eliminar esta previsão?',
  'The claim, the numbers of everybody and who pays whom will be gone, and all links stop working.':
    'A afirmação, os números de todos e quem paga a quem desaparecem, e todas as ligações deixam de funcionar.',
  'The claim, the numbers of everybody and who pays whom will be gone.':
    'A afirmação, os números de todos e quem paga a quem desaparecem.',
  'The claim and all your numbers and notes for it will be gone.':
    'A afirmação e todos os teus números e notas sobre ela desaparecem.',
  'The claim and all your numbers and notes that you entered here will be gone.':
    'A afirmação e todos os teus números e notas que escreveste aqui desaparecem.',
  'Your own numbers and notes stay in the copy that you have made of it.':
    'Os teus números e notas ficam na cópia que fizeste.',
  'What you did not enter here goes back to the wager of which this is a copy, and counts for your score there.':
    'O que não escreveste aqui volta para a aposta de que isto é cópia, e conta lá para a tua pontuação.',
  'You cannot undo this.': 'Não podes desfazer isto.',
  'Result expected on': 'Resultado esperado em',
  'Not set': 'Não definido',
  Created: 'Criado',
  'Last edited': 'Última edição',
  'Has left the wager': 'Deixou a aposta',
  'Earlier texts': 'Textos anteriores',
  'You see this wager in {groups}. You take no part in it, so you can only read it.':
    'Vês esta aposta em {groups}. Não participas nela, por isso só a podes ler.',
  '{name} shares all numbers for it with {groups}.':
    '{name} partilha todos os números sobre isto com {groups}.',
  '{name} shares this with {groups}. You can only read it.':
    '{name} partilha isto com {groups}. Só o podes ler.',
  and: 'e',

  // Who sees it
  '{groups} see that you have withdrawn a prediction.': {
    one: '{groups} vê que retiraste uma previsão.',
    other: '{groups} veem que retiraste uma previsão.',
  },
  '{groups} still see that there was an entry, and when.': {
    one: '{groups} continua a ver que houve uma entrada, e quando.',
    other: '{groups} continuam a ver que houve uma entrada, e quando.',
  },
  'Only you and {groups} see it': 'Só tu e {groups} o veem',
  'Only you see it': 'Só tu o vês',
  Participants: 'Participantes',
  '{names} see it': '{names} veem isto',
  '{groups} see all your numbers': {
    one: '{groups} vê todos os teus números',
    other: '{groups} veem todos os teus números',
  },
  '{groups} see your numbers': {
    one: '{groups} vê os teus números',
    other: '{groups} veem os teus números',
  },
  '{groups} see this wager, and so your numbers, your amount and your note once the wager starts.':
    {
      one: '{groups} vê esta aposta, e por isso os teus números, a tua quantia e a tua nota quando a aposta começar.',
      other:
        '{groups} veem esta aposta, e por isso os teus números, a tua quantia e a tua nota quando a aposta começar.',
    },
  '{groups} see your numbers and your note too.': {
    one: '{groups} vê também os teus números e a tua nota.',
    other: '{groups} veem também os teus números e a tua nota.',
  },
  '{groups} see nothing of the wager any more.': {
    one: '{groups} já não vê nada da aposta.',
    other: '{groups} já não veem nada da aposta.',
  },
  'not part of the wager': 'não faz parte da aposta',
  'Update my numbers': 'Atualizar os meus números',
  'Add an entry': 'Juntar uma entrada',
  'Add a private entry': 'Juntar uma entrada privada',
  '{names} are asked.': { one: 'Pergunta-se a {names}.', other: 'Pergunta-se a {names}.' },
  '{names} are asked, and also whoever joins until it is decided.': {
    one: 'Pergunta-se a {names}, e também a quem se juntar até estar decidido.',
    other: 'Pergunta-se a {names}, e também a quem se juntar até estar decidido.',
  },
  'Whoever does not answer for 7 days agrees too, and one no ends the proposal.':
    'Quem não responder durante 7 dias também concorda, e um não termina a proposta.',
  'You are not in {names} any more.': 'Já não estás em {names}.',

  // Leaving, copying and starting
  'You have left this wager. What you bet counts.': 'Deixaste esta aposta. O que apostaste conta.',
  'Come back': 'Voltar',
  'Leave the wager': 'Deixar a aposta',
  'Leave the wager?': 'Deixar a aposta?',
  Leave: 'Deixar',
  'It goes from your lists to “Left”, and the others see that. What you bet stays valid, so you are still asked whether you agree to a result. You can come back at any time.':
    'Passa das tuas listas para «Deixadas», e os outros veem isso. O que apostaste continua válido, por isso ainda te perguntam se concordas com um resultado. Podes voltar quando quiseres.',
  'You have made a copy of this. Your private numbers are there, and only the copy counts for your score. The wager stays here. {link}':
    'Fizeste uma cópia disto. Os teus números privados estão lá, e só a cópia conta para a tua pontuação. A aposta fica aqui. {link}',
  'Open my copy': 'Abrir a minha cópia',
  'This is your own copy of a wager. {link}': 'Esta é a tua própria cópia de uma aposta. {link}',
  'Open the wager': 'Abrir a aposta',
  'Make my own copy': 'Fazer a minha cópia',
  'Make your own copy?': 'Fazer a tua própria cópia?',
  'You get a new prediction with the same text. {who}.':
    'Ficas com uma previsão nova com o mesmo texto. {who}.',
  'You can set its result alone, or bet on it with other people. Your numbers and notes go along, and count for your score only there.':
    'Podes dar-lhe o resultado sozinho, ou apostar nela com outras pessoas. Os teus números e notas vão junto, e só lá contam para a tua pontuação.',
  'The wager stays here as it is, and the others do not notice anything.':
    'A aposta fica aqui como está, e os outros não reparam em nada.',
  'The wager stays here as it is.': 'A aposta fica aqui como está.',
  'Make a copy': 'Fazer uma cópia',
  'Start without {names}?': 'Começar sem {names}?',
  'The wager starts with {names}. Everybody sees all numbers then, and nobody can change theirs. Whoever has not answered cannot join any more.':
    'A aposta começa com {names}. Todos veem então todos os números, e ninguém pode mudar os seus. Quem não respondeu já não pode participar.',
  Start: 'Começar',
  'Withdraw the wager?': 'Retirar a aposta?',
  'It becomes a prediction again, with your numbers in the log. {who}.':
    'Volta a ser uma previsão, com os teus números no registo. {who}.',
  'What the others have entered is deleted, and all links stop working.':
    'O que os outros escreveram é apagado, e todas as ligações deixam de funcionar.',
  'Do not take part any more?': 'Deixar de participar?',
  'Do not take part any more': 'Deixar de participar',
  'Your numbers are deleted, with your amount and your note, and you do not take part in this wager any more. Whoever has invited you sees that you do not take part.':
    'Os teus números são apagados, com a tua quantia e a tua nota, e deixas de participar nesta aposta. Quem te convidou vê que não participas.',
  'New link for {label}?': 'Nova ligação para {label}?',
  'It works for 7 days. The old link stops working, so send the new one if you have sent the old one already.':
    'Funciona durante 7 dias. A ligação antiga deixa de funcionar, por isso envia a nova se já enviaste a antiga.',
  'New link': 'Nova ligação',
  'Withdraw the invitation of {label}?': 'Retirar o convite de {label}?',
  'The link stops working. {withoutOneInWords}':
    'A ligação deixa de funcionar. {withoutOneInWords}',
  'The wager has changed in the meantime.': 'A aposta mudou entretanto.',
  'This is how it is now: decide again.': 'É assim que está agora: decide outra vez.',
  '{name} (ready)': '{name} (pronto)',
  '{name} (no numbers yet)': '{name} (ainda sem números)',
  'The wager goes on waiting for the others.': 'A aposta continua à espera dos outros.',
  'Nobody else is missing then, so the wager starts at once, and everybody who takes part sees all numbers.':
    'Então não falta mais ninguém, por isso a aposta começa de imediato, e todos os que participam veem todos os números.',
  'Nobody else is left then, so it becomes a prediction again.':
    'Então não sobra mais ninguém, por isso volta a ser uma previsão.',
  'Change my numbers': 'Mudar os meus números',

  // The result
  'Choose what happened.': 'Escolhe o que aconteceu.',
  'The day must not be in the future.': 'O dia não pode ser no futuro.',
  'Not all agree. Your proposal takes the place of that one, and all answer again.':
    'Nem todos concordam. A tua proposta toma o lugar daquela, e todos respondem outra vez.',
  'The present result is “{result}”. It goes on counting until all agree to another one.':
    'O resultado atual é «{result}». Continua a contar até todos concordarem com outro.',
  'It is proposed to cancel the wager. That ends with your proposal: the wager counts then.':
    'Foi proposto cancelar a aposta. Isso termina com a tua proposta: a aposta conta então.',
  'It is proposed to change the text. That ends with your proposal: the present text counts.':
    'Foi proposto mudar o texto. Isso termina com a tua proposta: conta o texto atual.',
  'It is proposed to change which group sees the wager. That ends with your proposal: nothing changes about it.':
    'Foi proposto mudar que grupo vê a aposta. Isso termina com a tua proposta: nada muda sobre isso.',
  'What happened?': 'O que aconteceu?',
  'No valid result': 'Sem resultado válido',
  'Known since today. {button}': 'Conhecido desde hoje. {button}',
  'Another day': 'Outro dia',
  'Known since': 'Conhecido desde',
  'For the own scores, the numbers count until the end of this day. A wager that started later does not count, unless all agree to it.':
    'Para as pontuações de cada um, os números contam até ao fim deste dia. Uma aposta que começou mais tarde não conta, a menos que todos concordem.',
  'What follows': 'O que se segue',
  'Should the wager count that started later?': 'A aposta que começou mais tarde deve contar?',
  'Do not count it': 'Não a contar',
  'Count it all the same': 'Contá-la mesmo assim',
  'All others with an account have to agree.':
    'Todas as outras pessoas com conta têm de concordar.',
  'Everybody has to answer: silence does not count, as this changes a result that all have agreed to.':
    'Todos têm de responder: o silêncio não conta, pois isto muda um resultado com que todos concordaram.',
  'Everybody has to answer: silence does not count, as the wager would count that started when the result was known already.':
    'Todos têm de responder: o silêncio não conta, pois passaria a contar uma aposta que começou quando o resultado já se sabia.',
  'Whoever does not answer for 7 days agrees too, except for those who have disagreed with a result of this wager before.':
    'Quem não responder durante 7 dias também concorda, exceto quem já tenha discordado de um resultado desta aposta.',
  'The result is saved.': 'O resultado foi guardado.',
  'The result is gone.': 'O resultado foi removido.',
  'For your own score, your numbers count until the end of this day. The wager counts in any case.':
    'Para a tua pontuação, os teus números contam até ao fim deste dia. A aposta conta de qualquer forma.',
  'Your numbers count until the end of this day.': 'Os teus números contam até ao fim deste dia.',
  'Remove the result': 'Remover o resultado',

  // Sharing with groups
  'Show the wager to a group': 'Mostrar a aposta a um grupo',
  'Share my numbers with a group': 'Partilhar os meus números com um grupo',
  'Share with a group': 'Partilhar com um grupo',
  'All your groups see it already.': 'Todos os teus grupos já a veem.',
  'You are in no group yet. Make one, also if you want to share with one person only: {link}':
    'Ainda não estás em nenhum grupo. Cria um, mesmo que queiras partilhar só com uma pessoa: {link}',
  'Choose a group.': 'Escolhe um grupo.',
  'It is not shared: the group or the wager is gone.':
    'Não está partilhado: o grupo ou a aposta desapareceu.',
  'It is not shared: the group or the prediction is gone.':
    'Não está partilhado: o grupo ou a previsão desapareceu.',
  'You can only share it with one.': 'Só podes partilhar com uma conta.',
  'Which group?': 'Que grupo?',
  'All in the group see the numbers, notes and amounts of everybody, but only after the start.':
    'Todos no grupo veem os números, notas e quantias de todos, mas só depois do início.',
  'All in the group see your numbers and notes for this, also those that you add later.':
    'Todos no grupo veem os teus números e notas sobre isto, também os que juntares mais tarde.',
  'What exactly does the group see?': 'O que vê exatamente o grupo?',
  'All your numbers and notes for this, with their times: the earlier ones, and those that you add later. Also the text, the details, the result and your score.':
    'Todos os teus números e notas sobre isto, com as datas: os anteriores e os que juntares mais tarde. Também o texto, os detalhes, o resultado e a tua pontuação.',
  'Your numbers and notes of your wagers too, once the wager has started, or has ended without a start.':
    'Também os teus números e notas das tuas apostas, depois de a aposta começar, ou de terminar sem começar.',
  'But nothing else of the wager, and not that there is one.':
    'Mas nada mais da aposta, nem que existe uma.',
  'If you delete a number later, they see that there was one, and when. If you stop sharing, they see that you have withdrawn a prediction, but not which one. What somebody has opened can stay on their device until they use this app there again with a connection.':
    'Se eliminares um número mais tarde, veem que houve um, e quando. Se deixares de partilhar, veem que retiraste uma previsão, mas não qual. O que alguém abriu pode ficar no seu dispositivo até voltar a usar lá esta aplicação com ligação.',
  'What somebody has opened can stay on their device until they use this app there again with a connection.':
    'O que alguém abriu pode ficar no seu dispositivo até voltar a usar lá esta aplicação com ligação.',
  'Groups that see this wager': 'Grupos que veem esta aposta',
  'None. Only those who take part see it.': 'Nenhum. Só a veem os que participam.',
  'Do not show it any more': 'Deixar de mostrar',
  'Do not show it to {g} any more': 'Deixar de mostrar a {g}',
  'Do not show this wager to {name} any more?': 'Deixar de mostrar esta aposta a {name}?',
  'This is a proposal: {whoHasToAgree} If all agree, {name} does not see the wager any more, nor the numbers that people in it share with {name} themselves. For each of these people, it sees that they have withdrawn a prediction. {stays}':
    'Isto é uma proposta: {whoHasToAgree} Se todos concordarem, {name} deixa de ver a aposta, e os números que as pessoas nela partilham com {name}. Para cada uma dessas pessoas, vê que retirou uma previsão. {stays}',
  '{name} does not see it any more. {stays}': '{name} deixa de a ver. {stays}',
  'Do not show it': 'Não mostrar',
  'Groups that see all my numbers': 'Grupos que veem todos os meus números',
  'Shared with': 'Partilhado com',
  'None. Your numbers outside of the wagers are only for you.':
    'Nenhum. Os teus números fora das apostas são só para ti.',
  'No group sees this.': 'Nenhum grupo vê isto.',
  'Stop sharing': 'Deixar de partilhar',
  'Stop sharing with {g}': 'Deixar de partilhar com {g}',
  'Stop sharing with {name}?': 'Deixar de partilhar com {name}?',
  'The group does not see your numbers and notes any more, except for those of the wagers.':
    'O grupo deixa de ver os teus números e notas, exceto os das apostas.',
  'The group does not see your numbers and notes any more.':
    'O grupo deixa de ver os teus números e notas.',
  'The group sees that you have withdrawn a prediction, and when, but not which one.':
    'O grupo vê que retiraste uma previsão, e quando, mas não qual.',
  'Others take part in this wager, so you cannot share it with {name} again, unless all show the wager to it.':
    'Há outras pessoas nesta aposta, por isso não a podes voltar a partilhar com {name}, a menos que todos a mostrem ao grupo.',
  'Others take part in this wager, so you can only share all your numbers with a group that sees the wager.':
    'Há outras pessoas nesta aposta, por isso só podes partilhar todos os teus números com um grupo que vê a aposta.',
  'For another group, make your own copy, and share that.':
    'Para outro grupo, faz a tua própria cópia e partilha-a.',
  'since {time}': 'desde {time}',

  // Payments
  'You have paid {name}': 'Pagaste a {name}',
  'You pay {name}': 'Pagas a {name}',
  '{name} has paid you': '{name} pagou-te',
  '{name} pays you': '{name} paga-te',
  '{name} has paid {to}': '{name} pagou a {to}',
  '{name} pays {to}': '{name} paga a {to}',
  'Paid on {time}': 'Pago em {time}',
  'Received on {time}': 'Recebido em {time}',
  'Not paid': 'Não pago',
  'Not received': 'Não recebido',
  'Whoever has made the wager says when it has arrived.': 'Quem criou a aposta diz quando chegou.',
  '{name} says when it has arrived.': '{name} diz quando chegou.',
  'What is paid': 'O que está pago',
  'What is received counts already. This is still to pay:':
    'O que foi recebido já conta. Ainda falta pagar isto:',
  'Who pays': 'Quem paga',

  // What waits on the device
  'This is the version of the server.': 'Esta é a versão do servidor.',
  'Waiting to be sent': 'À espera de envio',
  'Saved on this device. It is sent on its own when there is a connection and this app is open. The time at which you saved it counts, but the time at which the server gets it is shown too. {children}':
    'Guardado neste dispositivo. É enviado sozinho quando houver ligação e esta aplicação estiver aberta. Conta a hora em que o guardaste, mas a hora em que o servidor o recebe também é mostrada. {children}',
  'Discard “{value}” for “{titleOf}”': 'Descartar «{value}» de «{titleOf}»',
  Discard: 'Descartar',
  'It is discarded.': 'Foi descartado.',
  'Discard this change?': 'Descartar esta alteração?',
  '“{value}” for “{titleOf}” is only on this device. You cannot undo this.':
    '«{value}» de «{titleOf}» só está neste dispositivo. Não podes desfazer isto.',
  'Not saved': 'Não guardado',
  'Changed on the server in the meantime': 'Mudado no servidor entretanto',
  'The server did not take this': 'O servidor não aceitou isto',
  'Somewhere else, for example on another device, the same was changed. So this was not saved. Copy what you still need, then load the version of the server.':
    'Noutro sítio, por exemplo noutro dispositivo, mudou-se o mesmo. Por isso isto não foi guardado. Copia o que ainda precisares e carrega a versão do servidor.',
  '{message} Copy what you still need.': '{message} Copia o que ainda precisares.',
  'You saved this on {time}.': 'Guardaste isto em {time}.',
  Copy: 'Copiar',
  'Load the version of the server': 'Carregar a versão do servidor',
  'Remove it here': 'Remover daqui',
  'Could not copy it. Select the text above.': 'Não foi possível copiar. Seleciona o texto acima.',
  'Say whom you invite.': 'Diz quem convidas.',
  'Add {name}': 'Juntar {name}',
  Next: 'Seguinte',
  'Who else bets with you?': 'Quem mais aposta contigo?',
  'Name, username or email address': 'Nome, nome de utilizador ou endereço de email',
  'Next, you enter what {names} say. You get a link too, so that they can join later.':
    'A seguir, escreves o que {names} dizem. Também recebes uma ligação, para se poderem juntar mais tarde.',
  'You get a link for {name}. They log in with it, and enter their number themselves.':
    'Recebes uma ligação para {name}. Essa pessoa inicia sessão com ela e escreve o seu número.',
  'We send a link to {name}. The mail says who you are, but not what the wager is about.':
    'Enviamos uma ligação a {name}. O email diz quem és, mas não do que trata a aposta.',
  'Email address of {name}': 'Endereço de email de {name}',
  Send: 'Enviar',
  'Send by email to {name}': 'Enviar por email a {name}',
  'Send by email': 'Enviar por email',
  'It is on its way to {email}.': 'Vai a caminho de {email}.',
  '{names} can join later': '{names} podem juntar-se mais tarde',
  'Only if you both want: with this link, they see all your wagers together in an account of their own, new or old. It is for one person and works once, for 7 days.':
    'Só se ambos quiserem: com esta ligação, essa pessoa vê todas as vossas apostas numa conta própria, nova ou antiga. É para uma só pessoa e funciona uma vez, durante 7 dias.',
  'No mail to {email}: {problem}': 'Nenhum email para {email}: {problem}',
  'The link for {name} is on its way to {email}.':
    'A ligação para {name} vai a caminho de {email}.',
  'This is a new link. The old one does not work any more.':
    'Esta é uma ligação nova. A antiga deixa de funcionar.',
  'Did somebody else get the link? Make a new one': 'Outra pessoa recebeu a ligação? Cria uma nova',
  'We send a link with which {name} can join later. You can also send it yourself, or leave it.':
    'Enviamos uma ligação com que {name} se pode juntar mais tarde. Também a podes enviar tu, ou deixar estar.',
  'Get no more invitations by mail?': 'Não receber mais convites por email?',
  'Then nobody can have an invitation sent to your address from here, whoever it is. Your friends can still send you a link themselves.':
    'Então ninguém poderá mandar um convite daqui para o teu endereço, seja quem for. Os teus amigos podem continuar a enviar-te eles uma ligação.',
  'No more invitations by mail': 'Sem mais convites por email',
  'Nobody can have an invitation sent to your address from here any more.':
    'Já ninguém pode mandar um convite daqui para o teu endereço.',
  'How does {name} answer?': 'Como responde {name}?',
  'Answer on this device': 'Responder neste dispositivo',
  'Invite {name} to the app': 'Convidar {name} para a aplicação',
  'Create wager': 'Criar aposta',
  '{name} is chosen.': '{name} está escolhido.',
  '{name} logs in with the link and answers alone. The wager waits until then. You get the link to copy when it is saved.':
    '{name} inicia sessão com a ligação e responde por si. A aposta espera até lá. Recebes a ligação para copiar quando for guardada.',
  'We send the link there. You can also send it yourself.':
    'Enviamos a ligação para lá. Também a podes enviar tu.',
  'A link is on its way to {emails}.': 'Há uma ligação a caminho de {emails}.',
  'More about this': 'Mais sobre isto',
  'What happens then?': 'O que acontece depois?',
  'The group then sees everything in this wager: numbers, notes, result and payments.':
    'O grupo passa a ver tudo nesta aposta: números, notas, resultado e pagamentos.',
  '{group} then does not see this wager any more.': '{group} deixa então de ver esta aposta.',
  'It also stops seeing the numbers that people in this wager share with it themselves, and sees that each of them has withdrawn a prediction.':
    'Também deixa de ver os números que as pessoas desta aposta partilham com o grupo, e vê que cada uma retirou uma previsão.',
  'Public link': 'Ligação pública',
  'Public link proposed': 'Ligação pública proposta',
  'Anybody with the public link sees your numbers and your note too.':
    'Quem tiver a ligação pública vê também os teus números e a tua nota.',
  'Anybody with the public link sees your numbers too, but not your note.':
    'Quem tiver a ligação pública vê também os teus números, mas não a tua nota.',
  'Since {time}, anybody with this link can read it, with the notes.':
    'Desde {time}, quem tiver esta ligação pode lê-la, com as notas.',
  'Since {time}, anybody with this link can read it, without the notes.':
    'Desde {time}, quem tiver esta ligação pode lê-la, sem as notas.',
  'It ends if somebody else with an account comes to take part.':
    'Termina se outra pessoa com conta vier a participar.',
  everybody: 'todos',
  'End the link': 'Terminar a ligação',
  'Hide the notes': 'Esconder as notas',
  'Show the notes': 'Mostrar as notas',
  'None. With one, people without an account can read this.':
    'Nenhuma. Com uma, pessoas sem conta podem ler isto.',
  'Make a public link': 'Criar uma ligação pública',
  'Change the public link': 'Mudar a ligação pública',
  'Make the link': 'Criar a ligação',
  'There can be one once the wager has started.': 'Pode haver uma quando a aposta tiver começado.',
  'End the link?': 'Terminar a ligação?',
  'The old link stops working for everybody who has it. You get a new one to send.':
    'A ligação antiga deixa de funcionar para todos os que a têm. Recebes uma nova para enviar.',
  'The link stops working for everybody who has it.':
    'A ligação deixa de funcionar para todos os que a têm.',
  'For a new one, all have to agree again.': 'Para uma nova, todos têm de concordar outra vez.',
  'End it': 'Terminar',
  'You can only make a link with one.': 'Só podes criar uma ligação com uma conta.',
  'Whoever has the link can read this without an account. It is in no list, and nobody can guess it.':
    'Quem tiver a ligação pode ler isto sem conta. Não está em nenhuma lista, e ninguém a consegue adivinhar.',
  '{names} have to say yes within 7 days. Silence is no yes. After that, each of you can end the link at any time.':
    '{names} têm de dizer que sim em 7 dias. O silêncio não é um sim. Depois disso, cada um de vocês pode terminar a ligação quando quiser.',
  'Guests cannot agree here: ask them whether they mind.':
    'Quem não tem conta não pode concordar aqui: pergunta-lhes se se importam.',
  'What can be read': 'O que se pode ler',
  'Show the notes too': 'Mostrar também as notas',
  'Somebody who takes part has replaced or ended it, or somebody new takes part. Ask whoever sent it to you for a new one.':
    'Alguém que participa substituiu-a ou terminou-a, ou participa alguém novo. Pede uma nova a quem ta enviou.',
  'Anybody with the link sees it': 'Quem tiver a ligação vê',
  'Groups see it': 'Grupos veem',
  'Where you post the link, a chat shows the text, the names and the last numbers at once. It can keep them, also after the link has ended.':
    'Onde publicares a ligação, a conversa mostra logo o texto, os nomes e os últimos números. Pode guardá-los, mesmo depois de a ligação terminar.',
  'Anybody with the public link sees the text and the details too.':
    'Quem tiver a ligação pública vê também o texto e os detalhes.',
  '{groups} see the text and the details too.': {
    one: '{groups} vê também o texto e os detalhes.',
    other: '{groups} veem também o texto e os detalhes.',
  },
  'You can only read this. The page always shows the present state.':
    'Só podes ler isto. A página mostra sempre o estado atual.',
  'What is HowSure?': 'O que é o HowSure?',
  'HowSure is for predictions and friendly wagers on what nobody knows yet.':
    'O HowSure serve para previsões e apostas entre amigos sobre o que ainda ninguém sabe.',
  'Each person says how likely each answer is, for example 70%. When the result is known, a score shows who was closer to the truth.':
    'Cada pessoa diz quão provável é cada resposta, por exemplo 70%. Quando o resultado se sabe, uma pontuação mostra quem esteve mais perto da verdade.',
  'In a wager, those who were closer get something from the others: money, or something for fun such as cookies. To say what you really believe is the best choice.':
    'Numa aposta, quem esteve mais perto recebe algo dos outros: dinheiro, ou algo por graça, como bolachas. Dizer o que de facto achas é a melhor escolha.',
  'Short lessons on belief and bets': 'Lições curtas sobre crenças e apostas',
  'Another result is proposed. It counts when all have agreed.':
    'Foi proposto outro resultado. Conta quando todos concordarem.',
  'A result is proposed. It counts when all have agreed.':
    'Foi proposto um resultado. Conta quando todos concordarem.',
  'Anybody with the link can then read this wager without an account:':
    'Quem tiver a ligação pode então ler esta aposta sem conta:',
  'Each of you can end the link at any time.':
    'Cada um de vocês pode terminar a ligação quando quiser.',
  'The text and the details, the numbers and amounts of everybody in the wager, the result, and who has paid. Always the present state.':
    'O texto e os detalhes, os números e quantias de todos na aposta, o resultado e quem pagou. Sempre o estado atual.',
  'The text and the details, all your numbers with their times, also those that you add later, the result and your score. Always the present state.':
    'O texto e os detalhes, todos os teus números com as datas, também os que juntares mais tarde, o resultado e a tua pontuação. Sempre o estado atual.',
  'The display names, and the names of guests. Whoever has no display name is only “Person 1”. No usernames, pictures or groups.':
    'Os nomes visíveis e os nomes das pessoas sem conta. Quem não tem nome visível é apenas «Pessoa 1». Sem nomes de utilizador, imagens nem grupos.',
  'Not the numbers that people have written down outside of the wager.':
    'Não os números que as pessoas escreveram fora da aposta.',
  'Not the notes.': 'Não as notas.',
  'The notes too.': 'Também as notas.',
  'Whoever has the link can pass it on, and can keep what they have read.':
    'Quem tiver a ligação pode passá-la a outros, e pode guardar o que leu.',
  'The public link does not work any more.': 'A ligação pública já não funciona.',
  'The public link is a new one now. The old one does not work any more.':
    'A ligação pública é agora outra. A antiga já não funciona.',
  'There is a public link now, under “Details”.': 'Há agora uma ligação pública, em «Detalhes».',
  'The public link is copied.': 'A ligação pública foi copiada.',
  'The public link shows the notes now.': 'A ligação pública mostra agora as notas.',
  'The public link does not show the notes any more.': 'A ligação pública já não mostra as notas.',
  'There is a link when all have agreed.': 'Há uma ligação quando todos concordarem.',
  'There is no public link: the proposal is over.': 'Não há ligação pública: a proposta terminou.',
  'You propose a public link to this wager': 'Propões uma ligação pública para esta aposta',
  '{name} proposes a public link to this wager':
    '{name} propõe uma ligação pública para esta aposta',
  'It waits for answers. The people and their numbers are here once it has started.':
    'Espera por respostas. As pessoas e os seus números aparecem aqui quando começar.',
  'First all have to decide {asked}. After that, you can propose something else, for example another text, or to cancel the wager.':
    'Primeiro todos têm de decidir {asked}. Depois podes propor outra coisa, por exemplo outro texto, ou cancelar a aposta.',
  'While a result is proposed, nobody can propose anything else. If you want that, do not agree, or withdraw the proposal.':
    'Enquanto há um resultado proposto, ninguém pode propor mais nada. Se o quiseres fazer, não concordes, ou retira a proposta.',
} as const

export default wager
