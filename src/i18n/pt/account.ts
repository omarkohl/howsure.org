/** Account, groups, statistics, payments, login, and saving a wager of the calculator */
const account = {
  // Account
  'Your name is {name} now.': 'Agora o teu nome é {name}.',
  'You have no name now, only your username.': 'Agora não tens nome, só o teu nome de utilizador.',
  'Site admin': 'Admin do site',
  'You cannot change something here without it.': 'Sem ele não podes mudar nada aqui.',
  'New accounts': 'Contas novas',
  'In total': 'No total',
  'How much the site is used': 'Quanto se usa o site',
  '{active} of {accounts} accounts were here in the last 30 days and are still logged in.':
    '{active} de {accounts} contas estiveram aqui nos últimos 30 dias e ainda têm a sessão iniciada.',
  'Accepted invitations to wagers: {count}': 'Convites para apostas aceites: {count}',
  'Accounts in two or more wagers: {count}': 'Contas em duas ou mais apostas: {count}',
  'What was made in each month': 'O que foi criado em cada mês',
  Month: 'Mês',
  'What was deleted does not count any more, also not in earlier months.':
    'O que foi eliminado já não conta, nem nos meses anteriores.',
  '{username} logs in with {email} now, and is logged out on all devices.':
    '{username} inicia agora sessão com {email}, e a sua sessão terminou em todos os dispositivos.',
  'The notice to the old address has not gone out yet.':
    'O aviso para o endereço antigo ainda não saiu.',
  'Somebody has lost their mailbox': 'Alguém perdeu a sua caixa de correio',
  '{username} gets the address {email}.': '{username} recebe o endereço {email}.',
  'Whoever has the new address gets the whole account, with all private predictions. First make sure who is asking, and that the address is right: let them write to you from it, and call them.':
    'Quem tiver o novo endereço fica com a conta toda, com todas as previsões privadas. Confirma primeiro quem está a pedir e que o endereço está certo: pede que te escreva a partir dele e telefona-lhe.',
  'We send a code to your own address. After the change, the old address gets a notice, if it still works.':
    'Enviamos um código para o teu endereço. Depois da alteração, o endereço antigo recebe um aviso, se ainda funcionar.',
  '{username} is an admin of this group now.': '{username} é agora admin deste grupo.',
  'The admins of a group do not answer': 'Os admins de um grupo não respondem',
  'Make another member an admin. Ask them for the address of the page of the group.':
    'Torna outro membro admin. Pede-lhe o endereço da página do grupo.',
  'Address of the group': 'Endereço do grupo',
  'Username of the member': 'Nome de utilizador do membro',
  'Your username is {username} now.': 'Agora o teu nome de utilizador é {username}.',
  'Your address is changed. From now on, the mails to log in go to {address}. Your other devices are logged out.':
    'O teu endereço foi alterado. A partir de agora, os emails para iniciar sessão vão para {address}. Os teus outros dispositivos ficaram sem sessão.',
  'Delete account': 'Eliminar conta',
  'You cannot delete the account without it.': 'Sem ele não podes eliminar a conta.',
  'You cannot change something here, or log out, without it.':
    'Sem ele não podes mudar nada aqui, nem terminar a sessão.',
  'Name, shown instead of your username': 'Nome, mostrado em vez do teu nome de utilizador',
  'None yet': 'Ainda nenhum',
  'None yet.': 'Ainda nenhum.',
  'Change name': 'Mudar nome',
  Change: 'Mudar',
  'Add name': 'Juntar nome',
  Add: 'Juntar',
  'Username, nobody else has the same one': 'Nome de utilizador, ninguém tem o mesmo',
  'Change username': 'Mudar nome de utilizador',
  'Choose one': 'Escolher um',
  'Email address, only you see it': 'Endereço de email, só tu o vês',
  'Change email address': 'Mudar endereço de email',
  Mails: 'Emails',
  'Logging out deletes this.': 'Terminar a sessão apaga isto.',
  'Your data': 'Os teus dados',
  'One file with everything that this site has stored about you.':
    'Um ficheiro com tudo o que este site armazenou sobre ti.',
  'Send me a mail when the day has come on which I expect a result, one for each prediction or wager':
    'Enviar-me um email quando chegar o dia em que espero um resultado, um por cada previsão ou aposta',
  'You get a mail when a result is expected.': 'Recebes um email quando se espera um resultado.',
  'You get no mails about expected results any more.':
    'Já não recebes emails sobre resultados esperados.',
  'Send me a mail when somebody invites me to a wager':
    'Enviar-me um email quando alguém me convida para uma aposta',
  'You get a mail when somebody invites you.': 'Recebes um email quando alguém te convida.',
  'You get no mails about invitations any more. Your start page still shows them.':
    'Já não recebes emails sobre convites. A tua página inicial continua a mostrá-los.',
  'Send me a mail when somebody proposes the result of a wager in which I take part, another text for it or who sees it, and a reminder if I do not answer':
    'Enviar-me um email quando alguém propõe o resultado de uma aposta em que participo, outro texto para ela ou quem a vê, e um lembrete se eu não responder',
  'You get a mail when somebody proposes a result or asks something else about a wager.':
    'Recebes um email quando alguém propõe um resultado ou pergunta outra coisa sobre uma aposta.',
  'You get no mails about results and other questions any more. Your start page still shows them. If you do not answer for 7 days, that can count as a yes.':
    'Já não recebes emails sobre resultados e outras perguntas. A tua página inicial continua a mostrá-los. Se não responderes durante 7 dias, isso pode contar como um sim.',

  // Blocked people
  'Say whom you want to block.': 'Diz quem queres bloquear.',
  '{username} is blocked.': 'Bloqueaste {username}.',
  '{username} is not blocked any more.': 'Desbloqueaste {username}.',
  'Blocked people': 'Pessoas bloqueadas',
  'Their invitations do not appear on your start page, and you get no mails about them. They do not notice. Wagers that you have together go on as before, also with mails and notifications, and a link that they send you still works.':
    'Os convites destas pessoas não aparecem na tua página inicial, e não recebes emails sobre eles. Elas não se apercebem. As apostas que têm em conjunto continuam como antes, também com emails e notificações, e uma ligação que te enviem continua a funcionar.',
  'You have blocked nobody.': 'Não bloqueaste ninguém.',
  Blocked: 'Com bloqueio',
  'Unblock {username}': 'Desbloquear {username}',
  Unblock: 'Desbloquear',
  'Username to block': 'Nome de utilizador a bloquear',

  // Statistics
  'Do things happen as often as you say?': 'As coisas acontecem com a frequência que dizes?',
  'Do things happen as often as {name} says?':
    'As coisas acontecem com a frequência que {name} diz?',
  'Does {name} get better?': '{name} está a melhorar?',
  'The numbers are spread out too much to tell yet. This needs at least three results with similar numbers.':
    'Os números ainda estão demasiado dispersos para se saber. São precisos pelo menos três resultados com números parecidos.',
  'On the line, things called 70% likely happened 70% of the time. Below it, they happened less often than that, above it more often.':
    'Na linha, o que se considerou 70% provável aconteceu 70% das vezes. Abaixo dela, aconteceu menos vezes, acima, mais vezes.',
  'What was said against what happened. The table below has the same numbers.':
    'O que se disse comparado com o que aconteceu. A tabela abaixo tem os mesmos números.',
  Said: 'Dito',
  'It happened': 'Aconteceu',
  'What was said against what happened': 'O que se disse comparado com o que aconteceu',
  'On average': 'Em média',
  Happened: 'Aconteceu',
  'With two outcomes, “Yes 8%” counts as “No 92%”.':
    'Com duas respostas, «Sim 8%» conta como «Não 92%».',
  'If you changed your mind, each number counts for as long as you kept it.':
    'Se mudaste de opinião, cada número conta pelo tempo que o mantiveste.',
  'Groups with fewer than 3 results are left out.':
    'Grupos com menos de 3 resultados ficam de fora.',
  'Do you get better?': 'Estás a melhorar?',
  'The higher, the better: 0 is perfect. The results are in the order in which they were known.':
    'Quanto mais alto, melhor: 0 é perfeito. Os resultados estão pela ordem em que se souberam.',
  'The scores, one result after the other. The table with the same wagers and predictions has the numbers.':
    'As pontuações, um resultado após o outro. A tabela com as mesmas apostas e previsões tem os números.',
  '{claim}{day} · average {value}': '{claim}{day} · média {value}',
  'one result': 'um resultado',
  'average of the last {WINDOW}': 'média dos últimos {WINDOW}',
  'blind guess: {value}': 'palpite às cegas: {value}',
  'Nothing is finished yet. As soon as one of your predictions has a result, you see here how good it was.':
    'Ainda nada terminou. Assim que uma das tuas previsões tiver resultado, vês aqui quão boa foi.',
  'With fewer than {n}, the numbers still say more about luck than about skill.':
    'Com menos de {n}, os números ainda dizem mais sobre sorte do que sobre perícia.',
  'There is no score: these results were known before your first number, or your numbers count in your own copy.':
    'Não há pontuação: estes resultados já se sabiam antes do teu primeiro número, ou os teus números contam na tua própria cópia.',
  'Average score': 'Pontuação média',
  'Lead over a blind guess': 'Vantagem sobre um palpite às cegas',
  '100% is perfect, 0% is as good as guessing.': '100% é perfeito, 0% é o mesmo que adivinhar.',
  'Your favorite happened': 'A tua favorita aconteceu',
  'The favorite happened': 'A favorita aconteceu',
  '{right} of {claims} times. It got {percent} on average.':
    '{right} de {claims} vezes. Tinha em média {percent}.',
  '{right} of {claims} times. You gave it {percent} on average.':
    '{right} de {claims} vezes. Deste-lhe em média {percent}.',
  'There never was one: the most likely outcomes were equally likely.':
    'Nunca houve uma: as respostas mais prováveis eram igualmente prováveis.',
  'Changing your mind': 'Mudar de opinião',
  'The scores of your first and of your last numbers, for the {n} claims that you updated.': {
    one: 'As pontuações dos teus primeiros e dos teus últimos números, na {n} afirmação que atualizaste.',
    other:
      'As pontuações dos teus primeiros e dos teus últimos números, nas {n} afirmações que atualizaste.',
  },
  'Update your numbers when you learn something new. Then you see here whether that helps.':
    'Atualiza os teus números quando souberes algo novo. Assim vês aqui se isso ajuda.',
  'The score is the Brier score: 0 is perfect, 2 is the worst.':
    'A pontuação é a pontuação de Brier: 0 é perfeito, 2 é o pior.',
  'In each claim, a number counts for as long as you kept it.':
    'Em cada afirmação, um número conta pelo tempo que o mantiveste.',
  'A blind guess gives every outcome the same probability.':
    'Um palpite às cegas dá a mesma probabilidade a todas as respostas.',
  'You are a bit too sure.': 'Tens um pouco de certeza a mais.',
  '{name} is a bit too sure.': '{name} tem um pouco de certeza a mais.',
  '{name} could be more sure.': '{name} podia ter mais certeza.',
  'You could be more sure.': 'Podias ter mais certeza.',
  'That fits well.': 'Bate certo.',
  'It made no difference.': 'Não fez diferença.',
  'It helped.': 'Ajudou.',
  'It did not help.': 'Não ajudou.',
  'Your best calls': 'Os teus melhores palpites',
  'The best calls': 'Os melhores palpites',
  'The biggest surprises': 'As maiores surpresas',
  'Your biggest surprises': 'As tuas maiores surpresas',
  'What the wagers brought': 'O que as apostas renderam',
  'Wins, losses and the balance': 'Ganhos, perdas e o saldo',
  Balance: 'Saldo',
  Won: 'Ganho',
  Lost: 'Perdido',
  'The same as a blind guess.': 'O mesmo que um palpite às cegas.',
  'Better than a blind guess, which gets {guess}.':
    'Melhor que um palpite às cegas, que tem {guess}.',
  'Worse than a blind guess, which gets {guess}.': 'Pior que um palpite às cegas, que tem {guess}.',

  // Mail address, login and deletion
  'You cannot change the address without it.': 'Sem ele não podes mudar o endereço.',
  'Checking…': 'A verificar…',
  'Change address': 'Mudar endereço',
  'Send again or change the address': 'Enviar outra vez ou mudar o endereço',
  'We send a code to your present address, then one to the new address. Nothing changes until you have entered both here.':
    'Enviamos um código para o teu endereço atual, depois um para o novo. Nada muda até teres escrito os dois aqui.',
  'First the code from your present address. Then we send one to the new address.':
    'Primeiro o código do teu endereço atual. Depois enviamos um para o novo endereço.',
  'Now the code from your new address.': 'Agora o código do teu novo endereço.',
  'New email address': 'Novo endereço de email',
  'Send code': 'Enviar código',
  'You cannot change the name without it.': 'Sem ele não podes mudar o nome.',
  Code: 'Código',
  'We sent a mail to {address}.': 'Enviámos um email para {address}.',
  'Enter the 6 digits, or open the link in it.':
    'Escreve os 6 dígitos, ou abre a ligação que lá está.',
  'Enter the 6 digits.': 'Escreve os 6 dígitos.',
  'Enter the 6 digits from the mail.': 'Escreve os 6 dígitos do email.',
  'It can take a minute; look in the spam folder too.':
    'Pode demorar um minuto; vê também na pasta de spam.',
  'This deletes your username, your email address, and all your predictions and wagers, also those with guests. It happens at once, and nobody can bring them back. A wager that others with an account take part in stays for them, without your name and notes. Your numbers stay in it if it has started. Backups of this site can hold them for some time longer. So can your other devices, until you log out there.':
    'Isto elimina o teu nome de utilizador, o teu endereço de email e todas as tuas previsões e apostas, também as com pessoas sem conta. Acontece de imediato, e ninguém as pode recuperar. Uma aposta em que participam outras pessoas com conta continua para elas, sem o teu nome e as tuas notas. Os teus números ficam nela se já tiver começado. As cópias de segurança deste site podem guardá-los durante mais algum tempo. Os teus outros dispositivos também, até terminares a sessão neles.',
  'Your groups go on without you. If you are the only admin of one, whoever has been in it for the longest time becomes admin. A group with nobody else is deleted.':
    'Os teus grupos continuam sem ti. Se és o único admin de um, passa a ser admin quem está nele há mais tempo. Um grupo sem mais ninguém é eliminado.',
  'You can make a new account with the same address. But nobody can take your username again, not even you, so that nobody is mistaken for you.':
    'Podes criar uma conta nova com o mesmo endereço. Mas ninguém pode voltar a usar o teu nome de utilizador, nem tu, para que ninguém seja confundido contigo.',
  'This goes too.': 'Isto também desaparece.',
  'Do you want to keep a copy? Download it first.':
    'Queres guardar uma cópia? Descarrega-a primeiro.',
  'To go on, you need a code that we send to your address.':
    'Para continuar, precisas de um código que enviamos para o teu endereço.',
  'Deleting…': 'A eliminar…',
  'Delete my account': 'Eliminar a minha conta',
  'Send again': 'Enviar outra vez',
  'Send me a code': 'Enviar-me um código',
  'Preparing…': 'A preparar…',
  'Download everything': 'Descarregar tudo',
  'Log out on all devices': 'Terminar sessão em todos os dispositivos',
  'You cannot log in without it.': 'Sem ele não podes iniciar sessão.',
  'We send you a mail with a code. You need no password. If you have no account yet, this creates one: see what it stores and {link}.':
    'Enviamos-te um email com um código. Não precisas de palavra-passe. Se ainda não tens conta, isto cria uma: vê o que armazena e {link}.',
  'who can read it': 'quem o pode ler',
  'Send mail': 'Enviar email',
  'Enter the code of the last mail': 'Escreve o código do último email',
  'Look into your mail': 'Vê o teu email',
  'Your wager is only in this browser: to save it, log in here, not on another device.':
    'A tua aposta só está neste navegador: para a guardares, inicia sessão aqui, não noutro dispositivo.',
  'Your prediction is only in this browser: to save it, log in here, not on another device.':
    'A tua previsão só está neste navegador: para a guardares, inicia sessão aqui, não noutro dispositivo.',
  'Your result is only in this browser: to save it, log in here, not on another device.':
    'O teu resultado só está neste navegador: para o guardares, inicia sessão aqui, não noutro dispositivo.',
  'You opened the link from your mail.': 'Abriste a ligação do teu email.',
  'Checking the link…': 'A verificar a ligação…',
  'You are logged in as {username} now.': 'Agora tens a sessão iniciada como {username}.',
  'Log in as {email}': 'Iniciar sessão como {email}',
  'You are logged in as {email}. You do not want an account? {link}':
    'Tens a sessão iniciada como {email}. Não queres uma conta? {link}',
  'Log out or delete the account': 'Terminar sessão ou eliminar a conta',
  '3 to 20 characters: a-z, 0-9, - and _. Nobody else has the same one. Other people never see your email address.':
    '3 a 20 caracteres: a-z, 0-9, - e _. Ninguém tem o mesmo. As outras pessoas nunca veem o teu endereço de email.',
  'Nobody can take “{replaces}” again after a change, not even you. So nobody is mistaken for you.':
    'Depois de uma mudança, ninguém pode voltar a usar «{replaces}», nem tu. Assim ninguém é confundido contigo.',
  'You can change it later.': 'Podes mudá-lo mais tarde.',
  'Your name': 'O teu nome',
  'What your friends call you, such as Bob. It shows instead of your username, and others can have the same one.':
    'Como os teus amigos te tratam, por exemplo Bob. Aparece em vez do teu nome de utilizador, e outras pessoas podem ter o mesmo.',
  'The account has changed in the meantime.': 'A conta mudou entretanto.',

  // Links in mails that turn them off
  'Turn off reminders?': 'Desligar lembretes?',
  'You get a mail when the day has come on which you expect a result. Without these mails, your start page still shows what waits for you.':
    'Recebes um email quando chega o dia em que esperas um resultado. Sem estes emails, a tua página inicial continua a mostrar o que está à tua espera.',
  'Reminders are off': 'Os lembretes estão desligados',
  'You get no more mails about expected results.':
    'Não recebes mais emails sobre resultados esperados.',
  'Turn off mails about invitations?': 'Desligar emails sobre convites?',
  'You get a mail when somebody invites you to a wager or a group. Without these mails, your start page still shows them.':
    'Recebes um email quando alguém te convida para uma aposta ou um grupo. Sem estes emails, a tua página inicial continua a mostrá-los.',
  'Mails about invitations are off': 'Os emails sobre convites estão desligados',
  'You get no more mails about invitations. Your start page still shows them.':
    'Não recebes mais emails sobre convites. A tua página inicial continua a mostrá-los.',
  'Turn off mails about results and other questions?':
    'Desligar emails sobre resultados e outras perguntas?',
  'You get a mail when somebody proposes the result of a wager in which you take part, another text for it or who sees it, and a reminder if you do not answer. Without these mails, your start page still shows them. If you do not answer for 7 days, that can count as a yes.':
    'Recebes um email quando alguém propõe o resultado de uma aposta em que participas, outro texto para ela ou quem a vê, e um lembrete se não responderes. Sem estes emails, a tua página inicial continua a mostrá-los. Se não responderes durante 7 dias, isso pode contar como um sim.',
  'Mails about results and other questions are off':
    'Os emails sobre resultados e outras perguntas estão desligados',
  'You get no more mails about results and other questions. Look at your start page from time to time: if you do not answer for 7 days, that can count as a yes.':
    'Não recebes mais emails sobre resultados e outras perguntas. Vê a tua página inicial de vez em quando: se não responderes durante 7 dias, isso pode contar como um sim.',
  'You can turn the mails on again on your {accountPage}.':
    'Podes voltar a ligar os emails na tua {accountPage}.',
  'Turning off…': 'A desligar…',
  'Turn off': 'Desligar',
  'A part of the link is missing.': 'Falta uma parte da ligação.',
  'You can also turn them off on your {accountPage}.':
    'Também os podes desligar na tua {accountPage}.',
  'account page': 'página da conta',

  // Shortcuts and lists
  'Next in the list': 'Seguinte na lista',
  'Previous in the list': 'Anterior na lista',
  'Resolve the chosen one': 'Dar o resultado da escolhida',
  'Open ones': 'Em aberto',
  'Those whose result is due': 'Aquelas cujo resultado está em falta',
  'Finished ones': 'Terminadas',
  'Only predictions': 'Só previsões',
  'Only wagers': 'Só apostas',
  'Next field': 'Campo seguinte',
  Ctrl: 'Ctrl',
  'Save, from any field': 'Guardar, a partir de qualquer campo',
  'Change the number': 'Mudar o número',
  Esc: 'Esc',
  'Leave the field, for the other shortcuts': 'Sair do campo, para os outros atalhos',
  'New wager or prediction': 'Nova aposta ou previsão',
  'Go to Home': 'Ir para o Início',
  'Go to the table with everything': 'Ir para a tabela com tudo',
  'Go to my groups': 'Ir para os meus grupos',
  'Go to my statistics': 'Ir para as minhas estatísticas',
  'Go to open payments': 'Ir para os pagamentos em aberto',
  'Go to my account': 'Ir para a minha conta',
  'Show this help': 'Mostrar esta ajuda',
  'On this page': 'Nesta página',
  'In forms': 'Em formulários',
  Everywhere: 'Em todo o lado',
  'Single keys do nothing while you type in a field.':
    'Teclas isoladas não fazem nada enquanto escreves num campo.',
  'You can turn them off under “Account”.': 'Podes desligá-las em «Conta».',
  'They are off: turn them on under “Account”.': 'Estão desligados: liga-os em «Conta».',
  'Open or close the form': 'Abrir ou fechar o formulário',

  // People in the forms
  'People of earlier wagers': 'Pessoas de apostas anteriores',
  'How sure is {name}?': 'Quão certo está {name}?',
  '{name} does not take part.': '{name} não participa.',
  '{name}: does not take part': '{name}: não participa',
  '{name}: takes part': '{name}: participa',
  'Does not take part': 'Não participa',
  'Takes part': 'Participa',
  '{name} bets at most': '{name} aposta no máximo',
  'New people': 'Pessoas novas',
  'Person {value}': 'Pessoa {value}',
  'Name of the new person': 'Nome da pessoa nova',
  'How sure are they?': 'Quão certa está?',
  '+ Another person': '+ Outra pessoa',

  // Groups
  'The group is there. Now you can invite people.':
    'O grupo está criado. Agora podes convidar pessoas.',
  'You are in the group now.': 'Agora estás no grupo.',
  'You are in this group already.': 'Já estás neste grupo.',
  'You have left the group.': 'Saíste do grupo.',
  'The group is deleted.': 'O grupo foi eliminado.',
  'The link of a group works for 7 days, and one that is for you alone works once. This one is too old or was used, or an admin has ended it, or a part of it is missing.':
    'A ligação de um grupo funciona durante 7 dias, e uma que é só para ti funciona uma vez. Esta é demasiado antiga ou foi usada, ou um admin terminou-a, ou falta-lhe uma parte.',
  'Ask an admin of the group for a new one if you want to join.':
    'Pede uma nova a um admin do grupo se quiseres entrar.',
  'You are invited to a group': 'Tens um convite para um grupo',
  'On this site, people write down how likely they think something is, and bet on it with their friends.':
    'Neste site, as pessoas escrevem quão provável acham que algo é, e apostam nisso com os amigos.',
  'You see which group it is, and who is in it, after you have logged in.':
    'Vês que grupo é, e quem lá está, depois de iniciares sessão.',
  'You are invited to the group “{name}”': 'Tens um convite para o grupo «{name}»',
  'You can only join with one.': 'Só podes entrar com uma conta.',
  'Who is in it': 'Quem lá está',
  Members: 'Membros',
  'Everybody in the group, now and later, can see your name and username: {name}. You can leave at any time.':
    'Todas as pessoas do grupo, agora e mais tarde, podem ver o teu nome e o teu nome de utilizador: {name}. Podes sair quando quiseres.',
  'Joining…': 'A entrar…',
  'Join the group': 'Entrar no grupo',
  'If you do not want to join, there is nothing to do.':
    'Se não quiseres entrar, não há nada a fazer.',
  'Name of the group': 'Nome do grupo',
  'There is no such group, or you are not in it. {link}.':
    'Não existe esse grupo, ou não estás nele. {link}.',
  'Go to your groups': 'Ir para os teus grupos',
  'The group has a new name.': 'O grupo tem um nome novo.',
  'You cannot change the group without it.': 'Sem ele não podes mudar o grupo.',
  'Parts of the group': 'Partes do grupo',
  Shared: 'Partilhado',
  Rankings: 'Classificações',
  'Rename the group': 'Mudar o nome do grupo',
  'Only an admin can invite people to this group.':
    'Só um admin pode convidar pessoas para este grupo.',
  'There is a new link. Send it to the people whom you want in the group.':
    'Há uma ligação nova. Envia-a às pessoas que queres no grupo.',
  'Invite with a link': 'Convidar com uma ligação',
  'Invite friends': 'Convidar amigos',
  'Whom do you want in the group?': 'Quem queres no grupo?',
  'With a username, they see the invitation in the app. For everybody else there is a link: it is for one person and works once.':
    'Com um nome de utilizador, veem o convite na aplicação. Para as outras pessoas há uma ligação: é para uma só pessoa e funciona uma vez.',
  'The link for {name} is below. Send it to them.': 'A ligação para {name} está abaixo. Envia-lha.',
  '{name} is not invited any more.': 'O convite de {name} foi retirado.',
  Invited: 'Convites',
  'Invited until {time}': 'Convite válido até {time}',
  'Has not joined': 'Não entrou',
  'You have answered it, or it was withdrawn or is older than 7 days, or you have blocked whoever has sent it. Perhaps the group is gone.':
    'Já respondeste, ou foi retirado ou tem mais de 7 dias, ou bloqueaste quem o enviou. Talvez o grupo já não exista.',
  'Do not join': 'Não entrar',
  'Do not join?': 'Não entrar?',
  'The admins of the group see that you have not joined. The invitation ends.':
    'Os admins do grupo veem que não entraste. O convite termina.',
  'You have not joined the group': 'Não entraste no grupo',
  'If you change your mind, ask for a new invitation. {link}':
    'Se mudares de ideias, pede um novo convite. {link}',
  'The link works for several people until {time}. Whoever has it can join.':
    'A ligação funciona para várias pessoas até {time}. Quem a tiver pode entrar.',
  'Replacing…': 'A substituir…',
  'Replace the link': 'Substituir a ligação',
  'Everybody with the link can join, for 7 days. There is none at the moment.':
    'Todas as pessoas com a ligação podem entrar, durante 7 dias. De momento não há nenhuma.',
  'Replace the link?': 'Substituir a ligação?',
  'You get a new one for 7 days. The present link does not work any more.':
    'Recebes uma nova para 7 dias. A ligação atual deixa de funcionar.',
  Replace: 'Substituir',
  '{fullName} is an admin now.': '{fullName} é agora admin.',
  '{fullName} is not in the group any more.': '{fullName} já não está no grupo.',
  Admin: 'Admin',
  'Make {fullName} an admin': 'Tornar {fullName} admin',
  'Make admin': 'Tornar admin',
  'Remove {fullName}': 'Remover {fullName}',
  Remove: 'Remover',
  'Make {name} an admin?': 'Tornar {name} admin?',
  'Admins rename the group, invite and remove people, also you, and make others admin. You cannot take this back, only remove the person.':
    'Os admins mudam o nome do grupo, convidam e removem pessoas, também a ti, e tornam outras admin. Não podes voltar atrás, só remover a pessoa.',
  'Remove {name}?': 'Remover {name}?',
  'They do not see the group any more, and find out when they look for it. The group does not see any more what they have shared.':
    'Esta pessoa deixa de ver o grupo, e descobre-o quando o procurar. O grupo deixa de ver o que ela partilhou.',
  'The link ends too, or they could come back with it. For others, make a new one.':
    'A ligação também termina, ou a pessoa poderia voltar com ela. Para as outras pessoas, cria uma nova.',
  'Leaving…': 'A sair…',
  'Leave the group': 'Sair do grupo',
  'Leave {name}?': 'Sair de {name}?',
  'Leave and delete': 'Sair e eliminar',
  'You cannot make a group without it.': 'Sem ele não podes criar um grupo.',
  'You are in no group yet.': 'Ainda não estás em nenhum grupo.',
  'You are an admin.': 'És admin.',
  'Then you invite friends in the app, and others with a link. To join a group of somebody else, ask them for an invitation.':
    'Depois convidas amigos na aplicação, e outras pessoas com uma ligação. Para entrares no grupo de outra pessoa, pede-lhe um convite.',
  'Create group': 'Criar grupo',
  'The group needs a name.': 'O grupo precisa de um nome.',
  'In a group, people show each other their predictions and wagers, and compare how good they are. The others see only what is shared with the group.':
    'Num grupo, as pessoas mostram umas às outras as suas previsões e apostas, e comparam quão boas são. Os outros veem só o que é partilhado com o grupo.',
  'Nobody else is in it. The group is deleted, and nobody can bring it back.':
    'Não há mais ninguém nele. O grupo é eliminado, e ninguém o pode recuperar.',
  'The others do not see any more what you have shared.':
    'Os outros deixam de ver o que partilhaste.',
  '{name}, who has been in it for the longest time, becomes admin.':
    '{name}, quem está nele há mais tempo, passa a ser admin.',
  '{name} becomes admin.': '{name} passa a ser admin.',
  'You do not see the group any more, and need a link or an invitation to come back.':
    'Deixas de ver o grupo, e precisas de uma ligação ou de um convite para voltar.',
  'The rankings need a connection.': 'As classificações precisam de ligação.',
  'This year ({year})': 'Este ano ({year})',
  'How much better somebody’s Brier score is than the average of the others in the same wager. More is better, and 0 is as good as the others. Guests do not count.':
    'Quão melhor é a pontuação de Brier de alguém do que a média das outras pessoas na mesma aposta. Mais é melhor, e 0 é tão bom como os outros. As pessoas sem conta não contam.',
  'The average Brier score: 0 is perfect, 2 is the worst, so less is better. People set most of these results alone. Numbers that somebody shares from a wager count too.':
    'A pontuação de Brier média: 0 é perfeito, 2 é o pior, por isso menos é melhor. A maioria destes resultados é de previsões individuais. Os números que alguém partilha de uma aposta também contam.',
  'A wager or prediction counts if it was shared with the group before its result was known.':
    'Uma aposta ou previsão conta se foi partilhada com o grupo antes de o resultado se saber.',
  '{children} A place needs at least {minimum} {things}, as fewer say more about luck.':
    '{children} Um lugar precisa de pelo menos {minimum} {things}, pois menos dizem mais sobre sorte.',
  wagers: 'apostas',
  predictions: 'previsões',
  Place: 'Lugar',
  Score: 'Pontuação',
  '{count} of {minimum}': '{count} de {minimum}',

  // Invitations
  'This invitation does not work any more': 'Este convite já não funciona',
  'You have answered it, or it was withdrawn or is older than 7 days, or you have blocked whoever has sent it. Perhaps the wager has started already.':
    'Já respondeste, ou foi retirado ou tem mais de 7 dias, ou bloqueaste quem o enviou. Talvez a aposta já tenha começado.',
  'Each link is for one person, works once and for 7 days. This one was used, is too old, or was withdrawn. Perhaps the wager has started already, or a part of the link is missing.':
    'Cada ligação é para uma só pessoa, funciona uma vez e durante 7 dias. Esta foi usada, é demasiado antiga ou foi retirada. Talvez a aposta já tenha começado, ou falte uma parte da ligação.',
  'Ask for a new link if you want to take part.': 'Pede uma ligação nova se quiseres participar.',
  'Your numbers are not saved. You had typed:':
    'Os teus números não foram guardados. Tinhas escrito:',
  'You do not take part': 'Não participas',
  'If you change your mind, ask for a new link. {link}':
    'Se mudares de ideias, pede uma ligação nova. {link}',
  '{username} is blocked': 'Bloqueaste {username}',
  'You do not take part. {username} does not notice that you have blocked them. You can undo it on your {link}. {link2}':
    'Não participas. {username} não se apercebe do bloqueio. Podes desfazê-lo na tua {link}. {link2}',
  'This link is for somebody else': 'Esta ligação é para outra pessoa',
  'You take part already': 'Já participas',
  'You have made this invitation. Send the link to the person whom you want to invite.':
    'Este convite é teu. Envia a ligação à pessoa que queres convidar.',
  'Each person needs a link of their own.': 'Cada pessoa precisa de uma ligação própria.',
  'This is what you typed here last. Compare it with your numbers in the wager:':
    'Isto é o que escreveste aqui da última vez. Compara com os teus números na aposta:',
  'Up to {amount}': 'Até {amount}',
  'Waiting for {names}': 'À espera de {names}',
  'Nobody is missing': 'Não falta ninguém',
  'All numbers stay hidden until everybody is ready.':
    'Todos os números ficam escondidos até todos estarem prontos.',
  'Nobody sees the numbers, amounts and notes of the others before the start.':
    'Ninguém vê os números, quantias e notas dos outros antes do início.',
  'You can change your own numbers until then. New private numbers are possible again after the start, so that nobody takes them for the answer.':
    'Até lá podes mudar os teus números. Novos números privados voltam a ser possíveis depois do início, para que ninguém os tome pela resposta.',
  'Your last numbers are not sent yet. Until they are, you cannot start the wager or withdraw an invitation, as it would start with the old ones.':
    'Os teus últimos números ainda não foram enviados. Até lá, não podes começar a aposta nem retirar um convite, pois começaria com os antigos.',
  'Withdraw the wager': 'Retirar a aposta',
  'Ready, numbers hidden': 'Pronto, números escondidos',
  'Bets up to {amount}': 'Aposta até {amount}',
  'Ready. Only you see this.': 'Pronto. Só tu vês isto.',
  'Ready. Only you see this, as you have typed it.':
    'Pronto. Só tu vês isto, pois foste tu que o escreveste.',
  'No numbers yet': 'Ainda sem números',
  'Not taking part': 'Não participa',
  'The link works until {time}.': 'A ligação funciona até {time}.',
  'You see the link when there is a connection.': 'Vês a ligação quando houver ligação à Internet.',
  'New invitation link for {label}': 'Nova ligação de convite de {label}',
  'New invitation link': 'Nova ligação de convite',
  'Withdraw the invitation of {label}': 'Retirar o convite de {label}',
  'Start a new one': 'Começar uma nova',

  // Payments
  'It may be marked as received.': 'Pode ser marcado como recebido.',
  'It may still be marked as received.': 'Ainda pode ser marcado como recebido.',
  '1 of {length} payments may be marked as received.':
    '1 de {length} pagamentos pode ser marcado como recebido.',
  'Marked: at least {done} of {all} payments.': 'Marcados: pelo menos {done} de {all} pagamentos.',
  'Marked: {done} of {all} payments.': 'Marcados: {done} de {all} pagamentos.',
  'Still marked: at most {done} of {all} payments.':
    'Ainda marcados: no máximo {done} de {all} pagamentos.',
  'Still marked: {done} of {all} payments.': 'Ainda marcados: {done} de {all} pagamentos.',
  'What wagers with a result have left to pay. You pay each other outside of this site.':
    'O que falta pagar das apostas com resultado. Pagam-se fora deste site.',
  'You need a connection to mark a payment.': 'Precisas de ligação para marcar um pagamento.',
  'Undone: not marked as received any more.': 'Desfeito: já não está marcado como recebido.',
  Undo: 'Desfazer',
  'No payment is open. After the result of a wager, you see here who pays whom.':
    'Não há pagamentos em aberto. Depois do resultado de uma aposta, vês aqui quem paga a quem.',
  'You owe': 'Deves',
  'Have you paid? Then you are done: whoever gets it confirms it here. For somebody without an account, whoever has made the wager does it.':
    'Já pagaste? Então está feito da tua parte: quem recebe confirma aqui. Por alguém sem conta, confirma quem criou a aposta.',
  'Have you paid? Then you are done: whoever gets it confirms it here.':
    'Já pagaste? Então está feito da tua parte: quem recebe confirma aqui.',
  'You get': 'Vais receber',
  'Mark what you have received. The others see that they have paid.':
    'Marca o que recebeste. Os outros veem que pagaram.',
  'Between others': 'Entre outras pessoas',
  'Whoever gets these has no account. You have made the wager, so you mark what has arrived.':
    'Quem recebe estes não tem conta. Foste tu que criaste a aposta, por isso marcas o que chegou.',
  'Marked: {paysInWords} {amount}.': 'Marcado: {paysInWords} {amount}.',
  'Marked: {paysInWords} {total}.': 'Marcado: {paysInWords} {total}.',
  'All {value}: {transferInWords}': 'Todos os {value}: {transferInWords}',
  'All {value}': 'Todos os {value}',
  '{amount} from {name}': '{amount} de {name}',
  '{amount} to {name}': '{amount} a {name}',
  '{amount} from {name} to {name2}': '{amount} de {name} a {name2}',
  Paid: 'Pago',
  Received: 'Recebido',
  '{name} (without an account)': '{name} (sem conta)',

  // Saving a wager of the calculator
  'Not saved, only in this link': 'Não guardado, só nesta ligação',
  'Log in to save it': 'Inicia sessão para guardar',
  'There is no wager in this link. {link}': 'Não há nenhuma aposta nesta ligação. {link}',
  'Nothing can be saved now. The address of this page holds the whole wager: you can come back later.':
    'Agora não se pode guardar nada. O endereço desta página contém a aposta toda: podes voltar mais tarde.',
  'This wager cannot be saved yet:': 'Esta aposta ainda não pode ser guardada:',
  'Change it in the calculator': 'Mudar na calculadora',
  'Which one are you?': 'Qual destas pessoas és tu?',
  'The others become guests: they need no account, and you say what happened.':
    'As outras ficam sem conta: não precisam de uma, e és tu que dizes o que aconteceu.',
  'None of them': 'Nenhuma delas',
  'I only write down a wager of others. It does not count in my statistics.':
    'Só estou a anotar uma aposta de outras pessoas. Não conta nas minhas estatísticas.',
  'The guests': 'As pessoas sem conta',
  'The result {name} is saved too.': 'O resultado {name} também é guardado.',
  'The others': 'Os outros',
  'Who is {name}?': 'Quem é {name}?',
  'A new guest': 'Uma pessoa nova sem conta',
  'Your guests': 'As tuas pessoas sem conta',
  'Your last wager with them: {text}': 'A tua última aposta com esta pessoa: {text}',
  'Name of the new guest': 'Nome da pessoa nova sem conta',
  'You have a guest called {name} already. Choose them in the list, or type another name.':
    'Já tens alguém sem conta chamado {name}. Escolhe essa pessoa na lista, ou escreve outro nome.',
  'Known since {day}, entered {day2}': 'Conhecido desde {day}, registado a {day2}',
  Rounding: 'Arredondamento',
  'Your account keeps two decimals. This is rounded for {names}, as you see above.':
    'A tua conta guarda duas casas decimais. Isto é arredondado para {names}, como vês acima.',
  'It changes no payout.': 'Não muda nenhum pagamento.',
  'It changes payouts by up to {value}.': 'Muda os pagamentos até {value}.',
  'The result {name} is saved too. It counts for the wager, but not for your own score, as it was known before your numbers.':
    'O resultado {name} também é guardado. Conta para a aposta, mas não para a tua pontuação, pois já se sabia antes dos teus números.',
  'The result {name} is saved too. It counts for the wager and for your own score.':
    'O resultado {name} também é guardado. Conta para a aposta e para a tua pontuação.',
  'Choose which one you are.': 'Escolhe qual destas pessoas és.',
  'Back to the calculator': 'Voltar à calculadora',
  '{inWords} · up to {amount}': '{inWords} · até {amount}',
  '{children} {link}, or save again to have both.':
    '{children} {link}, ou guarda outra vez para ficares com ambos.',

  // What is not saved or sent yet, in words
  'Not saved yet': 'Ainda não guardado',
  'Discard “{titleOf}”': 'Descartar «{titleOf}»',
  '5 less': 'Menos 5',
  '1 less': 'Menos 1',
  '1 more': 'Mais 1',
  '5 more': 'Mais 5',
  'Clear form': 'Limpar formulário',
  'Clear the form?': 'Limpar o formulário?',
  'Everything that you have entered here goes. You cannot undo this.':
    'Tudo o que escreveste aqui desaparece. Não podes desfazer isto.',
  'Discard this prediction?': 'Descartar esta previsão?',
  '“{titleOf}” was never saved. You cannot undo this.':
    '«{titleOf}» nunca foi guardado. Não podes desfazer isto.',
  'A prediction without a text': 'Uma previsão sem texto',
  Why: 'Porquê',
  'New numbers': 'Números novos',
  'What has changed': 'O que mudou',
  Numbers: 'Números',
  'Nothing is different': 'Nada é diferente',
  '{bet}; invited: {invited}': '{bet}; com convite: {invited}',
  'Groups that see it': 'Grupos que a veem',
  'Numbers for the wager': 'Números para a aposta',
  '{label}, known since {day}': '{label}, conhecido desde {day}',
  'The server cannot be reached. Check your connection.':
    'Não é possível chegar ao servidor. Verifica a tua ligação.',
  'The wager has started or ended in the meantime.': 'A aposta começou ou terminou entretanto.',
  'The wager has not started: you are not in one of its groups any more, or the prediction is gone.':
    'A aposta não começou: já não estás num dos seus grupos, ou a previsão desapareceu.',
  '{message} This is not on this device yet: without a connection you can read what is open, and what you have opened before.':
    '{message} Isto ainda não está neste dispositivo: sem ligação podes ler o que está em aberto e o que já abriste antes.',
  None: 'Nenhum',
  'Does not count: the result was known already.': 'Não conta: o resultado já se sabia.',
  'Counts for the wager, but not for your own score: the result was known already.':
    'Conta para a aposta, mas não para a tua pontuação: o resultado já se sabia.',

  // What is wrong in a form
  '{what} has {length} characters. At most {most} are possible.':
    '{what} tem {length} caracteres. No máximo são possíveis {most}.',
  'The claim is empty.': 'A afirmação está vazia.',
  'The claim': 'A afirmação',
  'The text in “Details”': 'O texto em «Detalhes»',
  'Choose the stakes: the present ones are not known.':
    'Escolhe o que está em jogo: o atual não é conhecido.',
  'A wager needs 2 to 8 participants.': 'Uma aposta precisa de 2 a 8 participantes.',
  '{name} needs a max bet of at least 0.01.':
    '{name} precisa de uma aposta máxima de pelo menos 0,01.',
  'The max bet of {name} is more than 99,999,999.99.':
    'A aposta máxima de {name} é superior a 99 999 999,99.',
  'The predictions of {name} must be between 0% and 100%.':
    'As previsões de {name} têm de estar entre 0% e 100%.',
  'The predictions of {name} add up to {value}%, not to 100%.':
    'As previsões de {name} somam {value}%, e não 100%.',
  'A wager needs 2 to 8 outcomes.': 'Uma aposta precisa de 2 a 8 respostas.',
  'Outcome {value} has no name.': 'A resposta {value} não tem nome.',
  'The name of outcome {value}': 'O nome da resposta {value}',
  'Two outcomes are called “{twin}”.': 'Há duas respostas chamadas «{twin}».',
  '{name} would be a guest, but that is what you are called.':
    '{name} ficaria sem conta, mas esse é o teu nome.',
  '{nameOf} has no name.': '{nameOf} não tem nome.',
  'The name {name} has {length} characters. At most 50 are possible.':
    'O nome {name} tem {length} caracteres. No máximo são possíveis 50.',
  'Two guests are called {value}. Nobody could tell who has to pay.':
    'Há duas pessoas sem conta chamadas {value}. Ninguém saberia quem tem de pagar.',
  'Say whom you want to invite.': 'Diz quem queres convidar.',
  'You cannot invite yourself.': 'Não te podes convidar.',
  '{typed} is not a username. If you do not know it, use the email address, or add them as a guest.':
    '{typed} não é um nome de utilizador. Se não o souberes, usa o endereço de email, ou junta a pessoa sem conta.',
  '{typed} is not an email address.': '{typed} não é um endereço de email.',
  'A name is longer than 50 characters.': 'Um nome tem mais de 50 caracteres.',
  'The amount must be between 0.01 and 99,999,999.99.':
    'A quantia tem de estar entre 0,01 e 99 999 999,99.',
  'The other person needs a name.': 'A outra pessoa precisa de um nome.',
  'Each of the others needs a name.': 'Cada uma das outras pessoas precisa de um nome.',
  'Two people have the same name. Nobody could tell who has to pay.':
    'Duas pessoas têm o mesmo nome. Ninguém saberia quem tem de pagar.',
  'Another person cannot have your name.': 'Outra pessoa não pode ter o teu nome.',
  'You have the same person twice.': 'Tens a mesma pessoa duas vezes.',
  'The claim is longer than 500 characters.': 'A afirmação tem mais de 500 caracteres.',
  'The details are longer than 5000 characters.': 'Os detalhes têm mais de 5000 caracteres.',
  'An outcome has no name.': 'Uma resposta não tem nome.',
  'The name of an outcome is longer than 100 characters.':
    'O nome de uma resposta tem mais de 100 caracteres.',
  'Two outcomes have the same name.': 'Duas respostas têm o mesmo nome.',
  'The numbers must add up to 100%.': 'Os números têm de somar 100%.',
  'The note is longer than 2000 characters.': 'A nota tem mais de 2000 caracteres.',
  '{title} – HowSure Tools': '{title} – HowSure Tools',
  'HowSure Tools': 'HowSure Tools',
  // Notifications
  Notifications: 'Notificações',
  'new notifications': 'notificações novas',
  'Reminder: your answer is missing': 'Lembrete: falta a tua resposta',
  '{name} proposes to change who sees the wager': '{name} propõe mudar quem vê a aposta',
  'This device gets no notifications any more.': 'Este dispositivo já não recebe notificações.',
  'This device gets notifications now.': 'Este dispositivo recebe agora notificações.',
  'Notifications on this device, also while the site is closed':
    'Notificações neste dispositivo, mesmo com o site fechado',
  'They say who it is from and what waits for you, not the claim. Logging out ends them on this device.':
    'Dizem de quem vem e o que te espera, não a afirmação. Ao terminares sessão, acabam neste dispositivo.',
  'Your browser blocks notifications from this site. You can change that in its settings.':
    'O teu navegador bloqueia as notificações deste site. Podes mudar isso nas definições dele.',
  'This browser cannot get notifications from here. On an iPhone or iPad, first add the site to the home screen.':
    'Este navegador não pode receber notificações daqui. Num iPhone ou iPad, adiciona primeiro o site ao ecrã principal.',
} as const

export default account
