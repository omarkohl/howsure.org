/** What the server stores, and who can read it */
const privacy = {
  'Do I need an account?': 'Preciso de uma conta?',
  'No. The wager calculator and “How sure are you?” work without one. What you enter there stays in your browser, and a link that you share holds everything itself.':
    'Não. A calculadora de apostas e «Quão certo estás?» funcionam sem ela. O que lá escreves fica no teu navegador, e uma ligação que partilhes contém tudo.',
  'What is an account for?': 'Para que serve uma conta?',
  'It keeps your predictions and wagers, for all your devices. You can change your mind as often as you like, and see later how good your predictions were. You can also bet with others who have an account: everybody enters their own numbers.':
    'Guarda as tuas previsões e apostas, para todos os teus dispositivos. Podes mudar de opinião quantas vezes quiseres, e ver mais tarde quão boas foram as tuas previsões. Também podes apostar com outras pessoas que têm conta: cada uma escreve os seus números.',
  'What does it cost?': 'Quanto custa?',
  'Nothing. There are no ads either.': 'Nada. Também não há publicidade.',
  'Who can read what I save?': 'Quem pode ler o que guardo?',
  'Predictions: only you. Wagers with people who have an account: they too, as the next answer says. Being in a group with somebody shows them none of it, unless it is shared with the group. And whoever runs this site can read all of it, as the next answer says.':
    'Previsões: só tu. Apostas com pessoas que têm conta: elas também, como diz a resposta seguinte. Estar num grupo com alguém não lhe mostra nada disto, a menos que seja partilhado com o grupo. E quem gere este site pode ler tudo, como diz a resposta seguinte.',
  'What can whoever runs this site do?': 'O que pode fazer quem gere este site?',
  'They can read everything that the server stores, with the tools of the server, or by changing the program. That includes private predictions and email addresses. So do not write down what they must not know.':
    'Pode ler tudo o que o servidor armazena, com as ferramentas do servidor ou alterando o programa. Isso inclui previsões privadas e endereços de email. Por isso, não escrevas o que essa pessoa não deve saber.',
  'They can see the mails that the site sends, also the codes to log in, and so log in as you.':
    'Pode ver os emails que o site envia, também os códigos para iniciar sessão, e assim entrar como tu.',
  'They can choose admins of the site. The app shows these only totals, such as how many accounts, wagers and predictions there are, not what is in them or whose they are.':
    'Pode escolher admins do site. A aplicação mostra-lhes apenas totais, por exemplo quantas contas, apostas e previsões há, não o que está nelas nem de quem são.',
  'An admin can give your account another email address, for example if you have lost your mailbox. Whoever has that address can log in as you and read everything. You are logged out on all devices, and your old address gets a notice. But a mail can get lost. If you are suddenly logged out and cannot log in any more, ask what has happened.':
    'Um admin pode dar à tua conta outro endereço de email, por exemplo se perdeste a tua caixa de correio. Quem tiver esse endereço pode entrar como tu e ler tudo. A tua sessão termina em todos os dispositivos, e o teu endereço antigo recebe um aviso. Mas um email pode perder-se. Se de repente ficares sem sessão e já não conseguires entrar, pergunta o que aconteceu.',
  'An admin can make a member of a group its admin. That does not show the group to them.':
    'Um admin pode tornar um membro de um grupo admin dele. Isso não lhe mostra o grupo.',
  'What do the others in a wager see?': 'O que veem os outros numa aposta?',
  'Somebody whose name you only type gets no mail and sees nothing.':
    'Alguém de quem só escreves o nome não recebe email nem vê nada.',
  'Whoever opens the link of an invitation sees your username. After a login they see what the wager is about, who takes part and who else is invited, but no numbers and amounts.':
    'Quem abre a ligação de um convite vê o teu nome de utilizador. Depois de iniciar sessão, vê do que trata a aposta, quem participa e quem mais tem convite, mas nenhum número nem quantia.',
  'Whoever opens the link of a guest and logs in sees all wagers of yours with that guest: what they are about, when they were made, who takes part, and the numbers and amounts that you have typed for the guest. The link of an invitation shows them too, if you have invited the person under the same name.':
    'Quem abre a ligação de uma pessoa sem conta e inicia sessão vê todas as tuas apostas com essa pessoa: do que tratam, quando foram criadas, quem participa, e os números e quantias que escreveste por ela. A ligação de um convite também as mostra, se convidaste a pessoa com o mesmo nome.',
  'All who take part see whom you have invited, by the username or name that you have typed, and who does not want to take part.':
    'Todos os que participam veem quem convidaste, pelo nome de utilizador ou nome que escreveste, e quem não quer participar.',
  'Until a wager starts, the others see only whether you have answered. After that, all who take part see the numbers, the amount and the note of your answer, and that stays so.':
    'Até uma aposta começar, os outros veem apenas se respondeste. Depois, todos os que participam veem os números, a quantia e a nota da tua resposta, e assim fica.',
  'If somebody proposes a result, to cancel the wager, to change the text of a wager, or who sees it, all who take part see who does it, what they propose, and who agrees, does not agree or has not answered. Whoever does not answer for 7 days agrees, except to cancel the wager or to a public link.':
    'Se alguém propõe um resultado, cancelar a aposta, mudar o texto de uma aposta ou quem a vê, todos os que participam veem quem o faz, o que propõe, e quem concorda, não concorda ou ainda não respondeu. Quem não responder durante 7 dias concorda, exceto para cancelar a aposta ou para uma ligação pública.',
  'When all have agreed to another text, everybody in the wager goes on seeing the earlier ones, also those who join later. What you changed before somebody else had joined, nobody sees.':
    'Quando todos concordaram com outro texto, todas as pessoas da aposta continuam a ver os anteriores, também quem se junta mais tarde. O que mudaste antes de outra pessoa se juntar, ninguém vê.',
  'Nobody sees the numbers and notes that you saved for yourself, before or after it, unless you share them with a group. If you make your own copy of a wager, the others in it do not see that, or what is in it. Only the groups with which you share your numbers do, also what you add there. If you leave a wager, the others in it see that you have left.':
    'Ninguém vê os números e notas que guardaste para ti, antes ou depois dela, a menos que os partilhes com um grupo. Se fizeres a tua própria cópia de uma aposta, os outros nela não a veem, nem o que contém. Só os grupos com que partilhas os teus números a veem, também o que lá juntares. Se deixares uma aposta, os outros nela veem que a deixaste.',
  'Whoever has the public link of a prediction or wager can read it without an account: the text, the numbers with their times, the amounts, the result and who has paid, with your display name, but never your username or picture. In a wager, all with an account have to agree before there is one, and each of them can end it at any time.':
    'Quem tiver a ligação pública de uma previsão ou aposta pode lê-la sem conta: o texto, os números com as suas datas e horas, as quantias, o resultado e quem pagou, com o teu nome visível, mas nunca o teu nome de utilizador nem a tua imagem. Numa aposta, todos os que têm conta têm de concordar antes de haver uma, e cada um pode terminá-la quando quiser.',
  'Nobody sees your email address.': 'Ninguém vê o teu endereço de email.',
  'Your name and your picture are only for people who are in a group with you, or were in a wager with you that has started. Everybody else sees your username, for example in an invitation.':
    'O teu nome e a tua imagem são só para pessoas que estão num grupo contigo, ou que estiveram numa aposta contigo que começou. Todas as outras veem o teu nome de utilizador, por exemplo num convite.',
  'Whoever has an account can find out whether somebody has a username. If you invite somebody by email address, the site does not tell you whether they have an account. Nor does it tell people that you have blocked them.':
    'Quem tem uma conta pode descobrir se alguém tem um nome de utilizador. Se convidares alguém por endereço de email, o site não te diz se essa pessoa tem conta. Nem diz às pessoas que as bloqueaste.',
  'What do the others in a group see?': 'O que veem os outros num grupo?',
  'Your name and username, whether you are an admin, and the order in which people have joined. Whoever has the link of the group, or is invited by an admin, sees its name and who is in it after a login. The admins see who is invited and has not joined. Nothing of your predictions and wagers, unless it is shared with the group. All who are in the group, now or later, see what is shared:':
    'O teu nome e nome de utilizador, se és admin, e a ordem pela qual as pessoas entraram. Quem tem a ligação do grupo, ou um convite de um admin, vê o nome do grupo e quem lá está depois de iniciar sessão. Os admins veem quem foi convidado e não entrou. Nada das tuas previsões e apostas, a menos que seja partilhado com o grupo. Todos os que estão no grupo, agora ou mais tarde, veem o que é partilhado:',
  'A prediction, if you share it: the question, all your numbers with their notes and times, also those that you add later, those of a wager, and those of a wager that never started, and the result. If it is part of a wager, they see nothing of the wager and of the others in it.':
    'Uma previsão, se a partilhares: a pergunta, todos os teus números com as suas notas e datas, também os que juntares mais tarde, os de uma aposta e os de uma aposta que nunca começou, e o resultado. Se faz parte de uma aposta, não veem nada da aposta nem das outras pessoas nela.',
  'If you delete one of these numbers, they see that there was one and from when, but not what it was. If you take the prediction back or delete it, they see that you have withdrawn one and when, but not which one.':
    'Se eliminares um destes números, veem que houve um e de quando, mas não qual era. Se retirares ou eliminares a previsão, veem que retiraste uma e quando, mas não qual.',
  'The device of somebody who has opened it before keeps a copy, until they use this app there again with a connection. The same is true after you leave the group.':
    'O dispositivo de alguém que já a abriu guarda uma cópia, até voltar a usar lá esta aplicação com ligação. O mesmo acontece depois de saíres do grupo.',
  'A wager, if everybody in it agrees: all who take part and guests with their numbers, amounts and notes, the result, who does not agree to it, and who has paid. If its text changes after that, they go on seeing the earlier one. You see its groups, their names and how many people are in them, before you join. Before the start, they see what it is about and who has made it, but no numbers. The groups of a wager change only if everybody in it agrees.':
    'Uma aposta, se todos nela concordarem: todos os que participam e as pessoas sem conta, com os seus números, quantias e notas, o resultado, quem não concorda com ele e quem pagou. Se o texto mudar depois, continuam a ver o anterior. Vês os grupos dela, os seus nomes e quantas pessoas têm, antes de participares. Antes do início, os grupos veem do que trata e quem a criou, mas nenhum número. Os grupos de uma aposta só mudam se todos nela concordarem.',
  'Your average scores in the rankings, and how many results they are made of. They use only what is shared with the group, so you are in them without a score if you share nothing.':
    'As tuas pontuações médias nas classificações, e de quantos resultados são feitas. Usam só o que é partilhado com o grupo, por isso apareces sem pontuação se não partilhares nada.',
  'If you leave the group, your predictions are gone from it. A wager stays there if somebody else in it is in the group.':
    'Se saíres do grupo, as tuas previsões desaparecem dele. Uma aposta fica lá se outra pessoa nela estiver no grupo.',
  'Somebody whom you have blocked can be in the same group. You see each other there.':
    'Alguém que bloqueaste pode estar no mesmo grupo. Aí veem-se um ao outro.',
  'What does the server store?': 'O que armazena o servidor?',
  'Your email address, your username, your name and your picture if you give them, your language, your last stakes and how you like to use the app, and what you save: predictions with all their numbers and notes, wagers with names and stakes, and the results, with the time of each. If it had to wait for a connection, that is also when you made it, as your device says. That time counts, and both are shown. It stays until you delete it. A wager that others with an account have joined can only go with all of the accounts.':
    'O teu endereço de email, o teu nome de utilizador, o teu nome e a tua imagem se os deres, o teu idioma, as últimas quantias apostadas e como gostas de usar a aplicação, e o que guardas: previsões com todos os seus números e notas, apostas com nomes e quantias, e os resultados, com a data e hora de cada um. Se teve de esperar por ligação, também quando o criaste, segundo o teu dispositivo. Essa hora conta, e ambas são mostradas. Fica até o eliminares. Uma aposta em que entraram outras pessoas com conta só pode desaparecer com todas as contas.',
  'If you change your username, a code that is made from the old one, so that nobody can take it. It does not say whose it was, and stays for good.':
    'Se mudares o teu nome de utilizador, um código feito a partir do antigo, para que ninguém o possa usar. Não diz de quem era, e fica para sempre.',
  'Whom you invite: the username or the name that you type, with the link, and which account it was if there is one. Of an email address that you type there, only a code that is made from it is kept once the mail is sent, for 90 days, as there are limits for such mails. This goes with the wager. If somebody does not take part, or has not answered in time, that name stays with the claim until you close the message about it.':
    'Quem convidas: o nome de utilizador ou o nome que escreves, com a ligação, e que conta era, se houver. De um endereço de email que escrevas aí, depois de enviado o email fica só um código feito a partir dele, durante 90 dias, pois há limites para esses emails. Isto desaparece com a aposta. Se alguém não participar, ou não responder a tempo, o nome fica com a afirmação até fechares a mensagem sobre isso.',
  'Whether you agree to a proposed result, to cancel the wager, to another text or to a group that sees the wager, until that is decided or withdrawn. After that, only the result stays, when the wager was cancelled, the earlier texts, the groups that see the wager, and that you once did not agree to a result.':
    'Se concordas com um resultado proposto, com cancelar a aposta, com outro texto ou com um grupo que vê a aposta, até isso ser decidido ou retirado. Depois disso, ficam só o resultado, quando a aposta foi cancelada, os textos anteriores, os grupos que veem a aposta, e que uma vez não concordaste com um resultado.',
  'Who has to pay whom after a wager, and when somebody has marked it as received. The others in the wager see that. The site moves no money, and knows nothing about how you pay.':
    'Quem tem de pagar a quem depois de uma aposta, e quando alguém marcou como recebido. Os outros na aposta veem isso. O site não movimenta dinheiro e não sabe nada sobre como pagas.',
  'Whom you have blocked, until you undo it or one of the two accounts is deleted.':
    'Quem bloqueaste, até o desfazeres ou uma das duas contas ser eliminada.',
  'Your groups: their names, who is in them and since when, who is an admin, the link to join, who is invited, by the username or the name that an admin has typed, what is shared with them since when, and when you have deleted or taken back something that was shared. When you leave, or an admin removes you, only wagers stay in which others of the group take part. With the last person the group is deleted.':
    'Os teus grupos: os nomes, quem lá está e desde quando, quem é admin, a ligação para entrar, quem tem convite, pelo nome de utilizador ou o nome que um admin escreveu, o que é partilhado com eles e desde quando, e quando eliminaste ou retiraste algo partilhado. Quando sais, ou um admin te remove, ficam só as apostas em que participam outras pessoas do grupo. Com a última pessoa, o grupo é eliminado.',
  'When each device that is logged in was last here. After 90 days without a visit it is logged out, and this is deleted.':
    'Quando cada dispositivo com sessão iniciada esteve aqui pela última vez. Após 90 dias sem visita, a sessão termina e isto é apagado.',
  'That it sent you a mail, and when: for a day if the mail had a code, for 90 days if it was a reminder, about an invitation, a proposed result or another question. If that is not decided by then, until it is. Whose invitation or proposal it was, and how many people you have invited, for a day.':
    'Que te enviou um email, e quando: durante um dia se o email tinha um código, durante 90 dias se era um lembrete, sobre um convite, um resultado proposto ou outra pergunta. Se isso ainda não estiver decidido, até estar. De quem era o convite ou a proposta, e quantas pessoas convidaste, durante um dia.',
  'If you ask for a mail but never log in, your address is deleted after a day.':
    'Se pedires um email mas nunca iniciares sessão, o teu endereço é apagado ao fim de um dia.',
  'To limit the number of mails, the server also counts by IP address, but never stores that. What else is logged about visits is up to whoever runs this site.':
    'Para limitar o número de emails, o servidor também conta por endereço IP, mas nunca o armazena. O que mais se regista sobre as visitas depende de quem gere este site.',
  'Which mails do I get?': 'Que emails recebo?',
  'A code when you log in, change your address or delete your account, and a notice to the old address after a change, also if an admin has made it.':
    'Um código quando inicias sessão, mudas o teu endereço ou eliminas a conta, e um aviso para o endereço antigo depois de uma mudança, também se foi um admin a fazê-la.',
  'A reminder on the day on which you expect a result. It says the day, but not what you predicted.':
    'Um lembrete no dia em que esperas um resultado. Diz o dia, mas não o que previste.',
  'When somebody invites you to a wager or a group. It has their username, but not what it is about.':
    'Quando alguém te convida para uma aposta ou um grupo. Tem o seu nome de utilizador, mas não do que trata.',
  'When somebody proposes the result of a wager in which you take part, another text for it or who sees it, and a reminder after 5 days if you have not answered. They say who it was and whether 7 days without an answer count as a yes, but not what the wager is about.':
    'Quando alguém propõe o resultado de uma aposta em que participas, outro texto para ela ou quem a vê, e um lembrete ao fim de 5 dias se não tiveres respondido. Dizem quem foi e se 7 dias sem resposta contam como um sim, mas não do que trata a aposta.',
  'If somebody else types your address, perhaps by mistake: their code, or a notice that your address has an account already. Nothing happens without the code from your mailbox.':
    'Se outra pessoa escrever o teu endereço, talvez por engano: o código dela, ou um aviso de que o teu endereço já tem uma conta. Nada acontece sem o código da tua caixa de correio.',
  'Nothing else. You can turn reminders, mails about invitations, and mails about results and other questions off, each on their own, under “Account” or with the link in each of them, which works for 90 days. Mail providers can read these mails.':
    'Mais nada. Podes desligar os lembretes, os emails sobre convites e os emails sobre resultados e outras perguntas, cada um por si, em «Conta» ou com a ligação em cada um deles, que funciona durante 90 dias. Os fornecedores de email podem ler estes emails.',
  'What stays on my device?': 'O que fica no meu dispositivo?',
  'While you are logged in, the browser keeps your names, a copy of what is open and of everything that you have opened, to use it without a connection, and what you have typed but not saved, or saved without a connection. That includes what others share with your groups, until your browser hears that they do not any more. Whoever can use this browser can read it, also long after your last visit.':
    'Enquanto tens a sessão iniciada, o navegador guarda os teus nomes, uma cópia do que está em aberto e de tudo o que abriste, para usar sem ligação, e o que escreveste mas não guardaste, ou guardaste sem ligação. Isso inclui o que os outros partilham com os teus grupos, até o teu navegador saber que deixaram de o fazer. Quem puder usar este navegador pode lê-lo, mesmo muito depois da tua última visita.',
  '{logOut} deletes all of that. Only settings stay, such as the language and the last stakes.':
    '{logOut} apaga tudo isso. Só ficam definições, como o idioma e as últimas quantias.',
  '{logOut} does the same here. The other devices delete their copies as soon as somebody opens the site there with a connection. Your names and what was typed there but has not reached the server stay, the text hidden, until you log out there.':
    '{logOut} faz o mesmo aqui. Os outros dispositivos apagam as suas cópias assim que alguém lá abrir o site com ligação. Os teus nomes e o que lá foi escrito mas não chegou ao servidor ficam, com o texto escondido, até terminares a sessão lá.',
  'The only cookie keeps you logged in.': 'O único cookie mantém a tua sessão iniciada.',
  'What if I lose my mailbox?': 'E se eu perder a minha caixa de correio?',
  'Change your address under “Account” before you lose it: that needs a code from the present mailbox and one from the new one, so that nobody can take over your account with a device of yours. Your other devices are logged out then. Without the mailbox, only an admin of this site can help.':
    'Muda o teu endereço em «Conta» antes de a perderes: é preciso um código da caixa atual e um da nova, para que ninguém possa ficar com a tua conta através de um dispositivo teu. Depois, a sessão termina nos teus outros dispositivos. Sem a caixa de correio, só um admin deste site pode ajudar.',
  'Can I take my data with me, or delete it?': 'Posso levar os meus dados, ou apagá-los?',
  'Both, under “Account”. You can download one file with everything. If you delete the account, the server deletes everything in it at once, and nobody can bring it back. Only this stays for longer:':
    'Ambos, em «Conta». Podes descarregar um ficheiro com tudo. Se eliminares a conta, o servidor apaga de imediato tudo o que ela tem, e ninguém o pode recuperar. Só isto fica mais tempo:',
  'A group goes on without you. If you were its only admin, whoever has been in it for the longest time becomes admin.':
    'Um grupo continua sem ti. Se eras o único admin, passa a ser admin quem está nele há mais tempo.',
  'A wager that others with an account take part in belongs to them too. They keep it with your numbers and amount, but without your name and notes. If it has not started, your numbers go.':
    'Uma aposta em que participam outras pessoas com conta também é delas. Mantêm-na com os teus números e quantia, mas sem o teu nome e notas. Se não tiver começado, os teus números desaparecem.',
  'If somebody has typed your username to invite you, and you have not joined, they see what they have typed until the wager starts or ends.':
    'Se alguém escreveu o teu nome de utilizador para te convidar, e não participaste, vê o que escreveu até a aposta começar ou terminar.',
  'Nobody can take your username again, nor an earlier one of yours, so that nobody is mistaken for you. For that, the server keeps a code that is made from each name, for good, but not whose it was. The name cannot be read from it. Somebody who has the data can only try out names, and see whether somebody has had one.':
    'Ninguém pode voltar a usar o teu nome de utilizador, nem um anterior teu, para que ninguém seja confundido contigo. Para isso, o servidor guarda um código feito a partir de cada nome, para sempre, mas não de quem era. O nome não se pode ler a partir dele. Quem tiver os dados só pode experimentar nomes e ver se alguém já teve um.',
  'For a day, a code that is made from your address. With it the server counts the mails that you have got or caused, and the people you have invited, as there are limits. Your address cannot be read from it. If you have refused invitations by mail for an address, such a code of it stays, or nobody would know. Whoever runs this site could find out with that code whether an address is one of these, but not read the address.':
    'Durante um dia, um código feito a partir do teu endereço. Com ele, o servidor conta os emails que recebeste ou causaste, e as pessoas que convidaste, pois há limites. O teu endereço não se pode ler a partir dele. Se recusaste convites por email para um endereço, fica um código desses, ou ninguém o saberia. Quem gere este site poderia descobrir com esse código se um endereço é um destes, mas não ler o endereço.',
  'The backups of this site, until whoever runs it deletes them.':
    'As cópias de segurança deste site, até quem o gere as apagar.',
  'The devices of others can hold copies with your name, numbers and notes. These are brought up to date, or deleted, when they use this app there again with a connection. A logout deletes all of them.':
    'Os dispositivos de outras pessoas podem ter cópias com o teu nome, números e notas. São atualizadas, ou apagadas, quando lá voltam a usar esta aplicação com ligação. Terminar a sessão apaga-as todas.',
  'What is on your other devices, as after “Log out on all devices”. To delete it there too, log out on each of them.':
    'O que está nos teus outros dispositivos, como depois de «Terminar sessão em todos os dispositivos». Para o apagar lá também, termina a sessão em cada um.',
  'Who else hears of my visit?': 'Quem mais sabe da minha visita?',
  'What the app has told you about, as long as what it is about is there. What you have marked as read, for 30 days.':
    'Do que a aplicação te avisou, enquanto existir aquilo de que se trata. O que marcaste como lido, durante 30 dias.',
  'If you turn on notifications on a device: the address and the keys with which the service of its browser takes messages for it, until you turn them off or are logged out there. That service, for example of Google, Mozilla or Apple, learns that the site sends you something and when, but cannot read it.':
    'Se ativares as notificações num dispositivo: o endereço e as chaves com que o serviço do navegador dele aceita mensagens para ele, até as desativares ou a sessão terminar lá. Esse serviço, por exemplo da Google, Mozilla ou Apple, fica a saber que o site te envia algo e quando, mas não o consegue ler.',
  'This site counts its visits with {counter}. It learns which kind of page you open, but never which prediction. It also learns which site you come from, how wide your screen is, your browser and your country.':
    'Este site conta as visitas com {counter}. Fica a saber que tipo de página abres, mas nunca que previsão. Também fica a saber de que site vens, a largura do teu ecrã, o teu navegador e o teu país.',
  'This site does not count its visits.': 'Este site não conta as visitas.',
  'A mail that has not gone out yet, with its address and its text, until it is sent: at most 15 minutes with a code, a day for an invitation to an email address, and three days for a notice.':
    'Um email que ainda não saiu, com o endereço e o texto, até ser enviado: no máximo 15 minutos se tiver um código, um dia se for um convite para um endereço de email e três dias se for um aviso.',
} as const

export default privacy
