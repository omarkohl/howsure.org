import type { Dictionary } from './de'
import account from './pt/account'
import calculator from './pt/calculator'
import elicit from './pt/elicit'
import help from './pt/help'
import privacy from './pt/privacy'
import server from './pt/server'
import wager from './pt/wager'

const pt: Dictionary = {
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
  Back: 'Voltar',
  Claim: 'Afirmação',
  'Back to overview': 'Voltar ao resumo',
  Close: 'Fechar',
  Invite: 'Convidar',
  More: 'Mais',
  Save: 'Guardar',
  Edit: 'Editar',
  'What do the others think?': 'O que pensam os outros?',
  'Tap whoever bets with you.': 'Toca em quem aposta contigo.',
  'You say {numbers}.': 'Tu dizes {numbers}.',
  'Change my number, or say why': 'Mudar o meu número, ou explicar porquê',
  'Who takes part': 'Quem participa',
  You: 'Tu',
  Your: 'Teu',
  chosen: 'escolhido',
  guest: 'sem conta',
  'Loading…': 'A carregar…',
  'My statistics': 'As minhas estatísticas',
  'Saving…': 'A guardar…',
  'Try again': 'Tentar de novo',
  'Why?': 'Porquê?',
  'What do you think will happen?': 'O que achas que vai acontecer?',
  'These are only on this device. Open them to save them.':
    'Estes só estão neste dispositivo. Abre-os para os guardares.',

  // The start page
  'Hello, {name}': 'Olá, {name}',
  'The table': 'A mesa',
  'New wager': 'Nova aposta',
  'Your friends': 'Os teus amigos',
  '{n} open': '{n} em aberto',
  'open with {names}': 'em aberto com {names}',
  'questions wait for you': { one: 'pergunta espera por ti', other: 'perguntas esperam por ti' },
  Open: 'Em aberto',
  'For you to do': 'Por fazer',
  'News of your invitations': 'Notícias dos teus convites',
  '{name} does not take part in “{claim}”.': '{name} não participa em «{claim}».',
  '{name} has not answered in time: “{claim}”.': '{name} não respondeu a tempo: «{claim}».',
  'It is a prediction of yours again.': 'Voltou a ser uma previsão tua.',
  'Look at the wager': 'Ver a aposta',
  'Invite {name} again': 'Convidar {name} outra vez',
  'Without you': 'Sem ti',
  'This counts all people.': 'Isto conta todas as pessoas.',
  '{n} more are hidden, as they are not with {names}.': {
    one: 'Há mais {n} que não aparece, porque não é com {names}.',
    other: 'Há mais {n} que não aparecem, porque não são com {names}.',
  },
  '{n} more are hidden, as they have nothing to do with this group.': {
    one: 'Há mais {n} que não aparece, porque não tem nada a ver com este grupo.',
    other: 'Há mais {n} que não aparecem, porque não têm nada a ver com este grupo.',
  },
  'All results, as a table': 'Todos os resultados, numa tabela',
  'With {names}': 'Com {names}',
  'You were closer to the truth in {won} of {all} wagers between the two of you.':
    'Estiveste mais perto da verdade em {won} de {all} apostas entre vocês.',
  'A guest has no account: you type in their numbers.':
    'Uma pessoa sem conta: és tu que escreves os números dela.',
  Results: 'Resultados',
  'No wagers yet. What do you disagree on?': 'Ainda não há apostas. Em que é que discordam?',
  'At the table of {groups}, you also see wagers without you.':
    'Na mesa de {groups}, também vês apostas sem ti.',
  'Do you know the result?': 'Sabes o resultado?',
  Latest: 'Recentes',
  '{name} is blocked.': '{name} tem um bloqueio teu.',
  Invitations: 'Convites',
  '{name} invites you to a wager': '{name} convida-te para uma aposta',
  '{name} invites you to a group': '{name} convida-te para um grupo',
  'of {name} to a group': 'de {name} para um grupo',
  'Until {time}': 'Até {time}',
  'Look at the invitation': 'Ver o convite',
  'of {name}': 'de {name}',
  'Select all': 'Selecionar tudo',
  'Mark as read': 'Marcar como lido',
  'Select: {title}': 'Selecionar: {title}',
  'No unread notifications.': 'Não há notificações por ler.',
  'Show read notifications': 'Mostrar notificações lidas',
  'Hide read notifications': 'Ocultar notificações lidas',
  'Read notifications': 'Notificações lidas',
  'No read notifications.': 'Não há notificações lidas.',
  'They are deleted 30 days after you have read them.': 'São apagadas 30 dias depois de as leres.',
  'Nothing waits for you now.': 'Não há nada à tua espera agora.',
  'You expected to know it by now. Say what happened, or choose a later day.':
    'Contavas já saber isto. Diz o que aconteceu, ou escolhe um dia mais tarde.',
  'Others with an account have to agree.': 'As outras pessoas com conta têm de concordar.',
  'Do you agree?': 'Concordas?',
  'Somebody says what happened, or wants to change something. Open it to see what follows.':
    'Alguém diz o que aconteceu, ou quer mudar algo. Abre para ver o que se segue.',
  'Open payments': 'Pagamentos em aberto',
  'You owe {n} payments.': { one: 'Deves {n} pagamento.', other: 'Deves {n} pagamentos.' },
  'You get {n} payments.': {
    one: 'Vais receber {n} pagamento.',
    other: 'Vais receber {n} pagamentos.',
  },
  '{n} payments between others wait until you mark them as received.': {
    one: '{n} pagamento entre outras pessoas espera até o marcares como recebido.',
    other: '{n} pagamentos entre outras pessoas esperam até os marcares como recebidos.',
  },
  'Show all {n}': 'Mostrar tudo ({n})',
  'See who pays whom': 'Ver quem paga a quem',

  // Friends and groups
  '{n} members': { one: '{n} membro', other: '{n} membros' },
  'Somebody else': 'Outra pessoa',
  Done: 'Feito',
  Everyone: 'Toda a gente',
  'Whose table?': 'A mesa de quem?',
  'Search groups': 'Procurar grupos',
  'New group': 'Novo grupo',
  'Search, or type a new name': 'Procura, ou escreve um nome novo',
  'Add {name} as a guest': 'Juntar {name} sem conta',
  'Without an account. You enter the number together.': 'Sem conta. Escrevem o número em conjunto.',
  'For somebody new, type a name, a username or an email address.':
    'Para alguém novo, escreve um nome, um nome de utilizador ou um endereço de email.',
  'Invite {name} by mail': 'Convidar {name} por email',
  'Invite {name} with a link': 'Convidar {name} com uma ligação',
  'Invite the user {name}': 'Convidar o utilizador {name}',

  '{others} and {last}': '{others} e {last}',
  // A new prediction or wager
  'This has no result any more.': 'Isto já não tem resultado.',
  'Where you differ': 'Onde discordam',
  'You all see it much the same way.': 'Todos veem isto de forma muito parecida.',
  'You and {name} are {points} points apart on “{outcome}”. What does {name} know that you do not?':
    'Há {points} pontos entre ti e {name} em «{outcome}». O que sabe {name} que tu não sabes?',
  'What a wager is good for': 'Para que serve uma aposta',
  'You can also {start}.': 'Também podes {start}.',
  'start with an empty form': 'começar com um formulário vazio',
  'Say how much is at stake.': 'Diz quanto está em jogo.',
  'Filled in with the text from a group. Not saved yet.':
    'Preenchido com o texto de um grupo. Ainda não está guardado.',
  'Filled in with an earlier wager. Change what is different this time. Not saved yet.':
    'Preenchido com uma aposta anterior. Muda o que for diferente desta vez. Ainda não está guardado.',
  'Filled in with an earlier prediction. Change what is different this time. Not saved yet.':
    'Preenchido com uma previsão anterior. Muda o que for diferente desta vez. Ainda não está guardado.',
  'Not filled in: {names}.': 'Por preencher: {names}.',
  'Filled in with your result from “How sure are you?”. Not saved yet.':
    'Preenchido com o teu resultado de «Quão certo estás?». Ainda não está guardado.',
  'Save it anyway: it waits on this device and is sent when there is a connection.':
    'Guardar mesmo assim: fica neste dispositivo e é enviado quando houver ligação.',
  'This is saved on this device and waits for a connection. If you change something, save it again.':
    'Isto está guardado neste dispositivo e espera por ligação. Se mudares algo, guarda outra vez.',
  'It will snow on New Year’s Eve': 'Vai nevar na passagem de ano',
  'How likely is it?': 'Qual é a probabilidade?',
  'Can I win more with another number?': 'Posso ganhar mais com outro número?',
  'On this day, you are reminded to say what happened.':
    'Neste dia, recebes um lembrete para dizeres o que aconteceu.',
  'Who bets with you?': 'Quem aposta contigo?',
  'Tap whoever sees it differently': 'Toca em quem vê isto de outra maneira',
  'Other outcomes': 'Outras respostas',
  'Add your name and your number, then share the link with the others.':
    'Junta o teu nome e o teu número e depois partilha a ligação com os outros.',
  'After the login, you are back at your invitation.':
    'Depois de iniciares sessão, voltas ao teu convite.',
  'Other outcomes, details': 'Outras respostas, detalhes',
  'Your first try was saved, without your last changes.':
    'A tua primeira tentativa foi guardada, sem as últimas alterações.',
  'Wager with {names}': 'Aposta com {names}',
  'Nobody is chosen, so this is a prediction just for you. You can still bet on it later.':
    'Ninguém está escolhido, por isso é uma previsão só para ti. Podes apostar nela mais tarde.',
  'Nobody sees your number before the others have said theirs.':
    'Ninguém vê o teu número antes de os outros dizerem o deles.',
  'A wager has room for 8 people, you included.': 'Numa aposta cabem 8 pessoas, contigo incluído.',
  'What is at stake?': 'O que está em jogo?',
  'Why a stake?': 'Porquê apostar algo?',
  'Usual amounts': 'Quantias habituais',
  'You bet at most': 'Apostas no máximo',
  'Whoever is further off pays the others, up to this amount.':
    'Quem estiver mais longe paga aos outros, até esta quantia.',
  'The others choose their own amounts. The lowest one counts for everybody.':
    'Os outros escolhem as suas quantias. A mais baixa conta para todos.',
  'Who else can see it?': 'Quem mais pode ver?',
  '{n} more': 'mais {n}',
  'All members of the group see the wager, its numbers and your note, but only after the start.':
    'Todos os membros do grupo veem a aposta, os seus números e a tua nota, mas só depois do início.',
  'Only the people in the wager see it.': 'Só as pessoas da aposta a veem.',
  '{name}’s': 'de {name}',
  'Next person': 'Próxima pessoa',

  // The frame of the site
  'Log in': 'Iniciar sessão',
  Home: 'Início',
  Predictions: 'Previsões',
  Wagers: 'Apostas',
  Groups: 'Grupos',
  Stats: 'Dados',
  New: 'Nova',
  'Log in again to see this page.': 'Inicia sessão outra vez para veres esta página.',
  'Logging out deletes what you wrote in this browser and have not saved.':
    'Terminar a sessão apaga o que escreveste neste navegador e não guardaste.',
  'Load it': 'Carregar',
  'Log in again': 'Iniciar sessão outra vez',
  'Look at it': 'Ver',
  'Accounts and privacy': 'Contas e privacidade',
  Contact: 'Contacto',
  'Who runs this site?': 'Quem gere este site?',
  'Whoever runs this site does not say who they are.': 'Quem gere este site não diz quem é.',
  'This site is run by {name}.': 'Este site é gerido por {name}.',
  'Write to {email} if you have a question, cannot log in any more, or something is wrong.':
    'Escreve para {email} se tiveres uma pergunta, se já não conseguires iniciar sessão ou se algo estiver mal.',
  'How sure are you?': 'Quão certo estás?',
  'Calculator without an account': 'Calculadora sem conta',
  'You have no username yet.': 'Ainda não tens nome de utilizador.',
  'You are not logged in.': 'Não iniciaste sessão.',
  'Choose a username': 'Escolher um nome de utilizador',
  'There is a new version of this app. What you have typed stays.':
    'Há uma versão nova desta aplicação. O que escreveste mantém-se.',
  'This browser is logged in as {name} now, no longer as {before}.':
    'Este navegador tem agora a sessão de {name}, já não a de {before}.',
  'Your account is deleted, with everything that was in it.':
    'A tua conta foi eliminada, com tudo o que continha.',
  'Your session has ended.': 'A tua sessão terminou.',
  'Something could not be saved.': 'Não foi possível guardar algo.',
  'My groups': 'Os meus grupos',
  Account: 'Conta',
  Menu: 'Menu',
  'All pages': 'Todas as páginas',
  'Logging out…': 'A terminar sessão…',
  'Log out': 'Terminar sessão',
  'Keyboard shortcuts': 'Atalhos de teclado',
  Version: 'Versão',
  'Report a bug': 'Comunicar um erro',
  'Source code on GitHub': 'Código-fonte no GitHub',
  'Say how sure you are, bet a little with friends, and find out who sees it more clearly.':
    'Diz quão certo estás, aposta um pouco com amigos e descobre quem vê as coisas com mais clareza.',
  'Settle a friendly wager fairly, whatever each side believes.':
    'Resolve uma aposta entre amigos de forma justa, seja qual for a opinião de cada um.',
  'Put a number on how likely you think something is, by comparing it with a spinner or a draw of balls.':
    'Põe um número na probabilidade de algo, comparando-o com uma roleta ou um sorteio de bolas.',
  'Wager Calculator': 'Calculadora de apostas',
  'With a free account, everybody enters a hidden number, and you keep your wagers, rankings and statistics.':
    'Com uma conta gratuita, cada pessoa introduz o seu número em segredo, e ficam guardadas as vossas apostas, classificações e estatísticas.',
  'Start with friends': 'Começar com amigos',
  'See a finished example': 'Ver um exemplo terminado',
  'Try it without an account': 'Experimentar sem conta',
  'Predictions for 2027': 'Previsões para 2027',
  'Pick one, and write down what each of you thinks. Keep the link, and open it again when you know the result.':
    'Escolham uma e anotem o que cada pessoa pensa. Guardem a ligação e abram-na de novo quando souberem o resultado.',
  'It rains on Saturday': 'Chove no sábado',
  'One of us moves house in 2027': 'Um de nós muda de casa em 2027',
  'One of the people in this wager has a new main address before 1 January 2028.':
    'Uma das pessoas desta aposta tem uma nova morada principal antes de 1 de janeiro de 2028.',
  'One of us starts a new job in 2027': 'Um de nós começa um emprego novo em 2027',
  'A new employer, or working for oneself for the first time.':
    'Um novo empregador, ou trabalhar por conta própria pela primeira vez.',
  'All of us meet at least once in 2027': 'Encontramo-nos todos pelo menos uma vez em 2027',
  'Everyone in this wager is in the same room at the same time.':
    'Todas as pessoas desta aposta estão na mesma sala ao mesmo tempo.',
  'One of us visits a new country in 2027': 'Um de nós visita um país novo em 2027',
  'A country where this person has never been. Changing planes does not count.':
    'Um país onde essa pessoa nunca esteve. Fazer escala não conta.',
  'One of us keeps a New Year’s resolution all year':
    'Um de nós cumpre uma resolução de Ano Novo o ano inteiro',
  'The resolution is named now, and kept until 31 December 2027.':
    'A resolução é dita agora e cumprida até 31 de dezembro de 2027.',
  'It snows where we live on 24 December 2027': 'Neva onde vivemos no dia 24 de dezembro de 2027',
  'One of us sees snow fall at home, at any time of that day.':
    'Um de nós vê nevar em casa, a qualquer hora desse dia.',
  '2027 will be the warmest year on record': '2027 será o ano mais quente alguma vez registado',
  'As in the annual report of the Copernicus Climate Change Service, early in 2028.':
    'Segundo o relatório anual do serviço de alterações climáticas Copernicus, no início de 2028.',
  'A European team wins the 2027 Women’s World Cup':
    'Uma seleção europeia ganha o Mundial feminino de 2027',
  'The winner of the final of the FIFA tournament in Brazil.':
    'A vencedora da final do torneio da FIFA no Brasil.',
  'NASA launches the Artemis III crew in 2027': 'A NASA lança a tripulação da Artemis III em 2027',
  'The rocket lifts off with astronauts before 1 January 2028.':
    'O foguetão descola com astronautas antes de 1 de janeiro de 2028.',
  'One euro is worth more than 1.20 US dollars at the end of 2027':
    'Um euro vale mais de 1,20 dólares americanos no fim de 2027',
  'The reference rate of the European Central Bank on its last working day of 2027.':
    'A taxa de referência do Banco Central Europeu no seu último dia útil de 2027.',
  'Betting is a tax on bullshit': 'Apostar é um imposto sobre o disparate',
  'Page not found': 'Página não encontrada',
  'There is nothing at this address.': 'Não há nada neste endereço.',
  'Go to the home page': 'Ir para a página inicial',
  'New prediction': 'Nova previsão',
  'Save to my account': 'Guardar na minha conta',
  Reminders: 'Lembretes',
  Invitation: 'Convite',
  Group: 'Grupo',
  'Copy guest link': 'Copiar ligação sem conta',
  'Copy guest link for {name}': 'Copiar ligação sem conta de {name}',
  'Share guest link': 'Partilhar ligação sem conta',
  'Share guest link for {name}': 'Partilhar ligação sem conta de {name}',
  'Guest link for {name}': 'Ligação sem conta de {name}',
  'Copy invitation link': 'Copiar ligação de convite',
  'Copy invitation link for {name}': 'Copiar ligação de convite de {name}',
  'Share invitation link': 'Partilhar ligação de convite',
  'Share invitation link for {name}': 'Partilhar ligação de convite de {name}',
  'Invitation link for {name}': 'Ligação de convite de {name}',
  'Copy public link': 'Copiar ligação pública',
  'Share public link': 'Partilhar ligação pública',
  'Copy link': 'Copiar ligação',
  'Copied.': 'Copiado.',
  'Could not copy it. Select it here:': 'Não foi possível copiar. Seleciona aqui:',
  'This invitation could not be loaded': 'Não foi possível carregar este convite',
  'This link does not work any more': 'Esta ligação já não funciona',
  'An account needs only an email address and costs nothing: see {link}.':
    'Uma conta só precisa de um endereço de email e não custa nada: vê {link}.',
  'what is stored, and who can read it': 'o que é armazenado e quem o pode ler',
  'Log in or create an account': 'Inicia sessão ou cria uma conta',
  'No connection to the server.': 'Sem ligação ao servidor.',
  'The server has not answered yet.': 'O servidor ainda não respondeu.',
  'Trying…': 'A tentar…',
  'This is from {time} and can be out of date.': 'Isto é de {time} e pode estar desatualizado.',

  // A guest gets an account
  'One moment…': 'Um momento…',
  '{n} wagers': { one: '{n} aposta', other: '{n} apostas' },
  'Link {name} to an account': 'Associar {name} a uma conta',
  'Send this link to {name} only. Whoever opens it and logs in gets the place of {name} in all your wagers. It works once, until {day}.':
    'Envia esta ligação só a {name}. Quem a abrir e iniciar sessão fica com o lugar de {name} em todas as tuas apostas. Funciona uma vez, até {day}.',
  'It works once, for 7 days. Ask your friend for a new one.':
    'Funciona uma vez, durante 7 dias. Pede uma nova à pessoa que ta enviou.',
  'Your wagers with {name}': 'As tuas apostas com {name}',
  'You have bet as a guest. With an account, these wagers are yours: you see them at any time, and how good your numbers were.':
    'Apostaste sem conta. Com uma conta, estas apostas são tuas: podes vê-las quando quiseres, e ver quão bons foram os teus números.',
  'You see the wagers after you have logged in.': 'Vês as apostas depois de iniciares sessão.',
  'These wagers are yours now': 'Estas apostas agora são tuas',
  '{name} sees your account in place of the guest. The results count in your statistics.':
    '{name} vê a tua conta no lugar da pessoa sem conta. Os resultados contam nas tuas estatísticas.',
  'Go to the table': 'Ir para a mesa',
  'Are you {name}?': 'És {name}?',
  'You can only accept with one.': 'Só podes aceitar com uma conta.',
  '{name} has bet with you under this name, without an account.':
    '{name} apostou contigo com este nome, sem conta.',
  'You take part in all of these wagers already.': 'Já participas em todas estas apostas.',
  'Your numbers, results and payments in them become part of your account. The people in these wagers see your name. This cannot be undone.':
    'Os teus números, resultados e pagamentos nelas passam a fazer parte da tua conta. As pessoas destas apostas veem o teu nome. Isto não se pode desfazer.',
  'Yes, these are mine': 'Sim, são minhas',
  'Since {day}': 'Desde {day}',
  'These are not mine': 'Não são minhas',
  'Are these not yours?': 'Não são tuas?',
  'This link stops working, and {name} hears of it. Nothing changes in the wagers.':
    'Esta ligação deixa de funcionar, e {name} fica a saber. Nada muda nas apostas.',
  'You have taken over nothing': 'Não ficaste com nada',
  'The link does not work any more, and {name} knows that it went to the wrong person. If you have bet with them under another name, ask them for the link of that guest.':
    'A ligação já não funciona, e {name} sabe que foi parar à pessoa errada. Se apostaram usando outro nome, pede a ligação dessa pessoa sem conta.',
  'Whoever has opened the link for {name} says that these wagers are not theirs.':
    'Quem abriu a ligação de {name} diz que estas apostas não são suas.',
  'The link does not work any more. Check to whom you have sent it. For a new one, tap {name} at the table.':
    'A ligação já não funciona. Confirma a quem a enviaste. Para obter uma nova, toca em {name} na mesa.',

  // Settings
  'How you use the app': 'Como usas a aplicação',
  'Keyboard shortcuts are off. You can turn them on under “Account”.':
    'Os atalhos de teclado estão desligados. Podes ligá-los em «Conta».',
  'How days are written': 'Como se escrevem os dias',
  Automatic: 'Automático',
  'Also in the fields in which you enter a day. With “Automatic”, your browser decides how they look.':
    'Também nos campos onde escreves um dia. Com «Automático», é o navegador que decide o aspeto.',
  'DD.MM.YYYY': 'DD.MM.AAAA',
  'DD/MM/YYYY': 'DD/MM/AAAA',
  'MM/DD/YYYY': 'MM/DD/AAAA',
  'YYYY-MM-DD': 'AAAA-MM-DD',
  'Open the calendar': 'Abrir o calendário',
  'This is no day. Write it like {example}.': 'Isto não é um dia. Escreve-o como {example}.',
  'Turn on now': 'Ligar agora',
  'Start with the table of all wagers and predictions':
    'Começar pela tabela de todas as apostas e previsões',
  'The icon at the top left still leads to the main screen.':
    'O ícone no canto superior esquerdo continua a levar ao ecrã principal.',
  'Use keyboard shortcuts': 'Usar atalhos de teclado',
  'Single keys then do something, for example N for a new wager. They do nothing while you type in a field.':
    'Teclas isoladas passam a fazer algo, por exemplo N para uma aposta nova. Não fazem nada enquanto escreves num campo.',
  'Show all shortcuts': 'Mostrar todos os atalhos',

  // Statistics
  'On average you are {said}% sure, and right {right}% of the time.':
    'Em média tens {said}% de certeza, e acertas {right}% das vezes.',
  'On average {name} is {said}% sure, and right {right}% of the time.':
    'Em média {name} tem {said}% de certeza, e acerta {right}% das vezes.',
  'You are a bit too sure. Leave more room for surprises.':
    'Tens um pouco de certeza a mais. Deixa mais espaço para surpresas.',
  'You know more than you think: you can be more sure.':
    'Sabes mais do que pensas: podes ter mais certeza.',
  'That fits well: your numbers mean what they say.':
    'Bate certo: os teus números querem dizer o que dizem.',
  'You and your friends': 'Tu e os teus amigos',
  'Whose number was closer to what happened? The other wagers were a tie.':
    'Que número esteve mais perto do que aconteceu? As outras apostas foram empate.',
  Friend: 'Pessoa',
  'You were closer': 'Estiveste mais perto',
  'They were closer': 'A outra pessoa esteve mais perto',

  // Page of a claim
  'At the table': 'À mesa',
  'Search and filter in the table': 'Procurar e filtrar na tabela',
  'Who says what': 'Quem diz o quê',
  ready: 'pronto',
  'hm…': 'hum…',
  happened: 'aconteceu',
  Log: 'Registo',
  Reasons: 'Razões',
  '{name} says': '{name} diz',
  'You were closest, with {number} for what happened.':
    'Foste quem esteve mais perto, com {number} no que aconteceu.',
  '{names} were closest, with {number} for what happened.':
    '{names} estiveram mais perto, com {number} no que aconteceu.',
  '{name} was closest, with {number} for what happened.':
    '{name} esteve mais perto, com {number} no que aconteceu.',
  'You gave it only {given}%. What did you miss? A surprise is a good teacher.':
    'Deste-lhe apenas {given}%. O que te escapou? Uma surpresa é uma boa professora.',
  'You gave it {given}%. You were unsure, and that was reasonable.':
    'Deste-lhe {given}%. Não tinhas certeza, e era razoável.',
  'You gave it {given}%. You saw it coming.': 'Deste-lhe {given}%. Viste isto a chegar.',
  'What does the score mean?': 'O que significa a pontuação?',
  Details: 'Detalhes',
  // The table with everything
  People: 'Pessoas',
  Day: 'Dia',
  'Result known': 'Resultado conhecido',
  'Result expected': 'Resultado esperado',
  Result: 'Resultado',
  'Your score': 'A tua pontuação',
  Number: 'Número',
  'Won or lost': 'Ganho ou perdido',
  Columns: 'Colunas',
  'Columns ({n} compared)': 'Colunas ({n} a comparar)',
  'Compare with': 'Comparar com',
  'Nobody yet: this needs a wager that has started.':
    'Ainda ninguém: é preciso uma aposta que já tenha começado.',
  'Up to {n} people, beside your own columns.': 'Até {n} pessoas, ao lado das tuas colunas.',
  'For each person': 'Para cada pessoa',
  'All of these together': 'Todas estas em conjunto',
  'average of {n}': 'média de {n}',
  '{won} won, {lost} lost': '{won} ganhas, {lost} perdidas',
  'Columns of somebody else, to compare. Several are possible.':
    'Colunas de outra pessoa, para comparar. Podes escolher várias.',
  'Only these columns for each person': 'Só estas colunas para cada pessoa',
  'See the details': 'Ver os detalhes',
  'Width of the details': 'Largura dos detalhes',
  'Close the details': 'Fechar os detalhes',
  'Details beside the table': 'Detalhes ao lado da tabela',
  'Open the page': 'Abrir a página',
  'Beside others, your score of a wager is that of your number in the wager alone, so that it is fair. Averages are only comparable if they are about the same wagers.':
    'Ao lado de outras pessoas, a tua pontuação numa aposta é só a do teu número na aposta, para ser justo. As médias só são comparáveis se forem sobre as mesmas apostas.',
  'You win or lose': 'Ganhas ou perdes',
  'Wagers and predictions': 'Apostas e previsões',
  'What only your groups can see is missing here at the moment.':
    'O que só os teus grupos podem ver não aparece aqui de momento.',
  'There is nothing yet. What do you think will happen?':
    'Ainda não há nada. O que achas que vai acontecer?',
  'Nothing matches this search.': 'Nada corresponde a esta pesquisa.',
  'Scores: 0 is perfect, 2 is the worst. A blind guess between two outcomes gets 0.50. Your earlier numbers count too, for as long as you kept them.':
    'Pontuações: 0 é perfeito, 2 é o pior. Um palpite às cegas entre duas respostas dá 0,50. Os teus números anteriores também contam, pelo tempo que os mantiveste.',
  'Show everything': 'Mostrar tudo',
  Filters: 'Filtros',
  State: 'Estado',
  Kind: 'Tipo',
  'Result due': 'Resultado em falta',
  Finished: 'Terminadas',
  All: 'Todas',
  Both: 'Ambos',
  Search: 'Pesquisar',
  'Claim, outcome or person': 'Afirmação, resposta ou pessoa',
  'Sort by': 'Ordenar por',
  'Last changed': 'Última alteração',
  'Earliest day first': 'Dia mais antigo primeiro',
  'Latest day first': 'Dia mais recente primeiro',
  'Best score first': 'Melhor pontuação primeiro',
  'Worst score first': 'Pior pontuação primeiro',
  'Most won first': 'Mais ganho primeiro',
  'Most lost first': 'Mais perdido primeiro',
  'Fewer filters': 'Menos filtros',
  'More filters': 'Mais filtros',
  With: 'Com',
  everybody: 'toda a gente',
  'Seen by': 'Quem vê',
  'no matter who': 'não importa quem',
  'the public link': 'a ligação pública',
  'any group': 'qualquer grupo',
  'With a public link, or seen by a group': 'Com ligação pública, ou que um grupo vê',
  Whose: 'De quem',
  'mine and those of others': 'as minhas e as de outros',
  'only mine': 'só as minhas',
  'only those of others': 'só as de outros',
  'those that I have left': 'aquelas que deixei',
  From: 'De',
  Before: 'Antes de',
  'Nobody: a prediction': 'Ninguém: uma previsão',
  'New prediction or wager': 'Nova previsão ou aposta',
  'How likely is it, in percent?': 'Qual é a probabilidade, em percentagem?',
  'Who bets with you? (optional)': 'Quem aposta contigo? (opcional)',
  'What does {name} say?': 'O que diz {name}?',
  'How likely is it for {name}, in percent?': 'Qual é a probabilidade para {name}, em percentagem?',
  'Everyone bets at most': 'Cada pessoa aposta no máximo',
  'Save prediction': 'Guardar previsão',
  'More fields': 'Mais campos',
  'Not sure how likely? Find out': 'Não sabes a probabilidade? Descobre',
  'No connection: save it anyway. It is sent when the connection is back.':
    'Sem ligação: guardar mesmo assim. É enviado quando a ligação voltar.',
  'The state': 'O estado',
  'The kind': 'O tipo',
  'With you, or only between others': 'Contigo, ou só entre outros',
  'Who takes part. Several are possible.': 'Quem participa. Podes escolher várias pessoas.',
  'A group that can see it': 'Um grupo que a pode ver',
  'The day of the result, or on which it is expected': 'O dia do resultado, ou em que é esperado',
  'The order. With - the other way round.': 'A ordem. Com - ao contrário.',
  'What can I search for?': 'O que posso pesquisar?',
  'Type any words of the claim, the outcomes or the names. The filters write these parts for you, and you can type them too:':
    'Escreve quaisquer palavras da afirmação, das respostas ou dos nomes. Os filtros escrevem estas partes por ti, e também as podes escrever:',
  'The address of the page has the search in it, so you can keep it as a bookmark.':
    'O endereço da página contém a pesquisa, por isso podes guardá-lo como favorito.',
  '“{text}” is saved on this device. It is sent when there is a connection.':
    '«{text}» está guardado neste dispositivo. É enviado quando houver ligação.',
  '“{text}” is saved.': '«{text}» foi guardado.',
  '“{text}” is saved. Only you see it.': '«{text}» foi guardado. Só tu o vês.',
  '{open} or {bet}': '{open} ou {bet}',
  'Open it': 'Abrir',
  'bet on it': 'aposta nisto',
  '{found} of {n} entries': { one: '{found} de {n} entrada', other: '{found} de {n} entradas' },

  // Predictions and wagers in lists
  'You say {numbers}': 'Tu dizes {numbers}',
  'Result: {result}': 'Resultado: {result}',
  'Result expected on {day}': 'Resultado esperado em {day}',
  'Your score: {score}': 'A tua pontuação: {score}',
  'Nothing is shared at the moment. To share something, open a prediction or wager of yours and look under “More”. For a new wager, you can also choose its groups in the form.':
    'Não há nada partilhado de momento. Para partilhares algo, abre uma previsão ou aposta tua e vê em «Mais». Numa aposta nova, também podes escolher os grupos no formulário.',
  'Shared predictions and wagers': 'Previsões e apostas partilhadas',
  'Withdrawn predictions': 'Previsões retiradas',
  '{name} withdrew a prediction on {time}. It was shared since {start}.':
    '{name} retirou uma previsão em {time}. Estava partilhada desde {start}.',
  '{names}, since {time}': '{names}, desde {time}',
  'With all numbers of {names}': 'Com todos os números de {names}',
  you: 'tu',
  'It waits for answers': 'Espera por respostas',
  Wager: 'Aposta',
  Prediction: 'Previsão',
  'Result disputed': 'Resultado contestado',
  'Your answer is missing': 'Falta a tua resposta',
  'Result proposed': 'Resultado proposto',
  'Cancelling proposed': 'Cancelamento proposto',
  'Change proposed': 'Alteração proposta',
  'Question about a group': 'Pergunta sobre um grupo',
  Due: 'Em falta',
  'Block {name}': 'Bloquear {name}',
  'Block {name}?': 'Bloquear {name}?',
  Block: 'Bloquear',
  'All their open invitations go from your start page, and you get no mails about new ones. They do not notice. Wagers that you have together go on as before, also with mails and notifications, and a link that they send you still works. You can undo this on your account page.':
    'Todos os convites em aberto desta pessoa saem da tua página inicial, e não recebes emails sobre novos. Ela não se apercebe. As apostas que têm em conjunto continuam como antes, também com emails e notificações, e uma ligação que te envie continua a funcionar. Podes desfazer isto na página da tua conta.',
  'no valid result': 'sem resultado válido',
  'Waiting for others to answer': 'À espera que os outros respondam',
  'Deleted account': 'Conta eliminada',
  'You win and lose nothing.': 'Não ganhas nem perdes nada.',
  'You win {amount}.': 'Ganhas {amount}.',
  'You lose {amount}.': 'Perdes {amount}.',

  // The page of an invitation
  'You are invited to a wager': 'Tens um convite para uma aposta',
  'A wager between friends: everybody says how likely something is, and whoever is further off pays the others. This site only does the calculation. No money goes through it.':
    'Uma aposta entre amigos: cada um diz quão provável é algo, e quem estiver mais longe paga aos outros. Este site só faz as contas. Nenhum dinheiro passa por ele.',
  'You see what it is about after you have logged in.':
    'Vês do que se trata depois de iniciares sessão.',
  'Invited by email': 'Convite por email',
  'What do you think?': 'O que achas?',
  'Do not take part': 'Não participar',
  'Do not take part?': 'Não participar?',
  '{name} sees that you do not take part.': '{name} vê que não participas.',
  'Whoever has invited you': 'Quem te convidou',
  'The invitation ends.': 'O convite termina.',
  'This link stops working.': 'Esta ligação deixa de funcionar.',
  'Your numbers': 'Os teus números',
  'Sending…': 'A enviar…',
  'Take part': 'Participar',
  'The wager has changed since you have typed your numbers, and nothing was sent. Read it again, and check your numbers before you take part.':
    'A aposta mudou desde que escreveste os teus números, e nada foi enviado. Lê outra vez e confirma os teus números antes de participares.',
  'Known by {day}': 'Conhecido até {day}',
  'You can only take part with one. What you type stays here until you close this tab.':
    'Só podes participar com uma conta. O que escreveres fica aqui até fechares este separador.',
  'Nobody sees your numbers, amount and note before the wager starts. Until then you can change them or leave.':
    'Ninguém vê os teus números, a tua quantia e a tua nota antes de a aposta começar. Até lá podes mudá-los ou sair.',
  'When does it start?': 'Quando começa?',
  'It starts when nobody is missing any more. An invitation that nobody answers stops counting after 7 days, and whoever has invited can start earlier.':
    'Começa quando já não faltar ninguém. Um convite a que ninguém responde deixa de contar ao fim de 7 dias, e quem convidou pode começar mais cedo.',
  'After that, all who take part and the groups see them, and the wager counts.':
    'Depois disso, todos os que participam e os grupos veem-nos, e a aposta conta.',
  'After that, all who take part see them, and the wager counts.':
    'Depois disso, todos os que participam os veem, e a aposta conta.',
  'You take part as {name}.': 'Participas como {name}.',
  'you are one of them': 'és uma destas pessoas',
  'Everybody there, now or later, sees all numbers, notes and amounts, also yours, after the start, and who has to pay. If you take part, you agree to that.':
    'Todos os que lá estão, agora ou mais tarde, veem todos os números, notas e quantias, também os teus, depois do início, e quem tem de pagar. Se participares, concordas com isso.',
  'See the whole wager': 'Ver a aposta toda',
  Agree: 'Concordar',
  'I do not agree': 'Não concordo',
  'Next, you enter what {names} say. Until then, your number and your amount stay hidden.':
    'A seguir, escreves o que {names} dizem. Até lá, o teu número e a tua quantia ficam escondidos.',
  'Next, you enter what {names} say, one after the other.':
    'A seguir, escreves o que {names} dizem, uma pessoa de cada vez.',
  'Ask {name}, and type in the answers.': 'Pergunta a {name} e escreve as respostas.',
  'Or hand over the device, so that both of you answer without knowing the number of the other. That is the most honest way.':
    'Ou passa o dispositivo, para que ambos respondam sem saber o número do outro. É a forma mais honesta.',
  'Or hand over the device, so that nobody hears the number before all have said theirs.':
    'Ou passa o dispositivo, para que ninguém ouça o número antes de todos terem dito o seu.',
  'Everyone chooses an amount. The lowest one counts for everybody.':
    'Cada pessoa escolhe uma quantia. A mais baixa conta para todos.',
  'Save wager': 'Guardar aposta',
  'All time': 'Desde sempre',
  'Last 12 months': 'Últimos 12 meses',
  'Last 3 months': 'Últimos 3 meses',
  'See these in the table': 'Ver estes na tabela',
  Table: 'Tabela',
  Statistics: 'Estatísticas',
  View: 'Vista',
  'Table or statistics': 'Tabela ou estatísticas',
  'Statistics of': 'Estatísticas de',
  'Statistics of {name}': 'Estatísticas de {name}',
  '{name} (guest)': '{name} (sem conta)',
  'Only numbers in wagers that you can see count here, not the predictions of {name}.':
    'Aqui só contam os números em apostas que podes ver, não as previsões de {name}.',
  'You have no results here. These people have some:':
    'Aqui não tens resultados. Estas pessoas têm alguns:',
  '{name} has no results here. These people have some:':
    '{name} não tem resultados aqui. Estas pessoas têm alguns:',
  '{name} and the others': '{name} e os outros',
  '{name} was closer': '{name} esteve mais perto',
  'The other was closer': 'A outra pessoa esteve mais perto',
  'Wagers with a number of somebody. The statistics are about them then.':
    'Apostas com um número de alguém. As estatísticas passam a ser sobre essa pessoa.',
  '{n} results': { one: '{n} resultado', other: '{n} resultados' },
  '{found} of {n} results': { one: '{found} de {n} resultado', other: '{found} de {n} resultados' },
  // Inviting somebody to a wager
  'If friends of yours have wagers with {name} as a guest too, they can each send a link of their own, also if they use another name.':
    'Se pessoas tuas amigas também tiverem apostas com {name} sem conta, cada uma pode enviar a sua própria ligação, mesmo que use outro nome.',
  'Invite someone else': 'Convidar outra pessoa',
  'Make a link': 'Criar uma ligação',
  'You can only invite somebody with one.': 'Só podes convidar alguém com uma conta.',
  'Who takes part: {people}.': 'Quem participa: {people}.',
  'Your last numbers are not sent yet. After that, you can add a guest.':
    'Os teus últimos números ainda não foram enviados. Depois disso, podes juntar alguém sem conta.',
  Guest: 'Sem conta',
  Username: 'Nome de utilizador',
  'Email address': 'Endereço de email',
  Name: 'Nome',
  'Whoever has an account sees the invitation in the app, so you need not send a link. For everybody else, there is one: it is for one person and works once. With it, they also take over your wagers with a guest of the same name.':
    'Quem tem uma conta vê o convite na aplicação, por isso não precisas de enviar uma ligação. Para as outras pessoas, há uma: é para uma só pessoa e funciona uma vez. Com ela, essa pessoa também fica com as tuas apostas com alguém sem conta com o mesmo nome.',
  'With the link, {name} also takes over all your wagers with a guest of this name.':
    'Com a ligação, {name} também fica com todas as tuas apostas com alguém sem conta com este nome.',
  'What do you call {email}?': 'Como tratas {email}?',
  'The others see this name, and not the address.': 'Os outros veem este nome, e não o endereço.',
  'Say what you call this person.': 'Diz como tratas esta pessoa.',
  'The others would see this address. Say what you call this person.':
    'Os outros veriam este endereço. Diz como tratas esta pessoa.',
  'Enter their numbers myself': 'Escrever eu os números dessa pessoa',
  'Enter their numbers myself: {label}': 'Escrever eu os números dessa pessoa: {label}',
  'Save and start': 'Guardar e começar',
  '{name} takes part as a guest then. The link goes on working: with it, they can take over the wager later.':
    'Então {name} participa sem conta. A ligação continua a funcionar: com ela, pode ficar com a aposta mais tarde.',
  'Nobody is missing any more, so the wager starts, and everybody sees all numbers.':
    'Já não falta ninguém, por isso a aposta começa, e toda a gente vê todos os números.',
  '{inviter} has bet with you under this name, without an account. If you take part, these wagers become yours too, and this cannot be undone. If they are not yours, do not take part: the link is for somebody else.':
    '{inviter} apostou contigo com este nome, sem conta. Se participares, essas apostas também passam a ser tuas, e isto não se pode desfazer. Se não forem tuas, não participes: a ligação é para outra pessoa.',
  '{name} sees the invitation in the app.': '{name} vê o convite na aplicação.',
  'Send a link as well': 'Enviar também uma ligação',
  // The picture of the user
  'This file is no picture that your browser can read. Choose another one.':
    'Este ficheiro não é uma imagem que o teu navegador consiga ler. Escolhe outro.',
  'Your picture is saved.': 'A tua imagem foi guardada.',
  'Your picture is removed.': 'A tua imagem foi removida.',
  'Your picture': 'A tua imagem',
  'Your picture is for people in your groups and wagers, and for those whom you invite.':
    'A tua imagem é para as pessoas dos teus grupos e apostas, e para quem convidas.',
  'Change the picture': 'Mudar a imagem',
  'Choose a picture': 'Escolher uma imagem',
  'Remove the picture': 'Remover a imagem',
  // Why all this?
  'We are often more sure than we should be. Wagers with friends show that in a friendly way, and with practice one gets better. Here is how.':
    'Muitas vezes temos mais certeza do que devíamos. As apostas com amigos mostram-no de forma amigável, e com a prática melhora-se. Eis como.',
  'What is epistemology?': 'O que é a epistemologia?',
  'The part of philosophy that asks what we know, and how.':
    'A parte da filosofia que pergunta o que sabemos, e como.',
  'Epistemology asks: what is knowledge, and when is a belief justified? One practical answer is that beliefs are not simply true or false. You hold each one more or less strongly, for example at 70%. Philosophers call this number a credence.':
    'A epistemologia pergunta: o que é o conhecimento, e quando é que uma crença é justificada? Uma resposta prática é que as crenças não são simplesmente verdadeiras ou falsas. Cada uma é mais ou menos forte, por exemplo de 70%. Os filósofos chamam a este número um grau de crença.',
  'New evidence moves the number up or down. Bayes’ rule says how far: much if the evidence fits only one of the answers, and little if it fits all of them.':
    'Novos indícios fazem o número subir ou descer. A regra de Bayes diz quanto: muito se os indícios só se ajustam a uma das respostas, e pouco se se ajustam a todas.',
  'And what do wagers have to do with it? In 1926, the philosopher Frank Ramsey proposed to measure how strongly somebody believes something by the wagers that they would accept. This app does just that. Over time, you also see whether your numbers are calibrated: whether what you call 70% happens in 70% of the cases.':
    'E o que têm as apostas a ver com isto? Em 1926, o filósofo Frank Ramsey propôs medir a força com que alguém acredita em algo pelas apostas que aceitaria. Esta aplicação faz exatamente isso. Com o tempo, também vês se os teus números estão calibrados: se aquilo a que chamas 70% acontece em 70% dos casos.',
  'What is epistemic hygiene?': 'O que é a higiene epistémica?',
  'Small habits that keep wrong beliefs away.': 'Pequenos hábitos que afastam crenças erradas.',
  'You wash your hands so that you do not get ill, and do not make others ill. Epistemic hygiene is the same for beliefs: with a few habits, you catch fewer wrong ones, and pass on fewer.':
    'Lavas as mãos para não adoeceres nem fazeres adoecer os outros. A higiene epistémica é o mesmo para as crenças: com alguns hábitos, apanhas menos crenças erradas e transmites menos.',
  'Say your number first.': 'Diz primeiro o teu número.',
  'Whoever hears the others before is pulled towards them. That is why numbers stay hidden here at first.':
    'Quem ouve os outros antes é puxado para eles. Por isso, aqui os números ficam escondidos no início.',
  'Ask where you know it from.': 'Pergunta de onde é que o sabes.',
  'Have you seen it, or only heard it often? Hearing it five times from the same source counts once.':
    'Viste-o, ou só o ouviste muitas vezes? Ouvi-lo cinco vezes da mesma fonte conta como uma.',
  'Look for what speaks against it.': 'Procura o que fala contra.',
  'What would you expect to see if you were wrong? Then look for exactly that.':
    'O que esperarias ver se estivesses errado? Então procura exatamente isso.',
  'Change your mind in small steps.': 'Muda de opinião em pequenos passos.',
  'From 80% to 65% is no defeat. You only take in what is new.':
    'Passar de 80% para 65% não é uma derrota. Só estás a incluir o que é novo.',
  'Write it down.': 'Escreve-o.',
  'Afterwards, we all believe that we knew it before. A saved number does not.':
    'Depois, todos achamos que já o sabíamos. Um número guardado não.',
  '{name} has not confirmed it yet': '{name} ainda não o confirmou',
  'Why all this?': 'Porquê tudo isto?',
  'Why all this? In 30 seconds:': 'Porquê tudo isto? Em 30 segundos:',
  'For the curious': 'Para os curiosos',
  'Read it': 'Ler',
  'Not now': 'Agora não',
  'All of them': 'Todos',
  'Next: {title}': 'A seguir: {title}',
  'You say': 'Tu dizes',
  'You believe': 'Tu achas',
  'Of 10 things that you call this likely, about {n} should happen.':
    'Em 10 coisas que consideras assim prováveis, cerca de {n} deviam acontecer.',
  'You say what you believe. No other number gives you more on average.':
    'Dizes o que achas. Nenhum outro número te dá mais, em média.',
  'With {stake} at stake, this costs you {cost} on average.':
    'Com {stake} em jogo, isto custa-te em média {cost}.',
  'Why bet with friends?': 'Porquê apostar com amigos?',
  'Talk is cheap. A small stake makes us think.':
    'Falar é fácil. Uma pequena aposta faz-nos pensar.',
  'It costs nothing to say “I am sure”. With something at stake, even a cookie, we ask ourselves: am I really?':
    'Não custa nada dizer «tenho a certeza». Com algo em jogo, nem que seja um bolo, perguntamo-nos: tenho mesmo?',
  'That is the point here. A wager shows who sees something that you do not see, and later who was closer to the truth. The amount does not matter much.':
    'É esse o objetivo aqui. Uma aposta mostra quem vê algo que tu não vês, e mais tarde quem esteve mais perto da verdade. A quantia pouco importa.',
  'What if there are more than two answers?': 'E se houver mais de duas respostas?',
  'Then even your favorite is often wrong.':
    'Nesse caso, até a tua favorita está muitas vezes errada.',
  'Your favorite is the answer that you find most likely. You are wrong if any other answer happens, no matter which.':
    'A tua favorita é a resposta que achas mais provável. Estás errado se acontecer qualquer outra, seja qual for.',
  'For example, the weather on Sunday: sun 40%, clouds 35%, rain 25%. Sun is your favorite, but in 60% of such cases it is cloudy or it rains. So you expect to be wrong 6 times in 10.':
    'Por exemplo, o tempo no domingo: sol 40%, nuvens 35%, chuva 25%. O sol é o teu favorito, mas em 60% destes casos fica nublado ou chove. Por isso, contas enganar-te 6 vezes em 10.',
  'That is no mistake. With many answers, one is rarely very sure. Only ask yourself whether it fits: would you be surprised if your favorite did not happen?':
    'Isso não é um erro. Com muitas respostas, raramente se tem muita certeza. Pergunta só se bate certo: ficarias surpreendido se a tua favorita não acontecesse?',
  'What does 70% mean?': 'O que significa 70%?',
  'A number for “maybe” that you can check later.':
    'Um número para o «talvez», que podes verificar mais tarde.',
  'One result cannot tell whether a number was good. Many can. If everything that you call 70% happens, you were not sure enough.':
    'Um único resultado não diz se um número era bom. Muitos dizem. Se tudo aquilo a que chamas 70% acontece, não tinhas certeza suficiente.',
  'How do I find my number?': 'Como encontro o meu número?',
  'Start with how often such things happen.':
    'Começa pela frequência com que estas coisas acontecem.',
  'Look from the outside.': 'Olha de fora.',
  'How often do things like this happen? If 3 of the last 10 building projects were ready on time, start near 30%.':
    'Com que frequência acontecem coisas assim? Se 3 das últimas 10 obras ficaram prontas a tempo, começa perto de 30%.',
  'Then look at this case.': 'Depois olha para este caso.',
  'What is different here? Move the number, but only a little.':
    'O que é diferente aqui? Mexe no número, mas só um pouco.',
  'Imagine that you are wrong.': 'Imagina que estás errado.',
  'If a good reason comes to mind quickly, you are too sure.':
    'Se te ocorre depressa uma boa razão, tens certeza a mais.',
  'Find your number by comparing it with a spinner':
    'Encontra o teu número comparando-o com uma roleta',
  'Why is my honest number the best one?': 'Porque é que o meu número honesto é o melhor?',
  'Try it: to say more than you believe costs you.':
    'Experimenta: dizer mais do que achas sai-te caro.',
  'This is what the Brier score does, which decides who gets how much. No trick wins more, only knowing more.':
    'É isto que faz a pontuação de Brier, que decide quem recebe quanto. Nenhum truque ganha mais, só saber mais.',
  'Why not simply even odds?': 'Porque não apostar simplesmente um para um?',
  'Because two people are rarely equally sure.':
    'Porque duas pessoas raramente têm a mesma certeza.',
  'You say 70%, Bob says 45%.': 'Tu dizes 70%, o Bob diz 45%.',
  'Even odds, for 5 €': 'Um para um, por 5 €',
  'You expect to win 2.00 €, Bob expects only 0.50 €.': 'Contas ganhar 2,00 €, o Bob só 0,50 €.',
  'With your numbers, for up to 10 €': 'Com os vossos números, até 10 €',
  'Both of you expect to win the same: 0.63 €.': 'Ambos contam ganhar o mesmo: 0,63 €.',
  'And if you say 70% and Bob says 90%? With even odds, both want the same side, so there is no wager. Here there is one.':
    'E se tu disseres 70% e o Bob 90%? Um para um, ambos querem o mesmo lado, por isso não há aposta. Aqui há.',
  'Why am I too sure?': 'Porque é que tenho certeza a mais?',
  'Most people are, above all with hard questions.':
    'A maioria das pessoas tem, sobretudo em perguntas difíceis.',
  'We remember the reasons for our opinion and forget to look for the others. That feels like knowledge.':
    'Lembramo-nos das razões da nossa opinião e esquecemo-nos de procurar as outras. Isso parece conhecimento.',
  'What helps: quick feedback, many small predictions, and friends who disagree.':
    'O que ajuda: resposta rápida, muitas pequenas previsões e amigos que discordam.',
  'See how sure you should be': 'Vê quão certo deves estar',
  'What is a good question?': 'O que é uma boa pergunta?',
  'One that nobody needs to argue about later.': 'Uma sobre a qual ninguém tem de discutir depois.',
  'It has an end.': 'Tem um fim.',
  'Not “soon”, but “before 1 March”.': 'Não «em breve», mas «antes de 1 de março».',
  'Anybody can check it.': 'Qualquer pessoa a pode verificar.',
  'Not “the party is good”, but “the last guest leaves after 2 o’clock”.':
    'Não «a festa é boa», mas «o último convidado sai depois das 2 horas».',
  'You disagree about it.': 'Vocês discordam sobre ela.',
  'If all say 95%, look for another question.': 'Se todos dizem 95%, procurem outra pergunta.',
  'Was I wrong?': 'Eu estava errado?',
  'One surprise can be bad luck. Ten are a pattern.':
    'Uma surpresa pode ser azar. Dez são um padrão.',
  'You said 90% and it did not happen? That alone is no mistake: it should happen 1 time in 10.':
    'Disseste 90% e não aconteceu? Isso por si só não é um erro: deve acontecer 1 vez em 10.',
  'Ask two questions. Did somebody else see it coming, and what did they know? And how often does this happen to you at 90%?':
    'Faz duas perguntas. Alguém o previu, e o que sabia essa pessoa? E quantas vezes te acontece isto com 90%?',
  'Is this gambling?': 'Isto é jogo de azar?',
  'No. Nobody earns money with your wagers.': 'Não. Ninguém ganha dinheiro com as tuas apostas.',
  'Gambling lives from chance, big hopes and a house that always wins. Here there is no house: what one friend loses, another one gets, and no money moves through this site.':
    'O jogo de azar vive da sorte, de grandes esperanças e de uma casa que ganha sempre. Aqui não há casa: o que um amigo perde, outro recebe, e nenhum dinheiro passa por este site.',
  'Keep the stakes so small that losing is funny. If it is ever hard for you to stop betting, please do not use this app, and talk to somebody about it.':
    'Mantém as apostas tão pequenas que perder tenha graça. Se alguma vez te for difícil parar de apostar, por favor não uses esta aplicação e fala com alguém sobre isso.',
  Main: 'Principal',
  'Menu of {name}': 'Menu de {name}',
  'Show people from': 'Mostrar pessoas de',
  everywhere: 'todo o lado',
  'Not in this group': 'Não está neste grupo',
  'Not in this group, only chosen for now': 'Não está neste grupo, só escolhido por agora',
  'Why do you think so?': 'Porque achas isso?',
  'When you were this sure before, you were wrong {wrong} of {all} times.':
    'Das vezes em que tiveste esta certeza, enganaste-te em {wrong} de {all}.',
  'Imagine that you are wrong. What was the reason?': 'Imagina que estás errado. Qual foi a razão?',
  'No answer is more likely than the others for you. That is as good as tossing a coin.':
    'Para ti, nenhuma resposta é mais provável do que as outras. É como atirar uma moeda ao ar.',
  'You expect to be never wrong about this. Really never?':
    'Contas nunca te enganar nisto. Mesmo nunca?',
  'Several answers are equally likely for you, and none is more likely.':
    'Para ti, há várias respostas igualmente prováveis, e nenhuma é mais provável.',
  'What does “wrong” mean here?': 'O que significa «errado» aqui?',
  'You expect that your most likely answer is wrong about {n} times in 10.':
    'Contas que a tua resposta mais provável falhe cerca de {n} vezes em 10.',
  'You expect to be wrong almost half of the time.': 'Contas enganar-te quase metade das vezes.',
  'You expect to be wrong about 1 time in 3.': 'Contas enganar-te cerca de 1 vez em 3.',
  'You expect to be wrong about 1 time in {n}.': 'Contas enganar-te cerca de 1 vez em {n}.',
  '{names} are not in your group, so no group is chosen. A wager does not add anybody to a group.':
    {
      one: '{names} não está no teu grupo, por isso nenhum grupo está escolhido. Uma aposta não junta ninguém a um grupo.',
      other:
        '{names} não estão no teu grupo, por isso nenhum grupo está escolhido. Uma aposta não junta ninguém a um grupo.',
    },
  'When do you expect the result?': 'Quando esperas o resultado?',
  '7 days earlier': '7 dias antes',
  '1 day earlier': '1 dia antes',
  '1 day later': '1 dia depois',
  '7 days later': '7 dias depois',
  'Usual days': 'Dias habituais',
  'In a week': 'Daqui a uma semana',
  'In a month': 'Daqui a um mês',
  'In a year': 'Daqui a um ano',
  'No idea': 'Não faço ideia',
  'Back to the form': 'Voltar ao formulário',
  'Between {names}': 'Entre {names}',
  'Say what the wager is about.': 'Diz sobre o que é a aposta.',
  'Wager between {names}': 'Aposta entre {names}',
  'Tap a friend to bet with them': 'Toca num amigo para apostares com ele',
  'Begin with something whose result you will know soon. Then you see how good your prediction was. Nobody here to bet with? Start with a prediction of your own.':
    'Começa com algo cujo resultado vais saber em breve. Assim vês quão boa foi a tua previsão. Não há aqui ninguém com quem apostar? Começa com uma previsão tua.',
  'Each of them chooses an amount. The lowest one counts for everybody.':
    'Cada uma destas pessoas escolhe uma quantia. A mais baixa conta para todos.',
  'Nobody is chosen. Tap yourself for a prediction, and others too for a wager.':
    'Ninguém está escolhido. Toca em ti para uma previsão, e também noutras pessoas para uma aposta.',
  'A wager needs two people. Tap yourself or somebody else.':
    'Uma aposta precisa de duas pessoas. Toca em ti ou noutra pessoa.',
  '{names} have accounts and bet there. Tap yourself to bet with them.': {
    one: '{names} tem conta e aposta por lá. Toca em ti para apostares com essa pessoa.',
    other: '{names} têm conta e apostam por lá. Toca em ti para apostares com essas pessoas.',
  },
}

export default pt
