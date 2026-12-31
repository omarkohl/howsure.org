/**
 * What the server says when it refuses something. It only speaks English, and `translated` looks here. A value that the
 * server has put into the text is `{_a}`, `{_b}` and so on.
 */
const server = {
  // Who, and from where
  'This is the address of this account already.': 'Este já é o endereço desta conta.',
  'This address has an account of its own. Use another one, or let its owner delete that account first.':
    'Este endereço já tem uma conta própria. Usa outro, ou deixa primeiro que o dono elimine essa conta.',
  'Only an admin of this site can do this.': 'Só um admin deste site pode fazer isto.',
  'There is no such group.': 'Não existe esse grupo.',
  'Choose a username first.': 'Escolhe primeiro um nome de utilizador.',
  'This is not an email address.': 'Isto não é um endereço de email.',
  'This is the address of your account already.': 'Este já é o endereço da tua conta.',
  'This address has got an account of its own in the meantime. Log in with it to delete that one, or use another address.':
    'Este endereço passou entretanto a ter uma conta própria. Inicia sessão com ele para a eliminar, ou usa outro endereço.',
  'There were 3 mails to this address within an hour. Use the last one, or try again later.':
    'Houve 3 emails para este endereço numa hora. Usa o último, ou tenta mais tarde.',
  'Too many mails were asked for from your connection. Try again in an hour.':
    'Foram pedidos demasiados emails a partir da tua ligação. Tenta daqui a uma hora.',
  'This site cannot send more mails today. Try again tomorrow.':
    'Este site não pode enviar mais emails hoje. Tenta amanhã.',
  'The mail could not be sent. Check the address, or try again later.':
    'Não foi possível enviar o email. Confirma o endereço, ou tenta mais tarde.',
  'This mail is too old, was used already, or the code was wrong too often. Ask for a new one.':
    'Este email é demasiado antigo, já foi usado, ou o código foi escrito mal demasiadas vezes. Pede um novo.',
  'The code is not right. That was the last try: ask for a new mail.':
    'O código não está certo. Era a última tentativa: pede um novo email.',
  'The code is not right. You have one more try.':
    'O código não está certo. Tens mais uma tentativa.',
  'The code is not right. You have {_a} more tries.':
    'O código não está certo. Tens mais {_a} tentativas.',
  'This link does not work any more.': 'Esta ligação já não funciona.',
  'This link does not work any more. Ask for a new one.':
    'Esta ligação já não funciona. Pede uma nova.',
  'This browser is logged in to another account now. Nothing was changed.':
    'Este navegador tem agora a sessão de outra conta. Nada foi mudado.',
  'This page is older than the server. Load it again: what you have typed stays.':
    'Esta página é mais antiga do que o servidor. Carrega-a outra vez: o que escreveste mantém-se.',
  'Use 3 to 20 characters: a-z, 0-9, - and _.': 'Usa 3 a 20 caracteres: a-z, 0-9, - e _.',
  'The name must have 1 to 50 visible characters.': 'O nome tem de ter 1 a 50 caracteres visíveis.',
  'This name is taken.': 'Este nome já está a ser usado.',
  'You have changed your username 3 times within a day. Try again tomorrow.':
    'Mudaste o teu nome de utilizador 3 vezes num dia. Tenta amanhã.',
  'There is no such language.': 'Não existe esse idioma.',
  'There is no such unit.': 'Não existe essa unidade.',
  'There is no such amount.': 'Não existe essa quantia.',
  'There is no such date format.': 'Não existe esse formato de data.',
  'This picture cannot be used. Choose another one.':
    'Não se pode usar esta imagem. Escolhe outra.',
  'You cannot block yourself.': 'Não te podes bloquear.',

  // Requests
  'The body must be application/json.': 'O corpo tem de ser application/json.',
  'This is too much text. Make it shorter.': 'Isto é texto a mais. Encurta.',
  'The app and the server do not have the same version. Load the page again.':
    'A aplicação e o servidor não têm a mesma versão. Carrega a página outra vez.',
  'This request comes from another site.': 'Este pedido vem de outro site.',
  'The database does not answer.': 'A base de dados não responde.',
  'Something went wrong on the server.': 'Algo correu mal no servidor.',
  'This does not exist, or it is not shared with you.':
    'Isto não existe, ou não está partilhado contigo.',
  'You are not allowed to do this.': 'Não tens permissão para fazer isto.',
  'This was changed in the meantime. Nothing was saved.':
    'Isto foi mudado entretanto. Nada foi guardado.',
  'This was made in the future.': 'Isto foi criado no futuro.',
  'This was made before 1970.': 'Isto foi criado antes de 1970.',
  'The kind of the list is not known.': 'O tipo da lista não é conhecido.',

  // Claims
  'The claim is longer than {_a} characters.': 'A afirmação tem mais de {_a} caracteres.',
  'The details are longer than {_a} characters.': 'Os detalhes têm mais de {_a} caracteres.',
  'The note is longer than {_a} characters.': 'A nota tem mais de {_a} caracteres.',
  'The expected date is not a date.': 'A data esperada não é uma data.',
  'A claim has {_a} to {_b} outcomes.': 'Uma afirmação tem {_a} a {_b} respostas.',
  'The name of an outcome is longer than {_a} characters.':
    'O nome de uma resposta tem mais de {_a} caracteres.',
  'Each outcome needs a number.': 'Cada resposta precisa de um número.',
  'Each number must be between 0% and 100%.': 'Cada número tem de estar entre 0% e 100%.',
  'This outcome does not belong to the claim.': 'Esta resposta não pertence à afirmação.',
  'New numbers belong into a new entry.': 'Números novos pertencem a uma entrada nova.',
  'Other outcomes need new numbers.': 'Outras respostas precisam de números novos.',
  'Outcomes that stay keep their order, new ones come after them.':
    'As respostas que ficam mantêm a ordem, as novas vêm a seguir.',
  'Outcomes can only be added or removed before there is a second entry or a wager.':
    'Só se podem juntar ou remover respostas antes de haver uma segunda entrada ou uma aposta.',
  'This is the only entry. Delete the whole prediction instead.':
    'Esta é a única entrada. Em vez disso, elimina a previsão toda.',
  'You have made a copy of this. Private numbers belong there now.':
    'Fizeste uma cópia disto. Os números privados pertencem agora a ela.',
  'The version of the claim is missing.': 'Falta a versão da afirmação.',

  // Wagers
  'The unit of the wager is not known.': 'A unidade da aposta não é conhecida.',
  'A wager needs {_a} to {_b} people.': 'Uma aposta precisa de {_a} a {_b} pessoas.',
  'A wager needs {_a} to {_b} people, open invitations included.':
    'Uma aposta precisa de {_a} a {_b} pessoas, incluindo os convites em aberto.',
  'Only one of the people is you.': 'Só uma das pessoas és tu.',
  'Each person needs a name.': 'Cada pessoa precisa de um nome.',
  'Each guest needs a name.': 'Cada pessoa sem conta precisa de um nome.',
  'The name of a person is longer than {_a} characters.':
    'O nome de uma pessoa tem mais de {_a} caracteres.',
  'The name of a guest is longer than {_a} characters.':
    'O nome de uma pessoa sem conta tem mais de {_a} caracteres.',
  'A guest cannot have the name {_a}, as that is you.':
    'Uma pessoa sem conta não pode ter o nome {_a}, pois és tu.',
  'Somebody else has the name {_a}. Nobody could tell who has to pay.':
    'Outra pessoa tem o nome {_a}. Ninguém saberia quem tem de pagar.',
  'You can only enter numbers for yourself and your guests.':
    'Só podes escrever números por ti e pelas tuas pessoas sem conta.',
  'You have no wager with a guest of this name.':
    'Não tens nenhuma aposta com alguém sem conta com este nome.',
  'This is a wager already.': 'Isto já é uma aposta.',
  'This is not a wager.': 'Isto não é uma aposta.',
  'This is part of the wager. It cannot be deleted.':
    'Isto faz parte da aposta. Não se pode eliminar.',
  'Others with an account take part, so you cannot decide this alone.':
    'Participam outras pessoas com conta, por isso não podes decidir sozinho.',
  'This waits for people. It has to start or end first.':
    'Isto está à espera de pessoas. Tem de começar ou terminar primeiro.',
  'This has started or ended in the meantime. Nothing was saved.':
    'Isto começou ou terminou entretanto. Nada foi guardado.',
  'At least two people have to be ready.': 'Têm de estar prontas pelo menos duas pessoas.',
  'This round cannot be cancelled.': 'Esta ronda não se pode cancelar.',
  'There is no such round.': 'Não existe essa ronda.',
  'The payments of this wager have changed in the meantime. This change was not saved.':
    'Os pagamentos desta aposta mudaram entretanto. Esta alteração não foi guardada.',

  // Invitations
  'This person answers for themselves.': 'Esta pessoa responde por si.',
  'It is not known how to invite this person.': 'Não se sabe como convidar esta pessoa.',
  'It is not known what you expect.': 'Não se sabe o que esperas.',
  'This invitation does not work any more.': 'Este convite já não funciona.',
  'You can give 20 invitations a day, renewed ones included. Try again tomorrow.':
    'Podes fazer 20 convites por dia, incluindo os renovados. Tenta amanhã.',
  'Nobody has this username.': 'Ninguém tem este nome de utilizador.',
  'Nobody has the username {_a}.': 'Ninguém tem o nome de utilizador {_a}.',
  'You have typed 20 usernames today that nobody has. Try again tomorrow, or invite with a link.':
    'Escreveste hoje 20 nomes de utilizador que ninguém tem. Tenta amanhã, ou convida com uma ligação.',
  'You take part already.': 'Já participas.',
  'This link is for your guest. Send it to them.':
    'Esta ligação é para a tua pessoa sem conta. Envia-lha.',

  // The result
  'There is a result already. Remove it first.': 'Já há um resultado. Remove-o primeiro.',
  'The day of the result is not a date.': 'O dia do resultado não é uma data.',
  'The day of the result is in the future.': 'O dia do resultado é no futuro.',
  'The day of the result is over, but its end is missing.':
    'O dia do resultado passou, mas falta o seu fim.',
  'The day of the result and its end do not fit together.':
    'O dia do resultado e o seu fim não combinam.',

  // Questions to all
  'It is not known what you propose.': 'Não se sabe o que propões.',
  'This is the result already.': 'Este já é o resultado.',
  'Say whether you agree.': 'Diz se concordas.',
  'You can change the text without asking anybody.': 'Podes mudar o texto sem perguntar a ninguém.',
  'It is not known what you have seen.': 'Não se sabe o que viste.',
  'The outcomes stay the same, only their names can change.':
    'As respostas continuam as mesmas, só os nomes podem mudar.',
  'This is the text already.': 'Este já é o texto.',
  'Somebody has said what happened. First all have to agree about that.':
    'Alguém disse o que aconteceu. Primeiro todos têm de concordar sobre isso.',
  'It is proposed to cancel a round. First that has to be decided.':
    'Foi proposto cancelar uma ronda. Primeiro isso tem de ser decidido.',
  'It is proposed to change the text. First that has to be decided.':
    'Foi proposto mudar o texto. Primeiro isso tem de ser decidido.',
  'There is a public link already.': 'Já há uma ligação pública.',
  'The notes of others cannot be public.': 'As notas de outras pessoas não podem ser públicas.',
  'It is proposed who sees the wager. First that has to be decided.':
    'Foi proposto quem vê a aposta. Primeiro isso tem de ser decidido.',
  'This was decided, withdrawn or replaced in the meantime. Nothing was changed.':
    'Isto foi decidido, retirado ou substituído entretanto. Nada foi mudado.',

  // Groups
  '{_a} is in the group already.': '{_a} já está no grupo.',
  '{_a} is invited already.': '{_a} já tem convite.',
  'The name is longer than {_a} characters.': 'O nome tem mais de {_a} caracteres.',
  'The group does not see this wager.': 'O grupo não vê esta aposta.',
  'The group sees this wager already.': 'O grupo já vê esta aposta.',
  'This group does not exist, or you are not in it.': 'Este grupo não existe, ou não estás nele.',
  'The others have not agreed that this group sees the wager. Make a copy to share your own numbers.':
    'Os outros não concordaram que este grupo veja a aposta. Faz uma cópia para partilhares os teus números.',
  'Only an admin of the group can do this.': 'Só um admin do grupo pode fazer isto.',
  'This person is not in the group.': 'Esta pessoa não está no grupo.',
  'This group has 100 members already. That is the most.':
    'Este grupo já tem 100 membros. É o máximo.',
  'You are in 50 groups already. That is the most.': 'Já estás em 50 grupos. É o máximo.',
  'There were 12 mails to this address within a day. Use the last one, or try again tomorrow.':
    'Houve 12 emails para este endereço num dia. Usa o último, ou tenta amanhã.',
  'You have sent enough mails for today. Send the link yourself, for example in a chat.':
    'Já enviaste emails suficientes por hoje. Envia tu a ligação, por exemplo numa conversa.',
  'This address has got enough mails for today. Send the link yourself, for example in a chat.':
    'Este endereço já recebeu emails suficientes por hoje. Envia tu a ligação, por exemplo numa conversa.',
  'This person wants no mails from here. Send them the link yourself.':
    'Esta pessoa não quer emails daqui. Envia-lhe tu a ligação.',
  'This browser cannot get notifications from here.':
    'Este navegador não pode receber notificações daqui.',
} as const

export default server
