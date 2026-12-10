// "Gossip & Fun" corner: short fiction, an advice column and myth-busting.
// Every story is made up and every advice letter is illustrative, and each is labelled as such
// on the page. No real people are written about.
import type { Article } from './articles';

const P = {
  suckerRose: 'products:main:6',
  suckerLickerRose: 'products:main:1765553320390',
  remoteGSpot: 'products:main:1765550227800',
  wearablePanty: 'products:main:1765565329688',
  vibratingPanties: 'products:main:2',
  rabbit: 'products:main:1765548654833',
  miniVibe: 'products:main:1765553757270',
  lube: 'products:main:1765552566675',
  fluffyCuffs: 'products:main:1765565794418',
  bondageKit: 'products:main:1765565138744',
  truthOrDare: 'products:main:1765967186783',
  coupleMoments: 'products:main:1765967309430',
  dirtyMinds: 'products:main:1765967405823',
  doOrDrink: 'products:main:1765967488770',
  jenga: 'products:main:1765967599378',
  redBodysuit: 'products:lingerie:1796935666419',
  whiteBodysuit: 'products:lingerie:1796935502761',
  leopardSet: 'products:lingerie:1796884494872',
  garterSet: 'products:lingerie:1765566361709',
  halterSet: 'products:lingerie:1765566302719',
  fishnets: 'products:lingerie:1767096249909',
};

export type GossipKind = 'story' | 'letter' | 'myths';

export interface GossipArticle extends Article {
  kind: GossipKind;
}

const AUTHOR_STORY = 'Sensual Kenya Storytellers';
const AUTHOR_AUNTIE = 'Auntie Sensual';

