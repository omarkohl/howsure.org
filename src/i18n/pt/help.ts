/** How to use the app */
const help = {
  Help: 'Ajuda',
  'Help: {title}': 'Ajuda: {title}',
  'All help': 'Toda a ajuda',
  'How it works': 'Como funciona',
  'Choose who takes part, and write down what you do not agree on.':
    'Escolhe quem participa e escreve aquilo em que não concordam.',
  'Everybody says how likely it is, without seeing the numbers of the others.':
    'Cada pessoa diz quão provável é, sem ver os números das outras.',
  'When you know what happened, resolve it. The app says who pays whom.':
    'Quando souberes o que aconteceu, dá o resultado. A aplicação diz quem paga a quem.',
  'How do I start a wager?': 'Como começo uma aposta?',
  'Tap the people who take part. A tick shows who is in.':
    'Toca nas pessoas que participam. Uma marca mostra quem está dentro.',
  'You and others: a wager.': 'Tu e outras pessoas: uma aposta.',
  'Only you: a prediction for yourself.': 'Só tu: uma previsão para ti.',
  'Only others: a wager between them, which you write down.':
    'Só outras pessoas: uma aposta entre elas, que tu anotas.',
  'Somebody is missing? The seat with the plus finds or adds them.':
    'Falta alguém? O lugar com o sinal de mais encontra ou junta essa pessoa.',
  'Who pays how much?': 'Quem paga quanto?',
  'Everybody says how likely it is, and how much they bet at most. The lowest amount counts for all, so nobody can lose more than they want.':
    'Cada pessoa diz quão provável é, e quanto aposta no máximo. A quantia mais baixa conta para todos, por isso ninguém pode perder mais do que quer.',
  'The closer your number is to what happens, the better. The further apart the numbers are, the more is paid.':
    'Quanto mais perto o teu número estiver do que acontece, melhor. Quanto mais afastados os números, mais se paga.',
  'For example: you say {you}%, Ben says {ben}%, and {amount} € are at stake. If it happens, Ben pays you {ifYes} €. If not, you pay Ben {ifNo} €.':
    'Por exemplo: tu dizes {you}%, o Ben diz {ben}%, e estão {amount} € em jogo. Se acontecer, o Ben paga-te {ifYes} €. Se não, pagas ao Ben {ifNo} €.',
  'When do the others see my number?': 'Quando é que os outros veem o meu número?',
  'Only when all have answered. Then the wager starts, and everybody in it sees all numbers and amounts at the same time. So nobody can adapt their number to yours.':
    'Só quando todos tiverem respondido. Então a aposta começa, e todas as pessoas nela veem todos os números e quantias ao mesmo tempo. Assim ninguém pode ajustar o seu número ao teu.',
  'Until then you can change your answer. After the start it is fixed.':
    'Até lá podes mudar a tua resposta. Depois do início fica fixa.',
  'What is a guest?': 'O que é alguém sem conta?',
  'Somebody without an account. You type in their name and what they say, or hand them your device. Faces of guests have a dashed edge.':
    'Alguém que participa sem ter conta. Escreves o seu nome e o que diz, ou passas-lhe o teu dispositivo. A cara de quem não tem conta tem um contorno tracejado.',
  'Does a guest want to join later? Send them the link from the wager. When they log in with it, their earlier wagers with you come along.':
    'Essa pessoa quer juntar-se mais tarde? Envia-lhe a ligação da aposta. Quando iniciar sessão com ela, as apostas anteriores contigo passam para a sua conta.',
  'How does a wager end?': 'Como termina uma aposta?',
  'One of you chooses “Resolve” and says what happened. You do not have to meet for that. With guests only, it counts at once.':
    'Um de vocês escolhe «Resolver» e diz o que aconteceu. Não precisam de se encontrar. Só com pessoas sem conta, conta logo.',
  'Others with an account are asked whether they agree. Whoever does not answer for 7 days agrees. If somebody does not agree, talk about it and propose something else.':
    'Pergunta-se às outras pessoas com conta se concordam. Quem não responder durante 7 dias concorda. Se alguém não concordar, falem sobre isso e proponham outra coisa.',
  'Nobody can tell what happened? “No valid result” ends it, and nobody pays.':
    'Ninguém consegue dizer o que aconteceu? «Sem resultado válido» termina a aposta, e ninguém paga.',
  'When does the reminder come?': 'Quando chega o lembrete?',
  'On the day itself, not after it: you get a mail within about an hour after {time} (12:00 UTC), when the day has begun everywhere on earth. If the result is not known yet, choose a later day, and you are reminded again.':
    'No próprio dia, não depois: recebes um email cerca de uma hora depois das {time} (12:00 UTC), quando o dia já começou em todo o mundo. Se o resultado ainda não se sabe, escolhe um dia mais tarde, e recebes outro lembrete.',
  'In a wager, everybody with an account gets one. No mail comes if the result is already there or proposed, if numbers are still missing, or if you choose a day for which that time is over.':
    'Numa aposta, todas as pessoas com conta recebem um. Não há email se o resultado já está dado ou proposto, se ainda faltam números, ou se escolheres um dia para o qual essa hora já passou.',
  'You can turn these mails off in your {page}. The start page shows in any case what waits for a result, from the beginning of the day.':
    'Podes desligar estes emails na tua {page}. A página inicial mostra de qualquer forma o que espera um resultado, desde o começo do dia.',
  'How do we pay each other?': 'Como pagamos uns aos outros?',
  'Outside of this app, as you like. {page} shows who owes whom. Whoever gets something marks it as received, then it is done.':
    'Fora desta aplicação, como quiserem. {page} mostra quem deve a quem. Quem recebe algo marca como recebido, e está feito.',
  'Can I use it alone?': 'Posso usar sozinho?',
  'Yes. A prediction is a wager without others and without a stake. Update your number whenever you learn something new, and see later how good you were. You can also turn it into a wager.':
    'Sim. Uma previsão é uma aposta sem outras pessoas e sem nada em jogo. Atualiza o teu número quando souberes algo novo, e vê mais tarde quão certeiro foste. Também a podes transformar numa aposta.',
  'Who can see a wager?': 'Quem pode ver uma aposta?',
  'The people in it, and the groups that you choose. A group sees the numbers only after the start.':
    'As pessoas que estão nela e os grupos que escolheres. Um grupo só vê os números depois do início.',
  'You can choose a group only if everybody in the wager belongs to it. A wager never adds anybody to a group.':
    'Só podes escolher um grupo se todas as pessoas da aposta pertencerem a ele. Uma aposta nunca junta ninguém a um grupo.',
  'In {page} you make a group, and invite friends in the app or with a link.':
    'Em {page} crias um grupo e convidas amigos na aplicação ou com uma ligação.',
  'What does the score say?': 'O que diz a pontuação?',
  'How far your numbers were from what happened: 0 is perfect, 2 is the worst. Always saying 50% gives 0.5 for a question with two answers. So less than that means that you know something.':
    'A que distância os teus números estiveram do que aconteceu: 0 é perfeito, 2 é o pior. Dizer sempre 50% dá 0,5 numa pergunta com duas respostas. Por isso, menos do que isso significa que sabes alguma coisa.',
  'One result is mostly luck. After about twenty, the average begins to mean something.':
    'Um só resultado é sobretudo sorte. Depois de uns vinte, a média começa a querer dizer algo.',
  'How do I find an old wager?': 'Como encontro uma aposta antiga?',
  'With a friend: tap them at the table, and you see what is open and what is over.':
    'Com um amigo: toca nele na mesa e vês o que está em aberto e o que já terminou.',
  'Everything else: {page} has it all in one table, with search, filters and statistics. The icon at the top right opens it.':
    'Tudo o resto: {page} tem tudo numa tabela, com pesquisa, filtros e estatísticas. O ícone no canto superior direito abre-a.',
  'Does it work on all my devices?': 'Funciona em todos os meus dispositivos?',
  'Yes, log in with the same email address. Without a connection you can still read, and write down something new. It is sent later.':
    'Sim, inicia sessão com o mesmo endereço de email. Sem ligação continuas a poder ler e a anotar algo novo. É enviado mais tarde.',
  'In your {page} you choose keyboard shortcuts, your picture, how days are written, and whether the app starts with the table.':
    'Na tua {page} escolhes os atalhos de teclado, a tua imagem, como se escrevem os dias e se a aplicação começa pela tabela.',
}
export default help
