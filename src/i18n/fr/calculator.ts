/** The wager calculator with its FAQ, and the stakes */
const calculator = {
  Yes: 'Oui',
  No: 'Non',
  '{trimmedClaim} – Wager Calculator': '{trimmedClaim} – Calculateur de paris',
  'URL copied to clipboard': 'URL copiée dans le presse-papiers',
  'Could not copy automatically. Copy the URL from the address bar.':
    'Impossible de copier automatiquement. Copie l’URL depuis la barre d’adresse.',
  'What are you betting on?': 'Sur quoi pariez-vous ?',
  'Details {part}': 'Détails {part}',
  '(Optional)': '(facultatif)',
  'Add resolution criteria or context...': 'Ajoute quand c’est vrai, ou du contexte...',
  Stakes: 'Mise',
  'Participants & Max Bets': 'Participants et mises maximales',
  Outcomes: 'Options',
  Resolution: 'Résultat',
  'Reset Form?': 'Tout effacer ?',
  'This will clear all your data and return the form to its default state. This action cannot be undone.':
    'Toutes tes données sont effacées et le formulaire revient à son état initial. C’est irréversible.',
  Reset: 'Effacer',
  'Open FAQ ({position})': 'Ouvrir la FAQ ({position})',
  FAQ: 'FAQ',
  'Reset form ({position})': 'Effacer le formulaire ({position})',
  'Share wager ({position})': 'Partager le pari ({position})',
  Share: 'Partager',
  top: 'en haut',
  bottom: 'en bas',
  Confirm: 'Confirmer',
  Cancel: 'Annuler',
  Delete: 'Supprimer',
  'Frequently Asked Questions': 'Questions fréquentes',
  'Close help dialog': 'Fermer l’aide',
  'Copy link to this question': 'Copier le lien vers cette question',
  'Copied!': 'Copié !',
  'Link copied to clipboard': 'Lien copié dans le presse-papiers',
  'Click to edit': 'Clique pour modifier',

  'this outcome': 'cette option',
  outcome: 'option',
  'Outcome label': 'Nom de l’option',
  'Outcome {index}': 'Option {index}',
  'Remove {label}': 'Retirer {label}',
  'Add Outcome': 'Ajouter une option',
  'Delete Outcome?': 'Supprimer l’option ?',
  'Are you sure you want to delete "{label}"? This will remove all predictions for this outcome.':
    'Veux-tu vraiment supprimer « {label} » ? Toutes les prédictions pour cette option seront supprimées.',
  'this participant': 'cette personne',
  participant: 'personne',
  'Participant name': 'Nom de la personne',
  'Max bet for {name}': 'Mise maximale de {name}',
  "Use {name}'s max bet for everyone": 'Utiliser la mise maximale de {name} pour tout le monde',
  'Use this max bet for everyone': 'Utiliser cette mise maximale pour tout le monde',
  'Remove {name}': 'Retirer {name}',
  'Enter the most each person is willing to lose. The lowest max bet is the amount everyone plays for.':
    'Saisis le maximum que chaque personne accepte de perdre. On joue pour la mise maximale la plus basse.',
  'Add Participant': 'Ajouter une personne',
  'Delete Participant?': 'Supprimer cette personne ?',
  'Are you sure you want to delete {name}? This will remove all their predictions.':
    'Veux-tu vraiment supprimer {name} ? Toutes ses prédictions seront supprimées.',
  '{whose} probability for {label}': '{whose} : probabilité de {label}',
  'Total:': 'Total :',
  'Probabilities must sum to 100%': 'Les probabilités doivent faire 100 % au total',
  Normalize: 'Normaliser',

  'This participant': 'Cette personne',
  'Unnamed participant': 'Personne sans nom',
  Participant: 'Personne',
  Outcome: 'Option',
  'Brier scoring rewards honesty: the expected payout is highest when you report exactly what you believe. This experiment takes the probabilities entered above as the participant\'s true beliefs and lets you try a "strategic" deviation here, without changing the wager: slide the reported probability away from the belief and watch the expected payout drop. The other outcomes are scaled so the total stays at 100%.':
    'Le score de Brier récompense l’honnêteté : le paiement attendu est le plus élevé quand tu dis exactement ce que tu crois. Cette expérience prend les probabilités ci-dessus comme les vraies convictions de la personne et permet d’essayer ici un écart « stratégique », sans changer le pari : éloigne la probabilité annoncée de la conviction et regarde baisser le paiement attendu. Les autres options sont ajustées pour que le total reste à 100 %.',
  'Reported probability for {part}: {part2} {part3}':
    'Probabilité annoncée pour {part} : {part2} {part3}',
  '(true belief: {belief}%)': '(vraie conviction : {belief} %)',
  'Expected payout for {name}: {part}. That is the best possible, because it is the honest belief.':
    'Paiement attendu pour {name} : {part}. C’est le meilleur possible, car c’est la conviction honnête.',
  'Expected payout for {name}: {part} instead of {part2} when honest, so {signed}.':
    'Paiement attendu pour {name} : {part} au lieu de {part2} en étant honnête, donc {signed}.',
  'a hair less (under 0.01)': 'un tout petit peu moins (moins de 0,01)',
  '{part} less': '{part} de moins',

  'Preview payouts for each outcome': 'Voir les paiements pour chaque option',
  "To preview payouts, every participant's probabilities need to add up to 100% ({name}).":
    'Pour voir les paiements, les probabilités de chaque personne doivent faire 100 % au total ({name}).',
  'To preview payouts, give every participant a max bet above 0. The amount in play is the lowest max bet.':
    'Pour voir les paiements, chaque personne a besoin d’une mise maximale supérieure à 0. On joue pour la plus basse.',
  'Add at least two participants and one outcome to preview payouts.':
    'Ajoute au moins deux personnes et une option pour voir les paiements.',
  'Net payout for each participant, depending on how the wager resolves:':
    'Ce que chaque personne gagne ou perd, selon le résultat du pari :',
  "By their own probabilities: each outcome's payout times how likely they think it is, added up":
    'Selon ses propres probabilités : le paiement de chaque option multiplié par la probabilité qu’elle lui donne, le tout additionné',
  Expected: 'Attendu',
  "{label} is what each participant should expect on average, going by their own probabilities: each outcome's payout multiplied by how likely they think it is, added up. Everyone who reports their honest belief expects to come out ahead. Who actually does depends on what happens.{link}":
    '{label} est ce que chaque personne peut attendre en moyenne, selon ses propres probabilités : le paiement de chaque option multiplié par la probabilité qu’elle lui donne, le tout additionné. Toute personne qui dit honnêtement ce qu’elle croit s’attend à gagner. Qui gagne vraiment dépend de ce qui se passe.{link}',
  'More about expected value': 'En savoir plus sur l’espérance de gain',
  'Hide calculation': 'Masquer le calcul',
  'Show calculation': 'Afficher le calcul',
  'Why report honestly?': 'Pourquoi être honnête ?',
  'Expected payout = Σ probability × payout, over every outcome. Amounts in {symbol}.':
    'Paiement attendu = Σ probabilité × paiement, pour toutes les options. Montants en {symbol}.',

  Unknown: 'Inconnu',
  Unresolved: 'En cours',
  'Error:': 'Erreur :',
  'Warning:': 'Attention :',
  '{label} Probabilities do not add up to 100% for:':
    '{label} Les probabilités ne font pas 100 % au total pour :',
  'Please ensure all predictions sum to exactly 100% before resolving.':
    'Toutes les prédictions doivent faire exactement 100 % au total avant de donner le résultat.',
  '{label} The max bet is 0 for {names}. Payouts may not be meaningful.':
    '{label} La mise maximale est 0 pour {names}. Les paiements n’ont peut-être pas de sens.',
  '(occurred)': '(arrivé)',
  Sum: 'Somme',
  "Others' average:": 'Moyenne des autres :',
  'Payout:': 'Paiement :',
  '(nudged so that all payouts sum to zero)': '(ajusté pour que la somme des paiements soit zéro)',
  "Brier score = Σ (probability − actual)², where actual is 1 for the outcome that occurred and 0 for every other outcome. Payout = amount in play × (others' average − own score) / 2. Amount in play: {amount}. Intermediate values are shown with up to four decimals.":
    'Score de Brier = Σ (probabilité − réel)², où réel vaut 1 pour l’option qui est arrivée et 0 pour toutes les autres. Paiement = montant en jeu × (moyenne des autres − score personnel) / 2. Montant en jeu : {amount}. Les valeurs intermédiaires ont au plus quatre décimales.',
  'Payout Summary': 'Résumé des paiements',
  'All participants have identical predictions. Therefore, all payouts are zero.':
    'Toutes les prédictions sont identiques. Tous les paiements sont donc nuls.',
  'Amount in play:': 'Montant en jeu :',
  '(the lowest max bet)': '(la mise maximale la plus basse)',
  'Net Payouts': 'Gains et pertes',
  'Lower is better: 0 is a perfect prediction, 2 the worst possible':
    'Plus c’est bas, mieux c’est : 0 est une prédiction parfaite, 2 la pire possible',
  'Brier score': 'Score de Brier',
  Payout: 'Paiement',
  'Simplified Settlements': 'Qui paie qui',
  '{part} owes {part2} {part3}': '{part} doit à {part2} {part3}',
  'See the FAQ to understand {link}.': 'La FAQ explique {link}.',
  'how these numbers are calculated': 'comment ces nombres sont calculés',
  'Error calculating payouts. Please check your inputs.':
    'Erreur dans le calcul des paiements. Vérifie ce que tu as saisi.',

  'Stakes:': 'En jeu :',
  'Select stakes...': 'Choisis ce qui est en jeu...',
  'Select Stakes': 'Choisir ce qui est en jeu',
  'Search...': 'Chercher...',
  'No options found.': 'Rien trouvé.',
  'Non-monetary': 'Sans argent',
  Currencies: 'Monnaies',
  '{amount} (from {exact})': '{amount} (de {exact})',

  // Names of the stakes
  Cookies: 'Cookies',
  cookie: 'cookie',
  cookies: 'cookies',
  Hugs: 'Câlins',
  hug: 'câlin',
  hugs: 'câlins',
  'I was wrong': 'J’avais tort',
  "'I was wrong' admission": '« j’avais tort »',
  "'I was wrong' admissions": '« j’avais tort »',
  Other: 'Autre',
  unit: 'unité',
  units: 'unités',
  'Loser admits they were wrong': 'Qui perd reconnaît avoir eu tort',
  'Specify in details field': 'À préciser dans les détails',
  'UAE Dirham': 'Dirham des Émirats',
  'Australian Dollar': 'Dollar australien',
  'Brazilian Real': 'Real brésilien',
  'Canadian Dollar': 'Dollar canadien',
  'Swiss Franc': 'Franc suisse',
  'Chilean Peso': 'Peso chilien',
  'Chinese Yuan': 'Yuan chinois',
  'Czech Koruna': 'Couronne tchèque',
  'Danish Krone': 'Couronne danoise',
  Euro: 'Euro',
  'British Pound': 'Livre sterling',
  'Hong Kong Dollar': 'Dollar de Hong Kong',
  'Hungarian Forint': 'Forint hongrois',
  'Indonesian Rupiah': 'Roupie indonésienne',
  'Israeli Shekel': 'Shekel israélien',
  'Indian Rupee': 'Roupie indienne',
  'Japanese Yen': 'Yen japonais',
  'South Korean Won': 'Won sud-coréen',
  'Mexican Peso': 'Peso mexicain',
  'Norwegian Krone': 'Couronne norvégienne',
  'New Zealand Dollar': 'Dollar néo-zélandais',
  'Polish Zloty': 'Zloty polonais',
  'Saudi Riyal': 'Riyal saoudien',
  'Swedish Krona': 'Couronne suédoise',
  'Singapore Dollar': 'Dollar de Singapour',
  'Thai Baht': 'Baht thaïlandais',
  'Turkish Lira': 'Livre turque',
  'Taiwan Dollar': 'Dollar taïwanais',
  'US Dollar': 'Dollar américain',
  'South African Rand': 'Rand sud-africain',

  // The FAQ
  here: 'ici',
  'Why use this app instead of simple 1:1 odds?':
    'Pourquoi cette application plutôt qu’un simple pari 1:1 ?',
  'Simple 1:1 odds betting (e.g., "loser pays winner $10") only works well for binary outcomes with two participants who strongly disagree. This app handles nuanced situations: multiple participants and outcomes, close predictions (like 60% vs 80% chance of rain), and ensures fair payouts through a proper scoring rule. This means honestly reporting your true belief maximizes your expected payout—no need to exaggerate or hedge your predictions.':
    'Un simple pari 1:1 (par exemple « qui perd paie 10 $ ») ne convient bien qu’à deux options et à deux personnes d’avis très différents. Cette application convient aussi aux cas plus nuancés : plusieurs personnes et options, ou des prédictions proches (comme 60 % et 80 % de probabilité de pluie). Une règle de score propre rend les paiements équitables. Autrement dit : ton paiement attendu est le plus élevé quand tu dis honnêtement ce que tu crois, sans exagérer ni te couvrir.',
  'Why should I bet on my beliefs?': 'Pourquoi parier sur ce que je crois ?',
  "Talk is cheap. People often make confident claims not as a true expression of what they believe, but to impress others with their certainty. When being wrong costs nothing, there's little incentive to think carefully before speaking.":
    'Parler ne coûte rien. Souvent, on affirme une chose avec assurance non parce qu’on y croit vraiment, mais pour impressionner. Quand se tromper ne coûte rien, il y a peu de raisons de bien réfléchir avant de parler.',
  'Putting something at stake—even something small like cookies or bragging rights—encourages more honest and calibrated predictions. It helps us as individuals (and as a society) evolve toward thinking and saying more true things. As the saying goes: "Betting is a tax on bullshit."':
    'Mettre quelque chose en jeu, même une petite chose comme des cookies ou la fierté, pousse à des prédictions plus honnêtes et mieux calibrées. Cela nous aide, chacun et tous ensemble, à penser et à dire plus de choses vraies. Comme on dit : « Parier est un impôt sur les bêtises. »',
  'Are you promoting gambling? No.': 'Encouragez-vous les jeux d’argent ? Non.',
  "Gambling addiction is something that can destroy lives and is therefore nothing we want to encourage! If you may have a compulsive gambling habit please do not use this app. The purpose of Wager Calculator is accountability: helping people reflect on the confidence behind their claims and predictions. When there's even a small stake involved, people tend to moderate outlandish predictions and think more carefully about what they actually believe.":
    'L’addiction au jeu peut détruire des vies, et nous ne voulons surtout pas l’encourager. Si tu as peut-être un problème avec le jeu, n’utilise pas cette application. Le but du calculateur de paris est la responsabilité : aider à réfléchir à l’assurance avec laquelle on affirme et prédit. Dès qu’il y a une petite mise, on modère les prédictions extravagantes et on réfléchit mieux à ce que l’on croit vraiment.',
  'That being said, you don\'t have to bet money. This app supports stakes like "cookies," "hugs," or "I was wrong" (meaning the loser must tell the winner "I was wrong!" several times). You can even specify something custom using "other" and explain it in the wager details.':
    'Cela dit, tu n’as pas à parier de l’argent. On peut aussi jouer pour des « cookies », des « câlins » ou « j’avais tort » (qui perd doit dire plusieurs fois à qui gagne : « J’avais tort ! »). Tu peux même choisir « Autre » et l’expliquer dans les détails du pari.',
  'Do I have to bet money? No.': 'Dois-je parier de l’argent ? Non.',
  'No, you don\'t have to bet money. This app supports stakes like "cookies," "hugs," or "I was wrong" (meaning the loser must tell the winner "I was wrong!" several times). You can even specify something custom using "other" and explain it in the wager details.':
    'Non, tu n’as pas à parier de l’argent. On peut aussi jouer pour des « cookies », des « câlins » ou « j’avais tort » (qui perd doit dire plusieurs fois à qui gagne : « J’avais tort ! »). Tu peux même choisir « Autre » et l’expliquer dans les détails du pari.',
  'Why use Brier scoring?': 'Pourquoi le score de Brier ?',
  'Brier scoring is a "proper scoring rule," meaning participants maximize their expected payout by reporting their true beliefs. They will always perform worse if they make a prediction that does not match their real belief. This makes wagers fair and incentivizes honesty. Note that we use the original definition by Brier (with results between 0 and 2) because it\'s suitable for multi-categorical oucomes whereas the most well known definition (with results between 0 and 1) is only applicable to binary outcomes. You can read more about scoring rules {link}.':
    'Le score de Brier est une « règle de score propre » : le paiement attendu de chaque personne est le plus élevé quand elle dit ce qu’elle croit vraiment. Avec une prédiction qui ne correspond pas à ce qu’elle croit, elle s’attend toujours à moins. Les paris sont donc équitables, et l’honnêteté est récompensée. Nous utilisons la définition d’origine de Brier (avec des résultats entre 0 et 2), car elle convient à plus de deux options. La définition la plus connue (avec des résultats entre 0 et 1) ne convient qu’à deux. Tu peux en lire plus sur les règles de score {link}.',
  'What if we all predict the same thing?': 'Et si nous prédisons tous la même chose ?',
  'If all participants have identical predictions, everyone gets the same Brier score. Since payouts are based on differences in scores, all payouts will be zero.':
    'Si toutes les prédictions sont identiques, tout le monde obtient le même score de Brier. Comme les paiements dépendent des différences de score, ils sont tous nuls.',
  'What happens if different participants choose different maximum bets?':
    'Que se passe-t-il si les mises maximales sont différentes ?',
  "The amount used will be the minimum of all participants' maximum bets. If Alice bets up to $10, Bob up to $15, and Carol up to $20, the maximum amount any player could lose is $10. There are no automatic side bets between different players.":
    'La plus basse des mises maximales compte. Si Alice mise jusqu’à 10 $, Bob jusqu’à 15 $ et Carol jusqu’à 20 $, personne ne peut perdre plus de 10 $. Il n’y a pas de paris annexes automatiques entre certaines personnes.',
  'Why do my probabilities need to sum to 100%?':
    'Pourquoi mes probabilités doivent-elles faire 100 % au total ?',
  'Probabilities represent your belief about which outcome will occur. Since exactly one outcome must occur, your probabilities must sum to 100%. The outcomes must be exhaustive (i.e. cover all possibilities) and mutually exclusive (i.e. only one of them resolves as true). If in doubt you can always add one outcome "Other" for results you did not anticipate.':
    'Les probabilités disent quelle option arrivera, à ton avis. Comme il en arrive exactement une, elles doivent faire 100 % au total. Les options doivent couvrir toutes les possibilités et s’exclure entre elles (c’est-à-dire qu’une seule se révèle vraie). En cas de doute, tu peux toujours ajouter l’option « Autre » pour les résultats que tu n’avais pas prévus.',
  'How are settlements simplified?': 'Comment les paiements sont-ils simplifiés ?',
  "After calculating payouts, the app minimizes the number of transactions needed to achieve everyone's net payout. For example, if Alice owes Bob $5 and Bob owes Carol $5, the app simplifies it to Alice pays Carol $5 directly.":
    'Après avoir calculé les paiements, l’application cherche le plus petit nombre de transferts. Par exemple, si Alice doit 5 $ à Bob et que Bob doit 5 $ à Carol, Alice paie directement les 5 $ à Carol.',
  'Can I bet on more than two outcomes?': 'Puis-je parier sur plus de deux options ?',
  'Yes! Brier scoring works for any number of mutually exclusive outcomes. Add up to 8 outcomes using the "Add Outcome" button.':
    'Oui ! Le score de Brier fonctionne avec n’importe quel nombre d’options qui s’excluent entre elles. Ajoutes-en jusqu’à 8 avec le bouton « Ajouter une option ».',
  '“Make ranges…” below the outcomes writes them for you, from the boundaries, and also for years, months and days. For the score, their order does not matter: a near miss counts like a far one.':
    '« Créer des tranches… », sous les options, les écrit pour toi à partir des limites, aussi pour des années, des mois et des jours. Pour le score, leur ordre ne compte pas : se tromper de peu compte autant que se tromper de beaucoup.',
  'Make ranges…': 'Créer des tranches…',
  'Make ranges': 'Créer des tranches',
  'What are the ranges about?': 'Sur quoi portent les tranches ?',
  Numbers: 'Nombres',
  Years: 'Années',
  Months: 'Mois',
  Days: 'Jours',
  Boundaries: 'Limites',
  'Boundary {n}': 'Limite {n}',
  'With each of these days, a new range starts.':
    'Chacun de ces jours commence une nouvelle tranche.',
  'With a space between them, such as {example}': 'Séparées par une espace, comme {example}',
  'Unit of the number': 'Unité du nombre',
  'Such as °C or km': 'Comme °C ou km',
  'Perhaps it never happens': 'Peut-être que cela n’arrive jamais',
  'For the score, the order of the ranges does not matter: a near miss counts like a far one.':
    'Pour le score, l’ordre des tranches ne compte pas : se tromper de peu compte autant que se tromper de beaucoup.',
  'This replaces the present outcomes and their numbers.':
    'Ceci remplace les options actuelles et leurs nombres.',
  'Use these outcomes': 'Utiliser ces options',
  'Enter at least one boundary.': 'Saisis au moins une limite.',
  '“{text}” is a whole range. Type only the boundaries, with a space between them.':
    '« {text} » est une tranche entière. Écris seulement les limites, séparées par une espace.',
  '“{text}” is not a number.': '« {text} » n’est pas un nombre.',
  '“{text}” is not a year.': '« {text} » n’est pas une année.',
  '“{text}” is not a month.': '« {text} » n’est pas un mois.',
  'This day does not exist.': 'Ce jour n’existe pas.',
  'These are {n} outcomes, and there can be at most {most}.':
    'Cela fait {n} options, et il peut y en avoir {most} au plus.',
  'before {x}': 'avant {x}',
  '{from} to {to}': 'de {from} à {to}',
  '{x} or later': '{x} ou plus tard',
  never: 'jamais',
  'Can I wager on continuous values like temperature or a number?':
    'Puis-je parier sur des valeurs continues, comme une température ou un nombre ?',
  'Yes, by dividing the range into buckets.': 'Oui, en les divisant en tranches.',
  '{label} You and a friend disagree on how long a meeting will run. Create these outcomes: "Under 30 minutes," "30-45 minutes," "45-60 minutes," and "Over 60 minutes." Each person assigns probabilities (e.g., you might predict 10% / 40% / 35% / 15%). When the meeting ends at 52 minutes, the "45-60 minutes" outcome wins and payouts are calculated normally.':
    '{label} Toi et un ami n’êtes pas d’accord sur la durée d’une réunion. Créez ces options : « Moins de 30 minutes », « 30-45 minutes », « 45-60 minutes » et « Plus de 60 minutes ». Chacun répartit ses probabilités (par exemple 10 % / 40 % / 35 % / 15 %). Si la réunion finit après 52 minutes, « 45-60 minutes » gagne, et les paiements sont calculés comme d’habitude.',
  'Example:': 'Exemple :',
  'This approach works for any continuous value—just pick bucket boundaries that capture meaningful distinctions for your wager.':
    'Cela fonctionne pour toute valeur continue : il suffit de choisir des limites qui comptent pour votre pari.',
  "We're considering adding direct support for probability distributions as input. If you'd like this feature, please vote or comment {link}.":
    'Nous envisageons d’accepter directement des distributions de probabilité. Si cela t’intéresse, vote ou commente {link}.',
  '(Technical) Should I always report my true belief?':
    '(Technique) Dois-je toujours dire ce que je crois vraiment ?',
  'This is a technical corner case unlikely to affect most users. The short answer: yes, report your true belief—especially if participants decide on their predictions and stakes independently.':
    'C’est un cas particulier technique qui ne concerne presque personne. En bref : oui, dis ce que tu crois vraiment, surtout si chacun décide de ses prédictions et de sa mise de son côté.',
  'Brier scoring maximizes your {word} (EV) when you report honestly. However, EV maximization assumes you value each dollar equally—whether it\'s your first or your thousandth. In reality, losing $1,000 often hurts more than winning $1,000 feels good. Economists call this "diminishing marginal utility of money."':
    'Avec le score de Brier, ton {word} est maximal quand tu dis honnêtement ce que tu crois. Mais cela suppose que chaque dollar a la même valeur pour toi, que ce soit le premier ou le millième. En réalité, perdre 1000 $ fait souvent plus mal que gagner 1000 $ ne fait plaisir. En économie, on parle d’« utilité marginale décroissante de l’argent ».',
  'expected value': 'gain espéré',
  'If all these conditions apply, you might rationally deviate from your true belief:':
    'Si toutes ces conditions sont réunies, il peut être rationnel de t’écarter de ce que tu crois :',
  "You see your opponent's probabilities and max stake before submitting yours":
    'Tu vois les probabilités et la mise maximale de l’autre avant de donner les tiennes',
  "Your opponent won't adjust after seeing your submission":
    'L’autre ne change rien après avoir vu les tiennes',
  'Their max stake exceeds your financial comfort zone':
    'Sa mise maximale dépasse ce qui te met à l’aise',
  'Avoiding large losses matters more to you than maximizing EV':
    'Éviter de grosses pertes compte plus pour toi que le gain espéré maximal',
  "In such cases, you could increase your stated max stake while slightly shifting your probability toward your opponent's—this caps your maximum loss while potentially increasing EV compared to a lower stake at your true belief. For more technical details, see {link}.":
    'Dans ce cas, tu pourrais augmenter ta mise maximale et rapprocher un peu ta probabilité de celle de l’autre. Cela limite ta perte et peut donner un gain espéré plus élevé qu’une mise plus basse avec ce que tu crois vraiment. Plus de détails techniques dans {link}.',
  'this post': 'cet article (en anglais)',
  'How to avoid this issue:': 'Comment éviter ce problème :',
  '{label} We recommend this anyway to avoid gambling issues. When stakes are small (or things like cookies/bragging rights), the marginal utility concern disappears.':
    '{label} Nous le conseillons de toute façon, pour éviter les problèmes de jeu. Si la mise est petite (ou si ce sont des cookies ou la fierté), ce problème disparaît.',
  'Keep stakes small or non-monetary.': 'Misez peu, ou autre chose que de l’argent.',
  '{label} Make all participants commit to predictions and stakes independently before revealing them. This removes the information asymmetry that enables the exploit.{__ACCOUNTS__}':
    '{label} Tout le monde fixe ses prédictions et sa mise de son côté avant de les montrer. Ainsi, personne n’en sait plus que les autres, et l’astuce ne marche pas.{__ACCOUNTS__}',
  'Commit to predictions independently.': 'Décidez chacun de votre côté.',
  'If you invite the others to a wager with your account, nobody sees the numbers of the others before it starts.':
    'Si tu invites les autres à un pari avec ton compte, personne ne voit les nombres des autres avant le début.',
  'Why are payouts different for different resolutions? Is that fair?':
    'Pourquoi les paiements changent-ils selon le résultat ? Est-ce équitable ?',
  "This is exactly how Brier scoring works—and it's what makes it fair. Your payout depends on how accurate your prediction was relative to other participants, not on which outcome occurs.":
    'C’est exactement ainsi que fonctionne le score de Brier, et c’est ce qui le rend équitable. Ton paiement dépend de la précision de ta prédiction par rapport aux autres, pas de l’option qui arrive.',
  "If you assigned a high probability to an outcome that actually happened, your Brier score will be low (good). If you assigned low probability to what happened, your score will be high (bad). The difference between your score and everyone else's average determines your payout.":
    'Si tu as donné une forte probabilité à ce qui est arrivé, ton score de Brier est bas (bien). Si tu lui as donné une faible probabilité, il est élevé (mal). L’écart entre ton score et la moyenne des autres décide de ton paiement.',
  'This means different resolutions produce different payouts because they reward different predictions. If Alice predicted 80% for outcome A and Bob predicted 40%, one of them will be proven more accurate when we see which outcome occurs—and the payouts reflect that.':
    'Des résultats différents donnent des paiements différents, car ils récompensent des prédictions différentes. Si Alice a dit 80 % pour l’option A et Bob 40 %, le résultat montre qui était le plus précis, et les paiements en tiennent compte.',
  'Note that every participant has a positive expected value by their own beliefs. Multiply the probability a participant assigns to each outcome by what they win or lose on that resolution, add it all up, and the result is never negative. With two participants it is even the same amount for both. That\'s why it\'s fair. Use "Preview payouts for each outcome" under Resolution to see this for your own wager.':
    'Selon ses propres convictions, chaque personne a un gain espéré positif. Multiplie la probabilité qu’une personne donne à chaque option par ce qu’elle gagne ou perd avec, additionne le tout, et le résultat n’est jamais négatif. À deux, c’est même le même montant pour les deux. C’est pour cela que c’est équitable. « Voir les paiements pour chaque option », sous « Résultat », le montre pour ton propre pari.',
  'What is expected value (EV)?': 'Qu’est-ce que le gain espéré ?',
  'Expected value is what you would win or lose on average if the wager were repeated many times. Take each possible resolution, multiply your payout for it by how likely you think it is, and add everything up.':
    'Le gain espéré est ce que tu gagnerais ou perdrais en moyenne si le pari était répété de nombreuses fois. Pour chaque résultat possible, multiplie ton paiement par la probabilité que tu lui donnes, et additionne le tout.',
  '{label} Alice says 70% Yes and Bob says 40% Yes, with $10 in play. If Yes happens Alice wins $2.70, if No happens she loses $3.30. Her expected value is 0.7 × 2.70 + 0.3 × (−3.30) = +$0.90. Bob, by his own probabilities, also expects +$0.90: 0.4 × (−2.70) + 0.6 × 3.30.':
    '{label} Alice dit 70 % pour « Oui » et Bob 40 %, avec 10 $ en jeu. Si c’est « Oui », Alice gagne 2,70 $ ; si c’est « Non », elle perd 3,30 $. Son gain espéré est 0,7 × 2,70 + 0,3 × (−3,30) = +0,90 $. Bob, selon ses propres probabilités, s’attend aussi à +0,90 $ : 0,4 × (−2,70) + 0,6 × 3,30.',
  "Both can expect to come out ahead at the same time because expected value is computed from each person's {word} beliefs. Only one of them is actually closer to the truth, and that person will tend to win.":
    'Les deux peuvent s’attendre à gagner en même temps, car le gain espéré est calculé avec les {word} convictions de chaque personne. Une seule est plus près de la vérité, et c’est elle qui aura tendance à gagner.',
  own: 'propres',
  'Brier scoring is designed so that your expected value is highest when you report exactly what you believe. Any other report lowers it by (amount in play / 2) × the squared distance between your report and your belief. Use "Preview payouts for each outcome" under Resolution to see the expected values for your wager and to try shading a prediction.':
    'Le score de Brier est fait pour que ton gain espéré soit maximal quand tu dis exactement ce que tu crois. Toute autre réponse le réduit de (montant en jeu / 2) × le carré de la distance entre ce que tu dis et ce que tu crois. « Voir les paiements pour chaque option », sous « Résultat », montre les gains espérés de ton pari, et tu peux y essayer de modifier une prédiction.',
  'How can everyone expect to win at the same time?':
    'Comment tout le monde peut-il s’attendre à gagner en même temps ?',
  'They can all be right—about their expected value! Expected value is calculated based on {word}, not on some objective "true" probability.':
    'Tout le monde peut avoir raison… sur son gain espéré ! Il est calculé avec {word}, pas avec une « vraie » probabilité objective.',
  'your own beliefs': 'tes propres convictions',
  "If you believe there's a 60% chance of rain and I believe there's an 80% chance, we're both acting rationally based on our different information or interpretations. If you think your 60% prediction is incorrect then fix it, either increase or decrease it! Everyone who reports their honest belief has a positive EV (expected value); with two participants it is even the same amount for both. This doesn't mean everyone is equally correct—it means everyone is equally incentivized to be honest.":
    'Si tu crois à 60 % de probabilité de pluie et moi à 80 %, nous agissons tous les deux de façon rationnelle, selon ce que nous savons ou comment nous l’interprétons. Si tu penses que ton 60 % n’est pas juste, change-le, vers le haut ou vers le bas ! Toute personne qui dit honnêtement ce qu’elle croit a un gain espéré positif ; à deux, il est même égal pour les deux. Cela ne veut pas dire que tout le monde a autant raison, mais que l’honnêteté profite autant à tout le monde.',
  "After the outcome is revealed, we'll see whose prediction was actually better. The person who was more accurate gets paid, but beforehand, everyone expects to come out ahead by their own lights.":
    'Une fois le résultat connu, on voit quelle prédiction était la meilleure. La personne la plus précise est payée, mais avant, tout le monde s’attend, de son point de vue, à gagner.',
  'How can you assign a probability to a single event?':
    'Comment donner une probabilité à un événement unique ?',
  'Probability here represents your confidence or degree of belief, not a frequency. When you say "40% chance Tom wins the election," you\'re expressing your uncertainty given the information you have.':
    'Ici, la probabilité représente ta confiance ou ton degré de croyance, pas une fréquence. Quand tu dis « 40 % que Tom gagne l’élection », tu exprimes ton incertitude avec les informations que tu as.',
  "Think of it this way: if you take all your wagers where you assign 40% probability then you expect to win 40% of those wagers. Or more practically: saying 40% means you'd consider it roughly fair if someone offered you 3:2 odds ($2 bet pays $5 total if Tom wins the election).":
    'Vois les choses ainsi : si tu prends tous tes paris où tu dis 40 %, tu t’attends à en gagner 40 %. Ou plus concrètement : dire 40 % veut dire qu’une cote de 3:2 te paraîtrait à peu près juste (une mise de 2 $ rapporte 5 $ au total si Tom gagne l’élection).',
  'Probabilities aren\'t just for repeatable events like coin flips. They\'re a useful way to quantify uncertainty about anything—elections, one-time negotiations, whether your friend will arrive on time. Being precise about your uncertainty (40% rather than "maybe") helps you think more clearly and makes your predictions falsifiable.':
    'Les probabilités ne servent pas qu’aux événements qui se répètent, comme un lancer de pièce. Elles permettent d’exprimer l’incertitude sur tout : une élection, une négociation unique, l’arrivée à l’heure d’un ami. Préciser ton incertitude (40 % plutôt que « peut-être ») t’aide à penser plus clairement et rend tes prédictions vérifiables.',
  "This interpretation of probability is called {part} probability. It can be applied to anything, even situations where for many people {part2} probability seems more intuitive, like the probability of gettings heads on the flip of a fair coin. The probability is 50% both because it's the proportion of heads that will turn up in the long run and because it's the strength of your belief that the next flip will turn up heads.":
    'Cette interprétation s’appelle la probabilité {part}. Elle s’applique à tout, même quand la probabilité {part2} paraît plus intuitive à beaucoup de gens, comme pour un lancer de pièce. La probabilité d’obtenir face est de 50 % à la fois parce que c’est la proportion à long terme et parce que c’est la force de ta conviction que le prochain lancer donnera face.',
  Bayesian: 'bayésienne',
  Frequentist: 'fréquentiste',
  'Is my data stored on the server?': 'Mes données sont-elles stockées sur le serveur ?',
  'Is my data stored on the server? No.': 'Mes données sont-elles stockées sur le serveur ? Non.',
  'Only what you save in an account, see {link}. Everything else stays in your browser. When you share a wager, all the data is encoded in the URL itself.':
    'Seulement ce que tu enregistres dans un compte, voir {link}. Tout le reste demeure dans ton navigateur. Quand tu partages un pari, toutes les données sont dans l’URL elle-même.',
  'No data is stored on any server. All calculations happen in your browser. When you share a wager, all the data is encoded in the URL itself.':
    'Rien n’est stocké sur un serveur. Tout est calculé dans ton navigateur. Quand tu partages un pari, toutes les données sont dans l’URL elle-même.',
  'How does sharing work?': 'Comment fonctionne le partage ?',
  "All data is compressed and stored in the URL anchor (the part after #), which never leaves your browser or gets sent to any server. When you share the URL (e.g. via a messenger app), others see exactly what you see. If they make changes, they'll have a new URL to share back with you—nothing is synced automatically{__ACCOUNTS__}":
    'Toutes les données sont compressées dans la fin de l’URL (après #), que ton navigateur n’envoie jamais à un serveur. Quand tu partages l’URL (par exemple par messagerie), les autres voient exactement ce que tu vois. S’ils changent quelque chose, ils ont une nouvelle URL à te renvoyer : rien n’est synchronisé automatiquement{__ACCOUNTS__}',
  '. With an account, you can invite the others to a wager instead: then all of you see the same.':
    '. Avec un compte, tu peux plutôt inviter les autres à un pari : tout le monde voit alors la même chose.',
  "since there's no server storage.": ', car rien n’est stocké sur un serveur.',
  'How exactly is everything calculated?': 'Comment tout est-il calculé exactement ?',
  'Brier scoring is a proper scoring rule that incentivizes honest probability assessments. Lower scores mean "better prediction" (0 = perfect, 2 = worst possible). Note that we use the original definition by Brier (with results between 0 and 2) because it\'s suitable for multi-categorical oucomes whereas the most well known definition (with results between 0 and 1) is only applicable to binary outcomes. You can read more about scoring rules {link}.':
    'Le score de Brier est une règle de score propre qui récompense les probabilités honnêtes. Un score plus bas veut dire une meilleure prédiction (0 = parfaite, 2 = la pire possible). Nous utilisons la définition d’origine de Brier (avec des résultats entre 0 et 2), car elle convient à plus de deux options. La définition la plus connue (avec des résultats entre 0 et 1) ne convient qu’à deux. Tu peux en lire plus sur les règles de score {link}.',
  'The Formula': 'La formule',
  'For each participant, we calculate their Brier score:':
    'Pour chaque personne, nous calculons le score de Brier :',
  '{label} = number of instances (always 1 for a single wager)':
    '{label} = nombre de cas (toujours 1 pour un seul pari)',
  '{label} = number of possible outcomes': '{label} = nombre d’options possibles',
  '{label} = predicted probability for outcome i (as decimal, e.g., 0.7 for 70%)':
    '{label} = probabilité prédite pour l’option i (en décimal, par exemple 0,7 pour 70 %)',
  '{label} = 1 if outcome i occurs, 0 otherwise': '{label} = 1 si l’option i arrive, sinon 0',
  'Calculating Payouts': 'Calcul des paiements',
  'Payouts reward better predictions relative to other participants:':
    'Les paiements récompensent les prédictions meilleures que celles des autres :',
  'Payout = (amount_in_play) × (avg_others_brier - my_brier) / 2':
    'Paiement = montant_en_jeu × (moyenne_des_autres - mon_score) / 2',
  'Division by 2 ensures the maximum payout cannot exceed your maximum bet (since the worst possible Brier score is 2).':
    'La division par 2 garantit que le paiement maximal ne dépasse pas ta mise maximale (car le pire score de Brier est 2).',
  'Worked Example': 'Un exemple complet',
  'Artem, Baani and Chau are hosting a party and they disagree in their predictions how many people will attend.':
    'Artem, Baani et Chau organisent une fête et ne sont pas d’accord sur le nombre de personnes qui viendront.',
  'Artem is willing to bet a max of $50, Baani $40 and Chau $30, therefore the amount that is used is $30 (the minimum of all participants).':
    'Artem mise au plus 50 $, Baani 40 $ et Chau 30 $. On joue donc pour 30 $ (la mise maximale la plus basse).',
  'They classify their prediction into three buckets "Less than 5 guests", "Between 5 and 10 guests" and "More than 10 guests".':
    'Leur prédiction est divisée en trois options : « Moins de 5 invités », « De 5 à 10 invités » et « Plus de 10 invités ».',
  'Predictions:': 'Prédictions :',
  'Artem: 70% less than 5 guests, 20% 5-10 guests and 10% more than 10 guests.':
    'Artem : 70 % moins de 5 invités, 20 % de 5 à 10 et 10 % plus de 10.',
  'Baani: 10% less than 5 guests, 80% 5-10 guests and 10% more than 10 guests.':
    'Baani : 10 % moins de 5 invités, 80 % de 5 à 10 et 10 % plus de 10.',
  'Chau: 20% less than 5 guests, 60% 5-10 guests and 20% more than 10 guests.':
    'Chau : 20 % moins de 5 invités, 60 % de 5 à 10 et 20 % plus de 10.',
  '{label} 9 people come to the party.': '{label} 9 personnes viennent à la fête.',
  'Outcome:': 'Résultat :',
  'Brier Scores:': 'Scores de Brier :',
  'Payouts:': 'Paiements :',
  'Baani had the best (lowest) Brier score and receives $9.45; Chau receives $5.40. Artem had the worst (highest) Brier score and pays out to both of them.':
    'Baani a le meilleur score de Brier (le plus bas) et reçoit 9,45 $ ; Chau reçoit 5,40 $. Artem a le pire (le plus élevé) et paie les deux autres.',
  'See this example in action: {link}': 'Voir cet exemple dans le calculateur : {link}',
  'Open interactive example': 'Ouvrir l’exemple interactif',

  // The FAQ of "How sure are you?"
  'How does it work?': 'Comment ça marche ?',
  'You are asked, again and again, which you would rather have: win a prize if the claim turns out true, or win the same prize if a spinner lands in a shaded part that wins, say, 40% of the time (for chances under 10% or over 90%, one ball is drawn at random from a grid of balls, some of them winners, instead). Because the prize is the same either way, only your sense of how likely the claim is can decide. Prefer the claim and you think it is more likely than 40%; prefer the spinner and you think it is less likely.':
    'On te demande encore et encore ce que tu préférerais : gagner un prix si l’affirmation se révèle vraie, ou gagner le même prix si une roue s’arrête sur une partie marquée qui gagne, disons, dans 40 % des cas. (Pour des probabilités de moins de 10 % ou de plus de 90 %, on tire plutôt une boule au hasard parmi beaucoup d’autres, dont certaines gagnent.) Comme le prix est le même, seule compte la probabilité que tu donnes à l’affirmation. Si tu préfères l’affirmation, tu la juges plus probable que 40 % ; si tu préfères la roue, moins probable.',
  'The chance moves (the shaded part grows or shrinks, or more or fewer balls win) until the tool finds where you stop being sure which you prefer, and the stretch in between is your range. “I can’t separate these” is an honest answer: it sends the search further out, it does not end it.':
    'La probabilité change (la partie marquée grandit ou rétrécit, ou plus ou moins de boules gagnent) jusqu’à ce que l’outil trouve où ta préférence n’est plus claire. L’intervalle entre les deux est ta fourchette. « Je ne peux pas les départager » est une réponse honnête : la recherche va alors plus loin, elle ne s’arrête pas.',
  'A quick run takes about six questions. A thorough run takes around fifteen to eighteen and comes out tighter. Nothing here is a wager, and nobody pays anything.':
    'La version rapide compte environ six questions. La version approfondie en compte environ quinze à dix-huit et donne une fourchette plus étroite. Rien de tout cela n’est un pari, et personne ne paie rien.',
  'Why do the chances jump in odd steps?':
    'Pourquoi les probabilités font-elles des sauts étranges ?',
  'Moving from 1% to 2% is a big change in what you believe; moving from 50% to 51% is not. So the search steps evenly in {word} (for example 50%, 25%, 10%, 4%, 1%) instead of halving percentages. The same number of questions then gives real resolution in the tails as well as in the middle.':
    'Passer de 1 % à 2 % change beaucoup ce que tu crois ; passer de 50 % à 51 %, non. La recherche avance donc par pas égaux en {word} (par exemple 50 %, 25 %, 10 %, 4 %, 1 %), au lieu de couper les pourcentages en deux. Le même nombre de questions donne ainsi un résultat précis aux extrêmes comme au milieu.',
  'log-odds': 'log-odds (logarithme de la cote)',
  'The width of your range and the best single guess are measured the same way. The best guess is the middle of the range in log-odds, which is the middle in odds, not in percent. A range of 1% to 10% runs from odds of about 1 to 99 to odds of about 1 to 9; the middle is odds of about 1 to 30, which is 3.2%, the same factor (about 3.3) from each end. The middle in percent, 5.5%, would sit much closer to the 10% end.':
    'La largeur de ta fourchette et la meilleure estimation unique se mesurent de la même façon. La meilleure estimation est le milieu de la fourchette en log-odds, donc le milieu des cotes, pas des pourcentages. Une fourchette de 1 % à 10 % va d’une cote d’environ 1 contre 99 à environ 1 contre 9 ; le milieu est d’environ 1 contre 30, soit 3,2 %, avec le même facteur (environ 3,3) de chaque côté. Le milieu en pourcentage, 5,5 %, serait bien plus près de 10 %.',
  'Why a range and not one number?': 'Pourquoi une fourchette et pas un seul nombre ?',
  'Nearby chances feel the same, so a single number would claim more precision than anyone has. The range is the stretch where you could not tell which you preferred. A wide range is honest uncertainty, not a mistake; a narrow one means you were sure.':
    'Des probabilités proches donnent la même impression, un seul nombre prétendrait donc à une précision que personne n’a. La fourchette est l’intervalle où tu ne savais pas dire ce que tu préférais. Une fourchette large est une incertitude honnête, pas une erreur ; une étroite veut dire que tu étais sûr.',
  'Answers that do not fit together are not refused or corrected. They show up as extra width, and the pairs that contradict each other are listed so you can drop an answer you misclicked.':
    'Les réponses qui ne vont pas ensemble ne sont ni refusées ni corrigées. Elles élargissent la fourchette, et celles qui se contredisent sont listées, pour que tu puisses écarter une réponse donnée par erreur.',
  'Afterwards you can set a number of your own. It is kept next to what your answers implied, so the two can be compared, and it is the number “Bet on this” uses.':
    'Ensuite, tu peux fixer ton propre nombre. Il est gardé à côté de ce qu’indiquaient tes réponses, pour pouvoir comparer, et c’est lui qu’utilise « Parier dessus ».',
  'Why am I asked to name a stake?': 'Pourquoi dois-je indiquer une mise ?',
  'Only to make you take the questions seriously: pick an amount big enough that you would genuinely think before answering. The amount does not feed into any calculation, because the prize is the same in both options and so cancels out.':
    'Seulement pour que tu prennes les questions au sérieux : choisis un montant assez grand pour réfléchir vraiment avant de répondre. Le montant n’entre dans aucun calcul, car le prix est le même des deux côtés et ne change donc rien.',
}
export default calculator