export const GOSSIP: GossipArticle[] = [
  {
    id: 'kitchen-party-confessions',
    kind: 'story',
    author: AUTHOR_STORY,
    title: 'Kitchen Party Confessions: The Gift Nobody Expected',
    excerpt: 'Twenty women, one bride-to-be and a small pink box that stole the show from the sufuria set.',
    category: 'Gossip & Fun',
    createdAt: '2026-12-10T08:30:00+03:00',
    readTime: 3,
    products: [P.suckerRose, P.redBodysuit, P.lube],
    content: `The living room in Kileleshwa was packed. Sufurias, a blender and three identical sets of wine glasses were already stacked in the corner when Wanjiru, the bride-to-be's quietest cousin, handed over a small pink box.

"Open it last," she said.

Of course, nobody listened. The aunties leaned in. The bride, Achieng, peeled back the paper, lifted the lid and froze. Inside, wrapped in tissue, was a rose. Not the kind you put in a vase.

For three full seconds, nobody said anything. Then Auntie Mary, the most conservative woman in the family, reached over, picked it up, turned it around in her hands and said: "Does this one come in purple?"

The room exploded. By the end of the afternoon, the blender was forgotten and the aunties had formed a WhatsApp group called "Rose Garden Committee".

Achieng later said it was the most useful gift she received. Wanjiru, meanwhile, became the official gift-buyer for every party that followed.

## The moral of the story

The best gifts are the ones people would never buy for themselves. And never underestimate your aunties.

> This story is fiction, written for fun. Any resemblance to real people is coincidental.`,
  },
  {
    id: 'auntie-hidden-remote',
    kind: 'letter',
    author: AUTHOR_AUNTIE,
    title: 'Ask Auntie Sensual: "My Boyfriend Hid the Remote"',
    excerpt: 'A reader\'s date night turned into a treasure hunt. Auntie has thoughts.',
    category: 'Gossip & Fun',
    createdAt: '2026-12-08T20:00:00+03:00',
    readTime: 3,
    products: [P.remoteGSpot, P.wearablePanty, P.vibratingPanties],
    content: `**Dear Auntie,**

My boyfriend and I bought a remote-control vibrator for date night. Great idea, until he "lost" the remote at dinner and spent the whole evening grinning. I found it in his jacket pocket two hours later. Should I be upset or impressed?

*Signed, Searching in South B*

---

**Dear Searching,**

Auntie is laughing, but Auntie is also proud of you for asking. A little mischief is exactly why remote toys are fun. The question is whether you were enjoying the game or feeling out of control.

Here is what Auntie suggests:

1. **Talk about the rules before the next date.** Who holds the remote, for how long, and what does "enough" look like?
2. **Agree on a signal.** A word like "dessert" can mean "turn it off now".
3. **Take turns.** Next date, you hold the remote. Let him find out how it feels.

Play is only fun when both of you are laughing. If you were, keep the jacket. If you were not, tell him, kindly and clearly.

*With love, Auntie Sensual*

> Letters in this column are illustrative, based on questions many people ask.`,
  },
  {
    id: 'matatu-lingerie-debate',
    kind: 'story',
    author: AUTHOR_STORY,
    title: 'Overheard on the Matatu: The Great Lingerie Debate',
    excerpt: 'Red or white? Two friends, one Thika Road traffic jam and a debate the whole back row joined.',
    category: 'Gossip & Fun',
    createdAt: '2026-12-06T07:45:00+03:00',
    readTime: 3,
    products: [P.redBodysuit, P.whiteBodysuit, P.leopardSet],
    content: `Thika Road, 7:40 in the morning, and the matatu had not moved in ten minutes. In the back row, two friends were looking at a phone.

"Red," said Nyokabi. "Red says confidence."

"White," said Muthoni. "White says romance. It's your anniversary, not a concert."

The man in the window seat pretended to be asleep. He was not.

"Leopard print," said the conductor, without turning around.

Everyone stared at him.

"My wife has leopard print," he said, collecting a coin. "We have been married eleven years."

The whole back row started laughing. By Roysambu, a woman with a laptop bag had voted for white, a student in headphones had voted for red, and the man in the window seat had admitted he was awake and voted for "whatever she likes".

Nyokabi bought both. Then, after some thought, the leopard print too.

## What we learned

There is no wrong answer. Wear what makes you feel good, and maybe ask the conductor.

> This story is fiction, written for fun. Any resemblance to real people is coincidental.`,
  },
  {
    id: 'auntie-nervous-about-bondage',
    kind: 'letter',
    author: AUTHOR_AUNTIE,
    title: 'Ask Auntie Sensual: "My Partner Wants to Try Bondage and I\'m Nervous"',
    excerpt: 'Curiosity on one side, nerves on the other. Auntie explains how to meet in the middle.',
    category: 'Gossip & Fun',
    createdAt: '2026-12-04T21:15:00+03:00',
    readTime: 3,
    products: [P.fluffyCuffs, P.bondageKit],
    content: `**Dear Auntie,**

My husband told me he has always been curious about light bondage. I love him and I want to make him happy, but I am nervous. What if I don't like it?

*Signed, Unsure in Umoja*

---

**Dear Unsure,**

First, Auntie wants you to hear this: being nervous is normal, and saying "not yet" or "no" is always allowed. A good partner wants you to enjoy it too.

If you are curious but cautious:

1. **Talk outside the bedroom.** Ask him what exactly he imagines. It is often much gentler than people expect.
2. **Start small.** Soft fluffy cuffs, loosely fastened, are a very different thing from anything you have seen in films.
3. **Choose a safe word** together, and promise each other that it is always respected.
4. **Swap roles.** Sometimes the nervous partner enjoys being the one in charge.

And if you try it and do not enjoy it? That is useful information, not a failure.

Auntie's reading list: our [beginner's guide to bondage](article:beginners-guide-to-bondage) and [safe words and aftercare](article:safe-words-and-aftercare).

*With love, Auntie Sensual*

> Letters in this column are illustrative, based on questions many people ask.`,
  },
  {
    id: 'jenga-almost-ended-friendship',
    kind: 'story',
    author: AUTHOR_STORY,
    title: 'The Jenga Tower That (Almost) Ended a Friendship',
    excerpt: 'Six friends, one dare-covered tower and a block nobody wanted to pull.',
    category: 'Gossip & Fun',
    createdAt: '2026-12-02T22:00:00+03:00',
    readTime: 3,
    products: [P.jenga, P.doOrDrink, P.dirtyMinds],
    content: `It was supposed to be a quiet Friday at Brian's flat. Pilau, soda, a football match on mute. Then Kendi pulled a box out of her bag. "Drunken Jenga," she announced.

The first dares were easy. Sing a chorus. Do your best impression of someone in the room. Tell an embarrassing school story.

Then the tower started to wobble, and the dares got bolder.

Ochieng pulled a block that said: "Let the group read your last three messages." He looked at his phone. He looked at the tower. He looked at the door.

"I'll take the drink," he said quickly.

"It's juice," said Kendi. "You can't escape with juice."

He finally handed the phone over. The last three messages were to his mother. All three said "Yes mum, I am eating vegetables."

The tower fell five minutes later. Nobody remembers who knocked it over. Everybody remembers the vegetables.

## Game night rules we live by

Anyone can skip a dare. Juice counts. Never, ever check Ochieng's phone.

> This story is fiction, written for fun. Any resemblance to real people is coincidental.`,
  },
  {
    id: 'too-shy-to-ask',
    kind: 'myths',
    author: 'Sensual Kenya Team',
    title: 'Too Shy to Ask: 10 Late-Night Questions, Answered',
    excerpt: 'The questions people type and delete. We answer them, no judgement.',
    category: 'Gossip & Fun',
    createdAt: '2026-11-30T23:30:00+03:00',
    readTime: 5,
    products: [P.lube, P.miniVibe, P.coupleMoments],
    content: `Some questions only come out after midnight. Here are ten we hear all the time, answered honestly.

## 1. "Is it normal to want toys if I'm in a relationship?"

Completely. Toys add variety; they do not mean anything is missing.

## 2. "Will anyone know what's in my parcel?"

No. Our packaging is plain, with no product names or pictures.

## 3. "Can I use lube with condoms?"

Yes, use water-based or silicone-based lube. Avoid oil with latex. See [Lube 101](article:lube-101).

## 4. "Is it okay that I don't orgasm every time?"

Yes. Pleasure is not a test with a pass mark.

## 5. "How do I clean my toy?"

Warm water and mild soap, then dry completely. Full guide: [cleaning and storing toys](article:clean-and-store-your-toys).

## 6. "Are toys only for women?"

Not at all. See [toys for him](article:toys-for-him).

## 7. "What's a good first toy?"

A small vibrator or a rose toy. Read [your first vibrator](article:first-vibrator-guide).

## 8. "How do I bring it up with my partner?"

Start with "I'm curious about trying something new with you." Here's [more advice](article:talking-about-toys).

## 9. "Is lingerie only for special occasions?"

Wear it whenever you want. Tuesdays deserve lace too.

## 10. "Can I ask you questions on WhatsApp?"

Yes, always. We answer without judgement.`,
  },
  {
    id: 'auntie-toys-are-competition',
    kind: 'letter',
    author: AUTHOR_AUNTIE,
    title: 'Ask Auntie Sensual: "He Thinks My Toy Is Competition"',
    excerpt: 'A reader\'s boyfriend found her vibrator and took it personally. Auntie weighs in.',
    category: 'Gossip & Fun',
    createdAt: '2026-11-28T20:30:00+03:00',
    readTime: 3,
    products: [P.rabbit, P.coupleMoments],
    content: `**Dear Auntie,**

My boyfriend found my vibrator in the drawer and went quiet for two days. Now he says I must be unhappy with him. I'm not! How do I fix this?

*Signed, Misunderstood in Mombasa*

---

**Dear Misunderstood,**

Auntie has heard this one many times. Under the sulking is usually one fear: "Am I not enough?" So answer that fear first.

1. **Reassure him directly.** "I love being with you. This is just something I enjoy too." Simple and true.
2. **Explain what it is for.** Solo time is self-care, like going to the gym on your own even though you love dancing together.
3. **Invite him in.** Many couples discover that a toy used together is the best kind of teamwork.
4. **Give it time.** Some people need a few days to get used to a new idea.

If he is still upset after an honest, kind conversation, that is about his confidence, not your drawer.

Further reading: [how to talk to your partner about toys](article:talking-about-toys).

*With love, Auntie Sensual*

> Letters in this column are illustrative, based on questions many people ask.`,
  },
  {
    id: 'surprise-parcel-story',
    kind: 'story',
    author: AUTHOR_STORY,
    title: 'The Surprise Parcel: A Very Short Love Story',
    excerpt: 'He was posted to Kisumu for three months. She had a plan, a parcel and perfect timing.',
    category: 'Gossip & Fun',
    createdAt: '2026-11-26T19:00:00+03:00',
    readTime: 3,
    products: [P.coupleMoments, P.whiteBodysuit, P.wearablePanty],
    content: `When Kevin was posted to Kisumu for three months, Amina gave it two weeks before the video calls started to feel the same. "How was work?" "Fine." "Did you eat?" "Yes."

So she made a plan.

On the second Friday, a plain parcel arrived at Kevin's rented room. Inside was a deck of couples' cards and a note: "Video call at 8. Bring the cards. Don't open the envelope at the bottom until I say so."

At 8 o'clock they drew cards. They talked about the first time they met, the worst meal either of them had ever cooked and where they would travel if money were no object. It was the longest call they'd had in weeks.

At 9:30, she said, "Open the envelope."

Inside was a photo of a lace outfit still in its wrapping, and three words: "Come home soon."

Kevin booked the bus for the following weekend.

## Distance tip

A parcel says "I'm thinking of you" in a way a text message cannot. More ideas in [long-distance love](article:long-distance-love).

> This story is fiction, written for fun. Any resemblance to real people is coincidental.`,
  },
  {
    id: 'card-game-drama',
    kind: 'story',
    author: AUTHOR_STORY,
    title: 'Spill the Tea: The Card Game Question That Caused Drama',
    excerpt: '"Who was your first crush?" seemed like a safe question. It was not.',
    category: 'Gossip & Fun',
    createdAt: '2026-11-24T21:45:00+03:00',
    readTime: 3,
    products: [P.truthOrDare, P.coupleMoments],
    content: `Double date night. Two couples, one deck of truth-or-dare cards and a pot of chai.

Faith drew the first card. "Who was your first crush?"

Easy, she thought. "A boy in Form Two called Dennis. He had a bicycle."

Across the table, Dennis put down his cup.

Silence.

"Which school?" asked Dennis slowly.

Faith named the school. Dennis named the bicycle. It was blue. It had a bell that didn't work.

Faith's husband laughed so hard he had to leave the room. Dennis's wife, Grace, laughed even harder, then demanded to see the school photos immediately. Within ten minutes, both couples were scrolling through old pictures, and Dennis confessed he had always wondered why a girl kept "accidentally" walking past the bicycle shed.

Nobody was jealous. Everybody had a new favourite story.

## The lesson

Card games reveal things. Most of them are hilarious. Play with people you trust and keep a sense of humour.

> This story is fiction, written for fun. Any resemblance to real people is coincidental.`,
  },
  {
    id: 'auntie-friends-laugh-at-lingerie',
    kind: 'letter',
    author: AUTHOR_AUNTIE,
    title: 'Ask Auntie Sensual: "My Friends Laugh at My Lingerie Collection"',
    excerpt: 'She loves lace. Her friends call it "too much". Auntie has a firm answer.',
    category: 'Gossip & Fun',
    createdAt: '2026-11-22T12:00:00+03:00',
    readTime: 3,
    products: [P.leopardSet, P.garterSet, P.halterSet],
    content: `**Dear Auntie,**

I love lingerie. I buy it for myself, not for anyone else. My friends saw my drawer and laughed, saying it's "too much" for a single woman. Now I feel silly.

*Signed, Lace-Lover in Lavington*

---

**Dear Lace-Lover,**

Auntie read your letter twice and both times wanted to applaud.

Lingerie is not a uniform you earn by being in a relationship. It is something you wear because it makes you feel beautiful, powerful or simply comfortable. You are dressing for the most important person in your life: you.

Some thoughts:

1. **Your drawer, your rules.** No one gets a vote.
2. **Laughter is often curiosity.** Do not be surprised if one of those friends quietly asks you where you shop.
3. **Keep wearing it.** On ordinary days, to work under your clothes, on Sunday mornings with coffee.

And next time they laugh, smile and say: "I know. I look amazing."

Inspiration: [choosing lingerie that makes you feel confident](article:lingerie-confidence).

*With love, Auntie Sensual*

> Letters in this column are illustrative, based on questions many people ask.`,
  },
  {
    id: 'wedding-season-mystery-box',
    kind: 'story',
    author: AUTHOR_STORY,
    title: 'Wedding Season Diaries: The Best Man and the Mystery Box',
    excerpt: 'The speech was going well. Then he mentioned the box.',
    category: 'Gossip & Fun',
    createdAt: '2026-11-20T16:00:00+03:00',
    readTime: 3,
    products: [P.fluffyCuffs, P.truthOrDare, P.lube],
    content: `The reception in Naivasha was perfect. The sun was setting over the lake, the nyama choma was perfect and the best man, Otieno, stood up with a microphone and a nervous smile.

The speech was lovely. Childhood stories. University stories. The night the groom first called the bride and was so nervous he forgot his own name.

Then Otieno said, "And finally, the groomsmen have prepared a special gift," and pointed at a box wrapped in gold paper on the head table.

Two hundred guests turned to look. The bride's grandmother adjusted her glasses.

The groom, sensing danger, stood up, smiled, and moved the box under the table. "We will open it later," he said firmly.

"What's in it?" shouted an uncle.

"A board game," said the groom.

The bride laughed so hard she had to fix her makeup.

It was, in fact, partly a board game. The rest of the contents remain a family secret.

## Gift tip

If you're giving a cheeky gift at a wedding, give it privately. Grandmothers have excellent eyesight.

> This story is fiction, written for fun. Any resemblance to real people is coincidental.`,
  },
  {
    id: 'bedroom-myths-or-facts',
    sources: [
      { label: 'Herbenick et al. (2009), Prevalence and characteristics of vibrator use by women in the United States. Journal of Sexual Medicine', url: 'https://pubmed.ncbi.nlm.nih.gov/19453881/' },
      { label: 'CDC: Condom use, an overview', url: 'https://www.cdc.gov/condom-use/index.html' },
      { label: 'NHS: Condoms', url: 'https://www.nhs.uk/contraception/methods-of-contraception/condoms/' },
      { label: 'North Tees and Hartlepool NHS: Pelvic floor exercises for men', url: 'https://www.nth.nhs.uk/resources/pelvic-floor-exercises-for-men/' },
      { label: 'Kilchevsky et al. (2012), Is the female G-spot truly a distinct anatomic entity? Journal of Sexual Medicine', url: 'https://pubmed.ncbi.nlm.nih.gov/22240236/' },
    ],
    kind: 'myths',
    author: 'Sensual Kenya Team',
    title: 'Myth or Fact? Bedroom Rumours Your Friends Swear Are True',
    excerpt: 'Your cousin said it, your group chat confirmed it. But is it true?',
    category: 'Gossip & Fun',
    createdAt: '2026-11-18T19:30:00+03:00',
    readTime: 4,
    products: [P.lube, P.miniVibe, P.rabbit],
    content: `Every group chat has an "expert". Let's sort the gossip from the facts.

## "Using a vibrator will make you numb."

**Myth.** A large national study found vibrator use was rarely linked to side effects. Some people notice brief reduced sensation after long, intense use, which passes. Taking breaks and varying the intensity helps.

## "Needing lube means something is wrong."

**Myth.** Natural lubrication varies with hormones, stress, medication and time of the month. Lube simply makes things more comfortable. Read [Lube 101](article:lube-101).

## "Oil-based products are fine with condoms."

**Myth, and an important one.** Oil can weaken latex and cause condoms to break. Use water-based or silicone-based lube instead.

## "Toys are only for single people."

**Myth.** Plenty of couples use toys together.

## "You should clean your toys after every use."

**Fact.** Warm water and mild soap, then dry completely. See our [cleaning guide](article:clean-and-store-your-toys).

## "Everyone finds the G-spot easily."

**Myth.** Bodies differ, and researchers have not even found a distinct G-spot structure. Many people enjoy stimulation there; others don't, and that's fine. Read [the G-spot guide](article:g-spot-guide).

## "Talking about sex kills the mood."

**Myth.** Couples who talk openly usually enjoy themselves more, not less.

## "Pelvic floor exercises are only for women after childbirth."

**Myth.** Everyone has a pelvic floor, and exercising it benefits people of all genders. See [Kegel exercises](article:kegel-exercises-pelvic-floor).`,
  },
  {
    id: 'auntie-nosy-roommate',
    kind: 'letter',
    author: AUTHOR_AUNTIE,
    title: 'Ask Auntie Sensual: "How Do I Hide My Toys From My Nosy Roommate?"',
    excerpt: 'Shared flat, thin walls and a roommate who borrows everything. Auntie\'s privacy plan.',
    category: 'Gossip & Fun',
    createdAt: '2026-11-16T22:00:00+03:00',
    readTime: 3,
    products: [P.miniVibe, P.suckerRose],
    content: `**Dear Auntie,**

I share a flat with a roommate who "borrows" everything: my lotion, my charger, once even my shoes. I want to buy a toy, but I'm terrified she'll find it. Help!

*Signed, Private in Parklands*

---

**Dear Private,**

Auntie understands. Shared living teaches us patience and creative storage. Here is the plan:

1. **Choose a small toy.** A mini vibrator or a rose toy fits easily in a makeup bag and looks like a beauty gadget.
2. **Use a lockable box or pouch.** A small toiletry bag with a zip, kept inside a drawer with your personal things, is usually enough.
3. **Pick a quiet one.** Many modern toys are whisper-quiet, especially on lower settings.
4. **Delivery is discreet.** Our parcels are plain, with no product names or pictures, so nobody at the door will know.
5. **Set a boundary.** It might be time for a kind but firm talk about borrowing. "Please ask before using my things" protects your shoes too.

Your private life is yours. No apology needed.

*With love, Auntie Sensual*

> Letters in this column are illustrative, based on questions many people ask.`,
  },
  {
    id: 'bachelorette-group-chat',
    kind: 'story',
    author: AUTHOR_STORY,
    title: 'Girls\' Night In: The Group Chat That Planned the Perfect Bachelorette',
    excerpt: '147 messages, three arguments and one very successful evening.',
    category: 'Gossip & Fun',
    createdAt: '2026-11-14T18:00:00+03:00',
    readTime: 3,
    products: [P.doOrDrink, P.dirtyMinds, P.fishnets, P.redBodysuit],
    content: `The group chat was called "Operation Bride". It had seven members, one mission and absolutely no organisation.

**Day 1:** Sharon suggested a club night. Rejected. "The bride hates loud music."

**Day 2:** Lucy suggested a spa day. Approved. Then rejected when everyone saw the price.

**Day 3:** Pendo suggested a night in. "Games, food, outfits, and nobody has to get home at 3am."

Silence. Then seven thumbs-up emojis.

The plan came together quickly. Pendo ordered party card games. Sharon was in charge of food. Lucy organised a dress code: something red, something lace, or something that would make the bride laugh.

On the night, the bride arrived to fairy lights, a playlist of every song from their university days and a table full of food. They played Dirty Minds until they cried laughing and Do or Drink until the juice ran out. Someone did a dramatic reading of the bride's old diary entries. Nobody will say who.

At 1am, the bride said it was the best night of her life. At 1:05am, the group chat was renamed "Operation Next Bride".

## Party tip

Planning a night in? Read our [grown-up game night guide](article:grown-up-game-night).

> This story is fiction, written for fun. Any resemblance to real people is coincidental.`,
  },
  {
    id: 'auntie-ten-years-married',
    kind: 'letter',
    author: AUTHOR_AUNTIE,
    title: 'Ask Auntie Sensual: "Married 10 Years. Is It Too Late to Try Something New?"',
    excerpt: 'Comfortable, happy and a little bit bored. Auntie says the best is yet to come.',
    category: 'Gossip & Fun',
    createdAt: '2026-11-12T20:00:00+03:00',
    readTime: 3,
    products: [P.coupleMoments, P.remoteGSpot, P.redBodysuit],
    content: `**Dear Auntie,**

My wife and I have been married ten years. We have two children, a mortgage and a very predictable routine. We love each other, but things feel a bit... routine. Is it too late to try new things?

*Signed, Comfortable in Kiambu*

---

**Dear Comfortable,**

Too late? My dear, you are just getting started. Ten years means you have trust, and trust is the best foundation for trying something new.

Auntie's prescription:

1. **Book a date night, every week.** Not a family outing. A date. Even if it's at home after the children are asleep.
2. **Start with conversation.** A deck of couples' cards can uncover things you've never asked each other, even after ten years.
3. **Surprise her.** Lingerie, a new game or a toy for two shows you're still thinking about her as your partner, not just your co-parent.
4. **Take turns choosing.** One week you plan the evening, the next week she does.

Routine is a sign of a stable life. A little novelty keeps it exciting.

Start here: [romantic night in on any budget](article:romantic-night-in-any-budget).

*With love, Auntie Sensual*

> Letters in this column are illustrative, based on questions many people ask.`,
  },
];
