// Articles published with the site. Posts written in the admin panel are shown alongside these.
//
// Content uses a small Markdown subset (see components/blog/ArticleBody.tsx):
//   ## Heading, ### Subheading, - list, 1. list, > quote, **bold**,
//   [text](go:main-store?category=Adult Games) to open a shop page,
//   [text](article:slug) to open another article.
// `products` lists product ids shown under "Shop this story"; `video` takes a YouTube link.

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  createdAt: string;
  readTime: number;
  content: string;
  products?: string[];
  /** Shop category used to fill "Shop this story" when listed products are gone */
  shopCategory?: string;
  video?: string;
  image?: string;
  author?: string;
  /** References for health and factual claims, listed under the article */
  sources?: { label: string; url: string }[];
}

const P = {
  miniVibe: 'products:main:1765553757270',
  rabbit: 'products:main:1765548654833',
  annaGSpot: 'products:main:3',
  gSpot: 'products:main:1765549557756',
  jessiy: 'products:main:1765548890909',
  slipVibe: 'products:main:1765554899105',
  remoteGSpot: 'products:main:1765550227800',
  remoteDildo: 'products:main:1765549183609',
  wearablePanty: 'products:main:1765565329688',
  vibratingPanties: 'products:main:2',
  dualEgg: 'products:main:1765549042708',
  vibratingBeads: 'products:main:1765553473886',
  suckerRose: 'products:main:6',
  suckerLickerRose: 'products:main:1765553320390',
  tongueRose: 'products:main:1765553132950',
  roseDildo: 'products:main:1786609812227',
  lube: 'products:main:1765552566675',
  analRuby: 'products:main:1',
  plugSet: 'products:main:1765553620959',
  rosePlug: 'products:main:1765555160039',
  maleThreeInOne: 'products:main:4',
  maleOral: 'products:main:1765552751063',
  pocketToy: 'products:main:1786609965057',
  autoMasturbator: 'products:main:1786610095740',
  strapOn: 'products:main:1765564422324',
  siliconeDildo: 'products:main:1765687397945',
  bondageKit: 'products:main:1765565138744',
  fluffyCuffs: 'products:main:1765565794418',
  pillowCuffs: 'products:main:1765550000172',
  bdsmSet: 'products:main:1765554710609',
  doorSwing: 'products:main:1765687823746',
  truthOrDare: 'products:main:1765967186783',
  coupleMoments: 'products:main:1765967309430',
  dirtyMinds: 'products:main:1765967405823',
  doOrDrink: 'products:main:1765967488770',
  jenga: 'products:main:1765967599378',
  garterSet: 'products:lingerie:1765566361709',
  fishnets: 'products:lingerie:1767096249909',
  halterSet: 'products:lingerie:1765566302719',
  whiteBodysuit: 'products:lingerie:1796935502761',
  redBodysuit: 'products:lingerie:1796935666419',
  leopardSet: 'products:lingerie:1796884494872',
};

export const ARTICLE_CATEGORIES = [
  'Wellness',
  'Couples',
  'Product Guides',
  'Games & Play',
  'Lingerie & Style',
  'Education',
  'Gift Guides',
];

export const ARTICLES: Article[] = [
  {
    id: 'spice-up-your-relationship',
    title: '5 Ways to Spice Up Your Relationship',
    excerpt: 'Small surprises, new experiences and honest conversation. Five simple ways to bring back the spark and feel closer to your partner.',
    category: 'Couples',
    createdAt: '2025-01-10T10:00:00+03:00',
    readTime: 6,
    products: [P.coupleMoments, P.truthOrDare, P.redBodysuit, P.remoteGSpot],
    content: `Every relationship goes through seasons. In the beginning, everything feels new. Later, work, family and bills take over, and date nights quietly disappear. That's normal, and the good news is that the spark rarely disappears for good. It usually just needs a little attention.

Here are five simple ways to bring it back.

## 1. Surprise each other with small gestures

Big romantic gestures are lovely, but it's the small, regular ones that keep a relationship warm.

- Leave a note in their bag or send a voice note in the middle of the day.
- Bring home their favourite snack without being asked.
- Plan a surprise date, even if it's just chips and a walk.

The message behind every small surprise is the same: "I'm thinking about you."

## 2. Try something new together

Doing new things together releases the same excitement you felt when you first met. It doesn't have to be expensive:

- Take a dance class or cook a recipe from a different country.
- Visit a part of Kenya neither of you has explored.
- Play a couples' card game instead of watching TV.
- Explore something new in the bedroom, at a pace you're both comfortable with.

Need ideas? Try our [7 couple games for a night in](article:couple-games-night-in).

## 3. Talk openly about what you want

Many couples spend years together without ever really talking about their desires. Start gently:

1. Choose a relaxed moment, not the middle of an argument.
2. Share one thing you love about your intimate life before suggesting anything new.
3. Ask questions and really listen to the answers.
4. Agree that either of you can say "not for me" without hurt feelings.

A deck of conversation cards like **Couple Moments** can make the first conversation much easier. Read more in [how to talk to your partner about toys](article:talking-about-toys).

## 4. Protect your quality time

Quality time is the first thing to disappear when life gets busy, so protect it on purpose.

- Schedule a weekly date night, even at home.
- Put both phones in another room during dinner.
- Create small rituals: Sunday morning tea, an evening walk, a shared series.

Our guide to [planning a romantic night in on any budget](article:romantic-night-in-any-budget) has a step-by-step plan.

## 5. Explore sensual products together

Sometimes a little help goes a long way. Choosing something together, whether it's lingerie, a game or a toy for two, can:

- open up new conversations,
- add playfulness and anticipation,
- help you discover what you both enjoy.

Start small. **Lingerie** is an easy way to surprise your partner, and a **remote-control vibrator** turns an ordinary evening into a secret game for two. Browse together, and let each of you pick something.

## Final thoughts

Every relationship is different, and what works for one couple may not work for another. The secret is to keep trying, keep talking and keep laughing together.

> Every Sensual Kenya order ships in plain, discreet packaging. Browse the [couples' collection](go:main-store?category=Couples) or the [lingerie store](go:lingerie-store), or ask us anything on WhatsApp.`,
  },
  {
    id: 'december-gift-guide',
    title: 'The December Gift Guide: Thoughtful Gifts for Your Partner',
    excerpt: 'From cheeky card games to silky sets and toys made for two, here are gift ideas for every budget this festive season.',
    category: 'Gift Guides',
    createdAt: '2026-12-09T09:00:00+03:00',
    readTime: 5,
    products: [P.coupleMoments, P.redBodysuit, P.remoteGSpot, P.jenga, P.fluffyCuffs, P.suckerRose],
    content: `December is the month of end-year parties, family visits and long-awaited holidays. It is also the perfect time to surprise the person you love with a gift that is a little more personal than socks.

## Under KSh 1,000: small but memorable

Card games are the easiest way to start something new together. **Couple Moments Cards** and **Truth or Dare for Couples** are both under KSh 600 and turn an ordinary evening into a conversation you will remember. Add a bottle of good lube and you have a thoughtful stocking filler.

## KSh 1,000 to 3,000: a treat to unwrap

- **Lingerie** is a classic for a reason. Our bodysuits and sets come in at KSh 1,300 and photograph beautifully.
- **Soft fluffy cuffs** are a playful first step into something new, with no pressure.
- **Drunken Jenga** is perfect if you are hosting friends over the holidays.

## KSh 3,000 and above: the big gesture

The **Sucker Rose** has become one of our best sellers for a reason, and a **remote-control vibrator** makes date night far more interesting. If you want to go all out, pair a toy with lingerie and a game for a complete night in.

## A few gifting tips

1. Think about what your partner has mentioned, not what you want them to have.
2. Gift wrap matters. A handwritten note goes a long way.
3. If you are not sure, a game is a low-pressure way to open the conversation.

> Every order ships in plain, discreet packaging, so the surprise stays a surprise.

Browse the full [adult toys collection](go:main-store) or the [lingerie store](go:lingerie-store) to find the one.`,
  },
  {
    id: 'couple-games-night-in',
    title: '7 Couple Games for an Unforgettable Night In',
    excerpt: 'Swap the TV for a deck of cards. These games spark laughter, honest talk and a little bit of mischief.',
    category: 'Games & Play',
    createdAt: '2026-12-07T18:30:00+03:00',
    readTime: 6,
    products: [P.truthOrDare, P.coupleMoments, P.dirtyMinds, P.doOrDrink, P.jenga],
    shopCategory: 'Adult Games',
    content: `After a long week, it is easy to default to scrolling side by side on the couch. A game gives you a reason to put the phones down and actually play together.

## 1. Truth or Dare for Couples

The classic, made for two. Start with the easy cards and see where the night goes. The best rule: either of you can skip a card, no questions asked.

## 2. Couple Moments Cards

These are conversation starters about your relationship: favourite memories, dreams and things you have never asked each other. Great for new couples and those who have been together for years.

## 3. Dirty Minds

A guessing game full of clues that sound naughty but have innocent answers. Expect lots of laughing.

## 4. Do or Drink

Each card is a challenge. Do it, or take a sip. Works with juice just as well as with wine.

## 5. Drunken Jenga

Every block has a dare written on it. Pull a block, read the dare, and keep the tower standing.

## 6. The Compliment Round

No props needed. Take turns giving each other a specific compliment. The first one to repeat a compliment loses.

## 7. Build Your Own Dare Jar

Each of you writes five ideas on slips of paper, from "give a two-minute massage" to something more daring. Fold them, mix them and take turns.

## Keep it fun

Set the mood with low lights and music, agree that anyone can pass on a card, and do not take the scores too seriously.

Shop all our [adult games](go:main-store?category=Adult Games), or read [Truth or Dare questions that bring you closer](article:truth-or-dare-questions).`,
  },
  {
    id: 'rose-toys-explained',
    title: 'Rose Toys Explained: Why Everyone Is Talking About Them',
    excerpt: 'The rose-shaped toy went viral for a reason. Here is how it works and which version suits you.',
    category: 'Product Guides',
    createdAt: '2026-12-05T10:00:00+03:00',
    readTime: 5,
    products: [P.suckerRose, P.suckerLickerRose, P.tongueRose, P.roseDildo, P.rosePlug],
    content: `If you have spent any time on social media, you have probably seen the rose toy. It looks like a flower, fits in your palm and has developed a fan club of its own.

## How it works

Most rose toys use gentle **air-pulse suction** instead of direct vibration. The opening sits over the clitoris and creates rhythmic waves of pressure. Many people find this feels more natural and builds more intensely than a regular vibrator.

## Which rose is which?

- **Sucker Rose Suction Toy**: the original. Simple, discreet and a great first rose.
- **Sucker & Licker Rose**: suction on one end and a flicking tongue on the other, so you can switch sensations.
- **Tongue Rose**: a fluttering, licking motion for those who prefer movement over suction.
- **2 in 1 Rose Dildo**: a rose with an attached insertable vibrator, for those who want both at once.

## Tips for your first time

1. Start on the lowest setting. Suction toys feel stronger than you expect.
2. A little water-based lube around the opening improves the seal.
3. Experiment with angle and pressure. Small changes make a big difference.

## Caring for your rose

Wipe the opening after every use with warm water and mild soap, then dry it fully before storing. Never submerge it unless the product says it is waterproof. Read our full [toy cleaning guide](article:clean-and-store-your-toys).

The rose is pretty enough to leave on a shelf, but we would still suggest the drawer. Explore all [vibrators](go:main-store?category=Vibrators).`,
  },
  {
    id: 'discreet-shopping-in-kenya',
    title: 'Discreet Shopping in Kenya: How Packaging, Delivery and Payment Work',
    excerpt: 'Plain parcels, countrywide delivery and M-Pesa payment. Everything you need to know before you order.',
    category: 'Education',
    createdAt: '2026-12-03T11:15:00+03:00',
    readTime: 4,
    products: [P.lube, P.miniVibe, P.coupleMoments],
    content: `Privacy is one of the first things customers ask us about, and it should be. Here is exactly what happens when you order from Sensual Kenya.

## Plain, discreet packaging

Every order is packed in plain packaging with no product names, pictures or logos that give away what is inside. The person handing it over will not know what you bought.

## Delivery options

- **Nairobi riders:** usually within 1 to 2 business days, depending on your area.
- **Countrywide:** delivery is guaranteed countrywide at a cost.
- **Pick up:** collect your order from us at **Dynamic Mall, 5th Floor, ML212 (Kikwetu)** in Nairobi CBD.

## Paying with M-Pesa

Pay through M-Pesa **Pochi la Biashara or Send Money to 0718880567**. Once you send your order details on WhatsApp, we confirm your payment and get it on its way.

## Ordering in three steps

1. Add your items to the cart and choose your delivery area.
2. Tap **Complete Order via WhatsApp** to send us your order.
3. Pay via M-Pesa and we will confirm your delivery time.

## Your questions stay private

Ask us anything on WhatsApp. Our team answers questions without judgement, whether it is your first order or your fiftieth.

> You are all welcome. Start with the [adult toys collection](go:main-store) or the [lingerie store](go:lingerie-store).`,
  },
  {
    id: 'first-vibrator-guide',
    title: 'Your First Vibrator: A Friendly Beginner\'s Guide',
    excerpt: 'Bullet, rabbit or G-spot? A no-pressure guide to choosing and using your very first vibrator.',
    category: 'Product Guides',
    createdAt: '2026-12-01T09:30:00+03:00',
    readTime: 6,
    products: [P.miniVibe, P.rabbit, P.annaGSpot, P.lube],
    shopCategory: 'Vibrators',
    content: `Buying your first vibrator can feel like a big step, but it does not have to be complicated. Here is how to pick one you will actually enjoy.

## Start with what you already know

Think about what feels good to you now. If you mostly enjoy external touch, start with a toy designed for the clitoris. If you are curious about internal sensations, a G-spot or rabbit style may suit you better.

## The main types

- **Mini or bullet vibrators**: small, quiet and easy to travel with. A great first toy.
- **Rabbit vibrators**: an insertable shaft plus an external arm, so you get both sensations at once.
- **G-spot vibrators**: curved to reach the front wall of the vagina.
- **Suction (rose) toys**: air-pulse stimulation instead of vibration. See [rose toys explained](article:rose-toys-explained).

## What to look for

1. **Body-safe materials** like silicone, which are non-porous and easy to clean.
2. **Rechargeable** toys save money on batteries.
3. **Several speeds** so you can start low and build up.

## Using it for the first time

Take your time. Start on the lowest setting over clothing or a towel if that feels more comfortable. Use plenty of **water-based lube**, which works with every toy material. There is no right or wrong way to enjoy it.

## Look after it

Clean your toy before the first use and after every use, then store it somewhere dry. Our [cleaning guide](article:clean-and-store-your-toys) has the details.

Explore the full range of [vibrators](go:main-store?category=Vibrators).`,
  },
  {
    id: 'romantic-night-in-any-budget',
    video: 'https://www.youtube.com/watch?v=sa0RUmGTCYY',
    title: 'How to Plan a Romantic Night In on Any Budget',
    excerpt: 'Dinner, mood lighting and a little something extra. A step-by-step plan that works whether you spend KSh 500 or 5,000.',
    category: 'Couples',
    createdAt: '2026-11-29T19:00:00+03:00',
    readTime: 5,
    products: [P.coupleMoments, P.halterSet, P.lube, P.fluffyCuffs],
    content: `Some of the best dates never leave the house. With a little planning, your living room can feel more special than any restaurant.

## Set the scene

- Clear the clutter. A tidy space instantly feels more relaxed.
- Swap bright lights for lamps, fairy lights or candles.
- Make a playlist in advance so nobody has to reach for a phone.

## Cook together, or order in

Cooking together is a date in itself. If neither of you wants to cook, order your favourite meal and plate it properly. The effort is in the presentation.

## Add something new

Pick one thing you have not done before:

1. A **card game** like Couple Moments to get you talking.
2. A **massage** with warm oil and no time limit.
3. **Lingerie** chosen to surprise your partner.
4. A playful accessory like **fluffy cuffs**, if you have talked about it.

## Budget ideas

- **Around KSh 500:** a card game, candles and a home-cooked meal.
- **Around KSh 2,000:** add lingerie or a pair of fluffy cuffs.
- **KSh 5,000 and above:** add a toy you will both enjoy, like a remote-control vibrator.

## Keep the phones away

The most romantic thing you can give each other is undivided attention. Put both phones in another room for the night.

Looking for ideas? Try our [7 couple games](article:couple-games-night-in) or browse [couples' favourites](go:main-store?category=Couples).`,
  },
  {
    id: 'lingerie-confidence',
    title: 'Choosing Lingerie That Makes You Feel Confident',
    excerpt: 'Forget the "perfect body" myth. The right lingerie is about how it makes you feel, and here is how to find it.',
    category: 'Lingerie & Style',
    createdAt: '2026-11-27T12:00:00+03:00',
    readTime: 4,
    products: [P.redBodysuit, P.whiteBodysuit, P.leopardSet, P.garterSet],
    content: `Lingerie is not about looking like a model. It is about feeling good in your own skin, whether anyone else sees it or not.

## Dress for yourself first

The best lingerie makes you stand a little taller. Think about the colours you love and the styles that feel exciting rather than uncomfortable.

## Pick a style that suits your mood

- **Bodysuits** are flattering, smooth and can even be worn under a blazer.
- **Garter sets** feel glamorous and are perfect for special occasions.
- **Lace** is soft and romantic; **mesh** feels bold and modern.
- **Animal print** is playful and confident.

## Colour makes a statement

Red is passionate and bold. White feels fresh and romantic. Black is timeless. Leopard print says you are having fun with it.

## Comfort matters

If you are constantly adjusting a strap, you will not feel confident. Choose your usual size, check the stretch in the fabric and make sure nothing digs in. Read our [online sizing tips](article:lingerie-sizing-online).

## Make it a ritual

Put on lingerie for a night in, a special date or simply a Tuesday. Confidence is a habit.

Browse the full [lingerie collection](go:lingerie-store).`,
  },
  {
    id: 'grown-up-game-night',
    title: 'Game Night, Grown-Up Edition: Hosting Friends With Party Games',
    excerpt: 'Planning a get-together? These adult party games keep the energy up and the laughs coming.',
    category: 'Games & Play',
    createdAt: '2026-11-25T17:45:00+03:00',
    readTime: 4,
    products: [P.jenga, P.doOrDrink, P.dirtyMinds, P.truthOrDare],
    shopCategory: 'Adult Games',
    content: `The festive season is full of get-togethers. If you are hosting, a good party game breaks the ice faster than anything else.

## The crowd favourites

- **Drunken Jenga**: every block has a dare. Simple, loud and perfect for groups.
- **Do or Drink**: read the card, do the challenge or take a sip.
- **Dirty Minds**: clues that sound rude but are not. Everyone ends up laughing.

## Hosting tips

1. **Know your crowd.** Choose cards that suit the group, and remove any that might make people uncomfortable.
2. **Offer non-alcoholic options.** Juice, soda or mocktails work just as well for "drink" games.
3. **Set a pass rule.** Anyone can skip a card at any time, no questions asked.
4. **Keep snacks nearby.** Games are always better with food.

## Drink responsibly

Look after your guests. Keep water available, never pressure anyone to drink, and make sure everyone has a safe way home.

## Make it a tradition

Pick one night a month for game night. Rotate hosts and let each host choose a new game.

See all our [adult games](go:main-store?category=Adult Games).`,
  },
  {
    id: 'lube-101',
    sources: [
      { label: 'CDC: Condom use, an overview', url: 'https://www.cdc.gov/condom-use/index.html' },
      { label: 'NHS: Condoms', url: 'https://www.nhs.uk/contraception/methods-of-contraception/condoms/' },
    ],
    title: 'Lube 101: Water, Silicone or Oil?',
    excerpt: 'Lube makes almost everything better. Here is how to choose the right type for your body, your toys and your condoms.',
    category: 'Education',
    createdAt: '2026-11-23T10:30:00+03:00',
    readTime: 5,
    products: [P.lube, P.miniVibe, P.plugSet],
    content: `If there is one product we recommend to everyone, it is lube. It makes intimacy more comfortable, protects delicate skin and helps toys glide.

## Water-based lube

- Works with **every toy material** and with **latex condoms**.
- Easy to wash off and does not stain sheets.
- Can dry out over time, so reapply as needed.

This is the best all-round choice and the one we recommend for beginners.

## Silicone-based lube

- Lasts much longer and is great in the shower.
- Safe with latex condoms.
- **Check your toy's care instructions first**: many makers advise against silicone lube on silicone toys.

## Oil-based lube

- Rich and long-lasting, often used for massage.
- **Never use with latex condoms**: oil weakens latex and can cause it to break.
- Can be harder to wash off and may stain fabric.

## Quick guide

1. Using condoms? Choose water-based or silicone-based.
2. Using silicone toys? Choose water-based.
3. Planning anal play? Use plenty of lube, and reapply often. See our [anal play basics](article:anal-play-basics).

## A note on sensitivity

If you have sensitive skin, look for simple formulas and do a small patch test first. Stop using any product that stings or irritates.

Shop [lubes](go:main-store?category=Lubes) and the full [adult toys collection](go:main-store).`,
  },
  {
    id: 'remote-control-date-night',
    title: 'Remote-Control Toys: Playful Ideas for Date Night',
    excerpt: 'Hand your partner the remote and turn an ordinary evening into a secret game for two.',
    category: 'Couples',
    createdAt: '2026-11-21T20:00:00+03:00',
    readTime: 4,
    products: [P.remoteGSpot, P.wearablePanty, P.vibratingPanties, P.remoteDildo],
    content: `Remote-control toys add a thrilling sense of anticipation. One of you wears the toy, the other holds the remote, and only the two of you know.

## How they work

Wearable toys sit comfortably inside underwear or inside the body. A small wireless remote controls the speed and pattern, usually from a few metres away.

## Ideas to try

1. **Dinner at home:** pass the remote back and forth between courses.
2. **Movie night:** the remote holder chooses when the "intermission" happens.
3. **Getting ready:** hand over the remote while you get dressed to go out.
4. **Role swap:** take turns being in control.

## Ground rules

- **Talk first.** Agree what is fun and what is off-limits.
- **Agree on a signal** that means "stop" or "slow down".
- **Keep it private.** Choose settings where only you two are involved.

## Which toy to choose

- **Wearable panty vibrators** are discreet and easy for beginners.
- **Remote G-spot vibrators** offer internal stimulation.
- **Remote-controlled dildos** suit couples who already enjoy toys together.

Charge the toy fully beforehand and use water-based lube for comfort.

For couples who are apart, see [long-distance love](article:long-distance-love). Browse [vibrators](go:main-store?category=Vibrators).`,
  },
  {
    id: 'sexual-health-checklist',
    video: 'https://www.youtube.com/watch?v=vww9rk1USss',
    sources: [
      { label: 'CDC: Condom use, an overview', url: 'https://www.cdc.gov/condom-use/index.html' },
      { label: 'NHS: Condoms', url: 'https://www.nhs.uk/contraception/methods-of-contraception/condoms/' },
      { label: 'Planned Parenthood: Masturbation (cleaning and sharing sex toys)', url: 'https://www.plannedparenthood.org/learn/sex-pleasure-and-sexual-dysfunction/masturbation' },
      { label: 'UNAIDS (2017): Kenya launches HIV self-testing', url: 'https://www.unaids.org/en/resources/presscentre/featurestories/2017/may/20170505_kenya' },
      { label: 'NASCOP: Kenya HIV Testing Services manual', url: 'https://www.prepwatch.org/wp-content/uploads/2023/04/Kenya-HTS-Manual.pdf' },
    ],
    title: 'Your Sexual Health Checklist: Condoms, Testing and Honest Talk',
    excerpt: 'Taking care of your sexual health is part of enjoying it. A simple checklist you can actually follow.',
    category: 'Wellness',
    createdAt: '2026-11-19T09:00:00+03:00',
    readTime: 5,
    products: [P.lube],
    content: `Good sex and good health go together. Looking after yourself means you can relax and enjoy intimacy without worry.

## 1. Use condoms with new or non-exclusive partners

Condoms are one of the most effective ways to reduce the risk of sexually transmitted infections and unplanned pregnancy. Store them away from heat, check the expiry date and use a new one every time.

## 2. Pair condoms with the right lube

Use **water-based or silicone-based lube** with latex condoms. Oil-based products can weaken latex. Read our [Lube 101 guide](article:lube-101).

## 3. Get tested regularly

Regular testing is a normal part of adult life. HIV testing is offered at public and private health facilities across Kenya, and HIV self-test kits are sold in pharmacies. A positive self-test must be confirmed at a health facility. Clinics can also advise on testing for other infections. Going together with a new partner is a great way to build trust.

## 4. Share toys safely

If you share toys, use a condom on them and change it between partners, or clean them thoroughly between uses.

## 5. Talk openly

Talk with partners about testing, protection and boundaries before things get heated. It is far less awkward than people expect.

## 6. Listen to your body

See a doctor if you notice unusual discharge, sores, pain, itching or bleeding. These are common and treatable, and the sooner you go, the better.`,
  },
  {
    id: 'toys-for-him',
    title: 'Toys for Him: A Guide to Male Pleasure Products',
    excerpt: 'Toys are not just for women. Here is a straightforward guide to the options for men.',
    category: 'Product Guides',
    createdAt: '2026-11-17T13:00:00+03:00',
    readTime: 5,
    products: [P.maleThreeInOne, P.maleOral, P.pocketToy, P.autoMasturbator],
    shopCategory: 'Male Toys',
    content: `For a long time, toys were marketed almost entirely to women. Today there is a great range designed for men, and more men are discovering them.

## Why try a toy?

- New sensations that are different from your hand.
- Help with stamina and learning your own responses.
- Something to share with a partner.

## The main types

- **Pocket toys (strokers):** soft, textured sleeves you use by hand. Simple and discreet.
- **Oral-style toys:** designed to imitate the feel of oral sex.
- **Automatic masturbators:** motorised toys that do the work for you, with different speeds and patterns.
- **Multi-function toys:** combine several textures or features in one.

## Getting the most out of it

1. Use plenty of **water-based lube**. Most sleeves need it.
2. Warm the toy in warm water first for a more realistic feel.
3. Start slowly and explore different speeds and grips.

## Cleaning is essential

Sleeves can trap moisture. Rinse with warm water and mild soap after every use, turn inside out if possible, and let it **dry completely** before storing. See our [cleaning guide](article:clean-and-store-your-toys).

## Talking to your partner

Toys can be a fun part of play together, not a replacement. Read [how to talk to your partner about toys](article:talking-about-toys).

Browse [toys for men](go:main-store?category=Male Toys).`,
  },
  {
    id: 'truth-or-dare-questions',
    title: 'Truth or Dare for Couples: Questions That Bring You Closer',
    excerpt: 'Sweet, funny and a little spicy. Use these prompts to get to know each other all over again.',
    category: 'Couples',
    createdAt: '2026-11-15T19:30:00+03:00',
    readTime: 4,
    products: [P.truthOrDare, P.coupleMoments, P.dirtyMinds],
    shopCategory: 'Adult Games',
    content: `Truth or Dare is not just for teenagers. Played as a couple, it is one of the easiest ways to learn something new about each other.

## Sweet truths

- What was your first impression of me?
- What is a small thing I do that makes your day?
- Which memory of us do you replay the most?

## Funny truths

- What is the most embarrassing thing you have done to impress someone?
- Which of my habits secretly annoys you?
- If we swapped lives for a day, what would you do first?

## Spicy truths

- What is something you have always wanted to try together?
- Where is the most unusual place you have wanted to kiss me?
- What outfit of mine do you like most?

## Dares to try

1. Give a 3-minute shoulder massage.
2. Slow dance to the next song that plays.
3. Whisper a compliment in your partner's ear.
4. Let your partner choose your outfit for tomorrow.

## House rules

Either of you can pass on any question or dare. The aim is connection and laughter, not pressure.

Want ready-made cards? Try **Truth or Dare for Couples** and more [adult games](go:main-store?category=Adult Games).`,
  },
  {
    id: 'clean-and-store-your-toys',
    sources: [
      { label: 'Planned Parenthood: Masturbation (cleaning and sharing sex toys)', url: 'https://www.plannedparenthood.org/learn/sex-pleasure-and-sexual-dysfunction/masturbation' },
    ],
    title: 'How to Clean and Store Your Toys the Right Way',
    excerpt: 'Clean toys are safe toys. A simple routine that keeps your collection hygienic and lasting longer.',
    category: 'Wellness',
    createdAt: '2026-11-13T10:00:00+03:00',
    readTime: 4,
    products: [P.lube, P.suckerRose, P.miniVibe],
    content: `Cleaning your toys protects your health and helps them last. It only takes a minute.

## Before the first use

Wash every new toy before using it. You do not know where it has been between the factory and your drawer.

## Everyday cleaning

1. **Unplug or switch off** rechargeable toys.
2. Wash with **warm water and mild, unscented soap**.
3. Pay attention to grooves, textures and openings.
4. Rinse well and **pat dry** with a clean towel.
5. Let it **air dry completely** before storing.

## Check before you rinse

Not every toy is waterproof. If it is only "splash-proof", wipe it with a damp cloth instead of running it under the tap. Keep charging ports dry.

## Special cases

- **Suction toys:** clean the opening and inner chamber carefully.
- **Sleeves and strokers:** turn inside out if possible and dry thoroughly.
- **Anal toys:** clean immediately after use and never move a toy from anal to vaginal use without washing it first.

## Storing your toys

- Keep each toy in its own pouch or box so materials do not react with each other.
- Store somewhere cool, dry and away from direct sunlight.
- Charge toys every few months, even if you have not used them.

## When to replace

Replace any toy with cracks, tears, a sticky surface or a smell that does not wash out.

Shop [lubes](go:main-store?category=Lubes) and the [adult toys collection](go:main-store).`,
  },
  {
    id: 'beginners-guide-to-bondage',
    video: 'https://www.youtube.com/watch?v=QTSDIilyA2I',
    title: 'A Beginner\'s Guide to Bondage: Trust, Consent and Soft Cuffs',
    excerpt: 'Curious about light restraint? Start here: how to talk about it, what to buy first and how to keep it safe.',
    category: 'Education',
    createdAt: '2026-11-11T21:00:00+03:00',
    readTime: 6,
    products: [P.fluffyCuffs, P.pillowCuffs, P.bondageKit, P.bdsmSet, P.doorSwing],
    content: `Light bondage is one of the most common fantasies, and it can be a deeply trusting experience when you take it slowly.

## Start with a conversation

Talk outside the bedroom first. Share what excites you, what you are curious about and what is a firm no. There is no wrong answer, and either of you can change your mind at any time.

## Consent is ongoing

Agreeing to try something once does not mean agreeing to everything, every time. Check in often.

## Choose a safe word

Pick a word that would never come up by accident, like "pineapple". Many couples also use a traffic-light system:

- **Green:** all good, keep going.
- **Yellow:** slow down or check in.
- **Red:** stop completely.

Read more in [safe words and aftercare](article:safe-words-and-aftercare).

## What to buy first

- **Soft fluffy cuffs** are comfortable and easy to release.
- **Cuffs with a neck pillow** add comfort for longer play.
- A **starter bondage kit** gives you several pieces to explore.
- A **door swing** is for couples who are ready for something more adventurous.

## Safety basics

1. Never leave a restrained partner alone.
2. Check hands and feet for tingling, numbness or cold skin.
3. Keep restraints loose enough to fit two fingers underneath.
4. Avoid anything around the neck.

Explore our [BDSM kits](go:main-store?category=BDSM KITS).`,
  },
  {
    id: 'kegel-exercises-pelvic-floor',
    video: 'https://www.youtube.com/watch?v=JFJtUtKQCuM',
    sources: [
      { label: 'North Tees and Hartlepool NHS: Pelvic floor exercises for women', url: 'https://www.nth.nhs.uk/resources/pelvic-floor-exercises-for-women/' },
      { label: 'North Tees and Hartlepool NHS: Pelvic floor exercises for men', url: 'https://www.nth.nhs.uk/resources/pelvic-floor-exercises-for-men/' },
    ],
    title: 'Kegel Exercises: Why Your Pelvic Floor Matters',
    excerpt: 'Strong pelvic floor muscles support bladder control, recovery after childbirth and stronger sensations.',
    category: 'Wellness',
    createdAt: '2026-11-09T08:30:00+03:00',
    readTime: 5,
    products: [P.dualEgg, P.lube],
    content: `Your pelvic floor is a group of muscles that supports your bladder, bowel and reproductive organs. Like any muscles, they can be trained.

## Why it matters

Strengthening the pelvic floor may help with:

- Bladder control, especially when coughing or laughing.
- Recovery after pregnancy and childbirth.
- Some people also notice stronger sensations during intimacy.

## Finding the right muscles

Imagine you are trying to stop yourself from passing wind and from passing urine at the same time. The squeeze and lift you feel is your pelvic floor. Do not practise by stopping your urine flow regularly, as this can affect your bladder.

## A simple routine

1. Squeeze and lift for **3 to 5 seconds**.
2. Relax fully for the same amount of time.
3. Repeat **10 times**, three times a day.
4. Gradually build up to holding for 10 seconds.

Breathe normally and keep your stomach, thighs and bottom relaxed.

## Can toys help?

Some people use weighted balls or egg-shaped toys to give their muscles something to hold. Start with short sessions, use water-based lube and stop if you feel any pain.

## When to see a professional

If you have pain, heaviness, or bladder leaks that do not improve, speak to a doctor or a pelvic health physiotherapist.`,
  },
  {
    id: 'lingerie-sizing-online',
    title: 'Lingerie Sizing Tips for Shopping Online',
    excerpt: 'Ordering lingerie without trying it on? These tips help you get the fit right first time.',
    category: 'Lingerie & Style',
    createdAt: '2026-11-07T14:00:00+03:00',
    readTime: 4,
    products: [P.garterSet, P.halterSet, P.whiteBodysuit, P.fishnets],
    content: `Buying lingerie online is convenient and private, but fit can feel like guesswork. It does not have to be.

## Know your measurements

You need a soft tape measure and two minutes:

- **Bust:** around the fullest part of your chest.
- **Underbust:** directly under the bust, snug but comfortable.
- **Waist:** the narrowest part of your torso.
- **Hips:** the widest part of your hips and bottom.

## Read the fabric

- **Stretch lace and mesh** are forgiving and fit a wider range of sizes.
- **Satin and non-stretch fabrics** need a more exact fit.
- **Bodysuits** need enough length in the torso, so check the description.

## Between sizes?

- For stretchy sets, choose your usual size.
- For structured pieces, size up for comfort.
- For hosiery, check the height and weight guide where available.

## Ask us

Not sure? Send us a WhatsApp message with your usual size and the item you like, and we will help you choose.

## Care tips

Hand wash in cool water with gentle soap, never wring, and dry flat away from direct sun. Lace lasts much longer this way.

Shop the full [lingerie collection](go:lingerie-store), or read about [choosing lingerie that makes you feel confident](article:lingerie-confidence).`,
  },
  {
    id: 'talking-about-toys',
    video: 'https://www.youtube.com/watch?v=lon25Nc1Vx8',
    title: 'How to Talk to Your Partner About Toys',
    excerpt: 'Worried your partner will feel replaced? Here is how to bring it up so it feels exciting, not threatening.',
    category: 'Couples',
    createdAt: '2026-11-05T20:15:00+03:00',
    readTime: 5,
    products: [P.rabbit, P.remoteGSpot, P.coupleMoments],
    content: `Many people want to introduce toys into their relationship but are not sure how to bring it up. The good news: most partners are more curious than you think.

## Pick the right moment

Avoid bringing it up in the middle of an argument or right after intimacy. A relaxed moment, like a walk or a quiet evening, works best.

## Lead with "us"

Frame it as something to explore together: "I have been curious about trying something new with you" feels very different from "something is missing".

## Reassure them

A common worry is "Am I not enough?" Make it clear that a toy is an addition, not a replacement. It is about adding fun, not fixing a problem.

## Browse together

Look through the [adult toys collection](go:main-store) side by side. Let each of you pick something you are curious about. Choosing together makes it a shared adventure.

## Start small

1. A small vibrator or a couples' card game is an easy first step.
2. Agree that either of you can pause or stop at any time.
3. Laugh about it. Awkward moments are part of the fun.

## Keep talking afterwards

Talk about what you enjoyed and what you would change. Open communication is the best thing a toy can bring to a relationship.

Need an icebreaker? Try [Truth or Dare questions for couples](article:truth-or-dare-questions).`,
  },
  {
    id: 'anal-play-basics',
    sources: [
      { label: 'Cleveland Clinic: Anal sex safety', url: 'https://health.clevelandclinic.org/anal-sex-safety' },
      { label: 'Planned Parenthood: Masturbation (cleaning and sharing sex toys)', url: 'https://www.plannedparenthood.org/learn/sex-pleasure-and-sexual-dysfunction/masturbation' },
    ],
    title: 'Anal Play Basics: Comfort, Patience and the Right Plug',
    excerpt: 'Curious but cautious? A clear, judgement-free guide to exploring anal play comfortably and safely.',
    category: 'Education',
    createdAt: '2026-11-03T21:30:00+03:00',
    readTime: 6,
    products: [P.plugSet, P.analRuby, P.rosePlug, P.lube],
    shopCategory: 'Butt Plugs',
    content: `Anal play is popular with people of every gender and orientation. Done slowly and with care, it can be very pleasurable.

## The three golden rules

1. **Lube, lube, lube.** The anus does not produce its own lubrication. Use plenty and reapply often.
2. **Go slowly.** Relaxation is everything. Never force anything.
3. **Flared base only.** Only use toys with a wide, flared base, so nothing can slip inside.

## Choosing your first plug

- Start with the **smallest size**. A set with graduated sizes, like the **3 in 1 Anal Plugs**, lets you progress at your own pace.
- Smooth, body-safe materials are easier to clean.
- Jewelled plugs, like the **Anal Ruby**, add a playful look.

## Getting started

- Take a warm shower first to relax.
- Start with external touch and a lubricated finger.
- Breathe deeply and push out gently as you insert.
- Stop if you feel sharp pain. Discomfort means slow down; pain means stop.

## Hygiene

Wash toys immediately after use. **Never move a toy from anal to vaginal use** without washing it thoroughly first, as this can cause infections. Using a condom on the toy makes clean-up easier.

## Which lube?

A thicker water-based lube is ideal for beginners. Read [Lube 101](article:lube-101) for more.

Browse [butt plugs](go:main-store?category=Butt Plugs).`,
  },
  {
    id: 'pleasure-and-self-care',
    sources: [
      { label: 'Planned Parenthood: Masturbation', url: 'https://www.plannedparenthood.org/learn/sex-pleasure-and-sexual-dysfunction/masturbation' },
    ],
    title: 'Pleasure Is Self-Care: Why Solo Time Is Healthy',
    excerpt: 'Getting to know your own body is good for your mood, your sleep and your relationships.',
    category: 'Wellness',
    createdAt: '2026-11-01T09:45:00+03:00',
    readTime: 4,
    products: [P.miniVibe, P.slipVibe, P.jessiy, P.suckerRose],
    content: `Self-pleasure is a normal and healthy part of life, whether you are single or in a relationship.

## The benefits

- **Stress relief:** health organisations note that it can help reduce stress.
- **Relaxation:** some people find it easier to fall asleep afterwards, although research on this is limited.
- **Body confidence:** knowing what you enjoy makes it easier to tell a partner.

## Make it a ritual

Treat solo time like any other self-care routine:

1. Choose a time when you will not be interrupted.
2. Set the mood with a bath, music or dim lights.
3. Take your time and explore without a goal.

## Explore with a toy

Toys can introduce sensations that are hard to achieve by hand. A **mini vibrator** is a great place to start, while a **suction toy** offers something completely different. Our [first vibrator guide](article:first-vibrator-guide) can help you choose.

## Let go of guilt

Many of us grew up hearing that pleasure is something to hide. It is not. Caring for your body includes enjoying it.

Explore [vibrators](go:main-store?category=Vibrators).`,
  },
  {
    id: 'long-distance-love',
    title: 'Long-Distance Love: Staying Close When You Are Apart',
    excerpt: 'Different towns or different countries? Ideas to keep the spark alive across the miles.',
    category: 'Couples',
    createdAt: '2026-10-30T19:00:00+03:00',
    readTime: 5,
    products: [P.coupleMoments, P.wearablePanty, P.whiteBodysuit],
    content: `Whether one of you works in Mombasa and the other in Nairobi, or you are separated by an ocean, distance does not have to mean disconnection.

## Schedule real time together

Plan video dates in the diary like you would plan a dinner out. Dress up, cook the same meal and eat "together".

## Play games over video

Card games work brilliantly on video calls. Take turns drawing from **Couple Moments Cards** and answering the questions.

## Send something physical

A parcel arriving at the door is a lovely surprise. Lingerie, a card game or a handwritten letter all say "I am thinking of you". All our orders are packed discreetly, and we deliver countrywide at a cost.

## Keep it flirty

- Send good-morning voice notes.
- Share a photo of the outfit you would wear on your next date.
- Plan your reunion in detail together.

## Look after the relationship

1. Agree how often you will talk, so nobody feels neglected.
2. Talk about the future and when the distance will end.
3. Be honest about feelings of jealousy or loneliness before they grow.

## Count down to the reunion

Plan something special for when you see each other again. Our [romantic night in guide](article:romantic-night-in-any-budget) has ideas.

Browse [couples' favourites](go:main-store?category=Couples).`,
  },
  {
    id: 'strap-ons-101',
    title: 'Strap-Ons 101: A Guide for Curious Couples',
    excerpt: 'Strap-ons are for every kind of couple. Here is how they work and how to get started comfortably.',
    category: 'Product Guides',
    createdAt: '2026-10-28T20:30:00+03:00',
    readTime: 5,
    products: [P.strapOn, P.siliconeDildo, P.lube],
    content: `Strap-ons are worn with a harness, allowing the wearer to use a dildo hands-free. They are enjoyed by couples of every gender and orientation.

## How they work

A harness sits around the hips like underwear, with a ring at the front that holds a dildo. Most harnesses are adjustable to fit different body sizes.

## Choosing your first strap-on

- Start with a **smaller, smooth dildo**, as size feels different when it is worn.
- Choose an **adjustable harness** for a secure fit.
- **Body-safe silicone** is easy to clean and comfortable.

## Getting comfortable

1. Try the harness on alone first so you know how it fits and moves.
2. Use plenty of **water-based lube**.
3. Start slowly. Controlling movement with your hips takes some practice.
4. Talk throughout, and agree on a signal to pause.

## Role play and connection

Wearing a strap-on can be empowering and playful. It is also a great way to swap roles and see things from your partner's point of view.

## Cleaning

Remove the dildo from the harness and wash both. Most harnesses can be hand-washed in warm, soapy water and left to air dry. See our [cleaning guide](article:clean-and-store-your-toys).

Explore [dildos](go:main-store?category=Dildos).`,
  },
  {
    id: 'dryness-what-helps',
    video: 'https://www.youtube.com/watch?v=kjMnU7lAkpQ',
    sources: [
      { label: 'NHS: Vaginal dryness', url: 'https://www.nhs.uk/symptoms/vaginal-dryness/' },
    ],
    title: 'Vaginal Dryness: What Helps and When to See a Doctor',
    excerpt: 'Dryness is common at every age. Here are the usual causes, what helps and when to get checked.',
    category: 'Wellness',
    createdAt: '2026-10-26T09:15:00+03:00',
    readTime: 4,
    products: [P.lube],
    content: `Vaginal dryness is very common and nothing to be embarrassed about. It can happen at any age and for many reasons.

## Common causes

- Hormonal changes, including during breastfeeding and menopause.
- Some medicines, including hormonal contraceptives and antidepressants.
- Stress, tiredness or not enough time to warm up.
- Perfumed soaps, washes or douching around the vagina.

## What can help

1. **Take more time.** Arousal increases natural lubrication. Slow down and enjoy foreplay.
2. **Use lube.** A good water-based lube makes intimacy more comfortable immediately.
3. **Choose gentle products.** Wash the outside only with water or mild, unscented soap.
4. **Stay hydrated** and look after your general health.

## Lube is not a sign of a problem

Many people use lube every time simply because it feels better. Read our [Lube 101](article:lube-101) guide to choose the right one.

## When to see a doctor

See a doctor if dryness is persistent, painful, causes bleeding, or comes with itching, unusual discharge or a burning feeling. Treatments are available and effective.

Shop [lubes](go:main-store?category=Lubes).`,
  },
  {
    id: 'safe-words-and-aftercare',
    title: 'Safe Words and Aftercare: The Heart of Adventurous Play',
    excerpt: 'Exploring kink is about trust. Safe words keep play fun, and aftercare keeps you connected.',
    category: 'Education',
    createdAt: '2026-10-24T21:00:00+03:00',
    readTime: 5,
    products: [P.bdsmSet, P.fluffyCuffs, P.bondageKit],
    content: `When couples explore restraint, role play or more intense sensations, two things matter more than any accessory: a safe word and aftercare.

## Why a safe word?

In role play, "no" or "stop" might be part of the game. A safe word removes any confusion. When it is said, everything stops immediately, no questions asked.

## Choosing one

- Pick a word that would never come up naturally, like "mango" or "red".
- Make sure both partners remember it.
- If speaking is difficult, agree a **non-verbal signal**, like tapping three times or dropping an object.

## The traffic-light system

- **Green:** keep going.
- **Yellow:** slow down, ease off or check in.
- **Red:** stop completely.

## What is aftercare?

Aftercare is the time you spend looking after each other once play ends. Intense experiences can leave people feeling emotional, tired or vulnerable.

## Aftercare ideas

1. Cuddle, hold each other and talk softly.
2. Offer water and a snack.
3. Wrap up in a blanket.
4. Talk about what you enjoyed and anything you would change.
5. Check in again the next day.

## It builds trust

Couples who use safe words and aftercare often feel more connected, because they know they can rely on each other.

New to this? Start with [a beginner's guide to bondage](article:beginners-guide-to-bondage). Explore [BDSM kits](go:main-store?category=BDSM KITS).`,
  },
  {
    id: 'lingerie-glossary',
    title: 'Bodysuits, Garters and Teddies: A Quick Lingerie Glossary',
    excerpt: 'Not sure what a teddy is or how a garter belt works? Your quick guide to lingerie terms.',
    category: 'Lingerie & Style',
    createdAt: '2026-10-22T12:30:00+03:00',
    readTime: 4,
    products: [P.leopardSet, P.redBodysuit, P.garterSet, P.fishnets],
    content: `Lingerie comes with its own vocabulary. Here is what the most common terms mean, so you know exactly what you are buying.

## Bodysuit

A one-piece garment that covers the torso, like a swimsuit. It can be lace, mesh or satin, and often fastens at the bottom.

## Teddy

Similar to a bodysuit but usually looser and more delicate, designed purely as lingerie.

## Babydoll

A short, flowing nightgown that falls from under the bust, often paired with matching panties.

## Garter belt

A band worn around the waist with clips (garters) that hold up stockings. Some sets come with garters built in.

## Harness detail

Straps that create a cage-like pattern over the body. Bold and eye-catching.

## Hosiery

The general word for tights, stockings and pantyhose, including **fishnets**.

## Lace-top stockings

Stockings with a decorative lace band at the top, often worn with a garter belt.

## Sheer and mesh

See-through fabrics. Sheer is soft and fine, while mesh has a more visible net texture.

## Three-piece set

Usually a bra, a panty and a garter belt or matching accessory.

Now you know the words, browse the [lingerie collection](go:lingerie-store), or read our [sizing tips](article:lingerie-sizing-online).`,
  },
  {
    id: 'g-spot-guide',
    sources: [
      { label: 'Kilchevsky et al. (2012), Is the female G-spot truly a distinct anatomic entity? Journal of Sexual Medicine', url: 'https://pubmed.ncbi.nlm.nih.gov/22240236/' },
    ],
    title: 'The G-Spot Guide: Myths, Facts and How to Explore',
    excerpt: 'What is the G-spot, does everyone have one and which toys can help you find it?',
    category: 'Education',
    createdAt: '2026-10-20T20:45:00+03:00',
    readTime: 5,
    products: [P.gSpot, P.annaGSpot, P.remoteGSpot, P.rabbit],
    content: `Few topics generate as much curiosity as the G-spot. Here is what we know, and how to explore at your own pace.

## What is it?

The G-spot refers to a sensitive area on the front wall of the vagina, a few centimetres inside. Many people describe a slightly different, spongy texture there.

Interestingly, researchers have not found a distinct anatomical structure that is "the G-spot". A 2012 review of the research concluded that the evidence for one is not strong or consistent. Many experts believe the pleasure people feel there comes from the internal parts of the clitoris and surrounding tissue. Either way, if it feels good, it counts.

## Does everyone have one?

Bodies are different. Some people find G-spot stimulation intensely pleasurable, others prefer different sensations, and both are completely normal. Do not let the search become pressure.

## How to explore

1. **Get relaxed and aroused first.** The area becomes more noticeable with arousal.
2. Use a **"come here" motion** with a finger or a curved toy against the front wall.
3. Try **firm, steady pressure** rather than speed.
4. Combine with external stimulation for many people's favourite combination.

## Toys designed for it

- **G-spot vibrators** have a curved tip to reach the area easily.
- **Rabbit vibrators** add external stimulation at the same time.
- **Remote G-spot vibrators** let a partner take control.

## A common sensation

Some people feel a need to urinate when the G-spot is stimulated. This is common. Emptying your bladder beforehand can help you relax.

Use plenty of water-based lube and enjoy the exploration rather than chasing a result. Browse [vibrators](go:main-store?category=Vibrators).`,
  },
];
