import type {
  DoghouseKeepsakeItem,
  MailboxLetterItem,
  PicnicObjectItem,
  StoryEventItem,
  TypewriterNoteItem,
  WorldSettings,
} from '../types';
import { COMIC_ASSETS } from '../types';
import { loadLocalWorldBackup, saveLocalWorldBackup } from './localStore';

export interface PeanutsWorldData {
  settings: WorldSettings;
  doghouseItems: DoghouseKeepsakeItem[];
  picnicItems: PicnicObjectItem[];
  mailboxLetters: MailboxLetterItem[];
  typewriterNotes: TypewriterNoteItem[];
  storyEvents: StoryEventItem[];
  hiddenStarterPanelIds: string[];
}

export const DEFAULT_WORLD_SETTINGS: WorldSettings = {
  openingGreeting: 'A little world made just for you.',
  musicTitle: 'Sunday Afternoon Rag',
  musicArtist: 'Schroeder & The Beagle Quartet',
  musicUrl: '',
  finalLetterGreeting: 'Happy Birthday,',
  finalLetterBody:
    "I wanted to make something quiet and thoughtful for you today, a little corner of the world where all the small things we laugh about, the memories we share, and the things I appreciate most about you can live together in one place. \n\nI love that there are so many things that immediately make me think of you. Songs, places, random objects, the most unnecessary references imaginable. Maybe because all I really want to do is think about you, so you have now become ingrained into my daily lifw (That means you're not allowed to leave me). And I hope you know that when I say you make my life brighter, I don't just mean in some grand, dramatic way. I mean in all the tiny, everyday ways that probably matter even more.\n\nI wanted this to be a little collection of those things. A place for the memories, the laughter, the ridiculousness, and all the things I adore about you. Something that feels a little like us, and hopefully makes you smile as much as you've made me smile.\n\nI hope this next year is absolutely wonderful to you. I hope you get to do all the things you've been dreaming about, find new things to fall in love with (like me), laugh until you can't breathe (with me), and have more happy little moments than you know what to do with ( with me preferably). I hope life surprises you in the nicest ways, and that you never forget just how loved and appreciated you are.\n\nAnd, of course, I hope there's plenty more time for us to make memories, collect inside jokes, annoy each other, and generally continue being our ridiculous selves.\n\nAnyway, I could probably go on forever, but I'll spare you the rest of my rambling for now.\n\nThank you for making ordinary days feel a little brighter just by being in them. I hope this year brings you plenty of reasons to smile like Snoopy before suppertime.",
  finalLetterClosing: "And that's another little chapter in our story.",
  finalLetterSignature: 'With all my love',
};

export const DEFAULT_DOGHOUSE_ITEMS: DoghouseKeepsakeItem[] = [
  {
    id: 'dh_lamp',
    label: 'Warm Reading Lamp',
    title: 'Late-Night Conversations',
    message:
      'For every evening we talked until way past midnight and somehow still had more to say the next morning.',
    snoopyLine: 'Even beagles stay up past bedtime for good company.',
    position: { x: 22, y: 40 },
  },
  {
    id: 'dh_frames',
    label: 'Framed Sketches',
    title: 'Wall of Little Moments',
    message:
      'Notice how Snoopy decorates the inside of his doghouse with the people who matter most? This wall is saved for our favourite days.',
    snoopyLine: 'Every good wall needs a Van Gogh—or at least a photo of us.',
    position: { x: 42, y: 24 },
  },
  {
    id: 'dh_books',
    label: 'Stack of Books',
    title: 'Shared Stories',
    message:
      'A reminder of all the quiet afternoons, recommendations, and stories we have traded back and forth.',
    snoopyLine: 'Rule #1: Never skip the best chapters.',
    position: { x: 54, y: 49 },
  },
  {
    id: 'dh_cap',
    label: 'Red Baseball Cap',
    title: 'On Your Team Always',
    message:
      'Whether it is a huge milestone or an ordinary Tuesday, I am always in your corner cheering loudest (and proudest)',
    snoopyLine: 'Good grief, what a team.',
    position: { x: 20, y: 74 },
  },
  {
    id: 'dh_blanket',
    label: 'Patchwork Quilt',
    title: 'The Comfort Corner',
    message:
      'Wishing you a birthday filled with the exact same warmth and ease you bring into everyone else’s life but especially into mine.',
    snoopyLine: 'Certified cozy since 1950.',
    position: { x: 58, y: 73 },
  },
  {
    id: 'dh_piano',
    label: 'Toy Piano',
    title: 'Little Songs & Silly Voices',
    message:
      'Here is to every kitchen concert, off-key duet, and random tune that instantly turns the whole room brighter when you walk in.',
    snoopyLine: 'Schroeder says Beethoven approves of your birthday.',
    position: { x: 80, y: 40 },
  },
  {
    id: 'dh_cookies',
    label: 'Jar of Biscuits',
    title: 'December Evening Treats',
    message:
      'For the cold nights, late-December coziness, and every excuse we find to split something sweet before bedtime.',
    snoopyLine: 'Keep the lid unlocked just in case. Purely for safety.',
    position: { x: 79, y: 71 },
  },
];

export const DEFAULT_PICNIC_ITEMS: PicnicObjectItem[] = [
  {
    id: 'pic_basket',
    label: 'Wicker Basket',
    kind: 'basket',
    title: 'Packed With Favourites',
    message:
      'No empty stomachs on your birthday (of course)—only your favourite comfort food, cali b and anything sweet with no other worries',
    snoopyLine: 'Woodstock checked the basket three times already.',
    position: { x: 74, y: 50 },
  },
  {
    id: 'pic_sandwiches',
    label: 'Club Sandwiches',
    kind: 'sandwiches',
    title: 'Our Usual Order',
    message:
      "Some things never get old: I think I could spend a lifetime just cuddling in bed and giggling to absolute nonsense. I don't think I'd ever get tired of it (never ever).",
    snoopyLine: 'Suppertime may be hours away, but lunch is an emergency.',
    position: { x: 54, y: 69 },
  },
  {
    id: 'pic_lemonade',
    label: 'Cold Lemonade',
    kind: 'lemonade',
    title: 'Slow Summer Afternoons',
    message:
      'Here is to unhurried afternoons in the sun where nobody checks the clock and the only plan is enjoying the moment.',
    snoopyLine: 'Needs one more ice cube and a tiny paper umbrella.',
    position: { x: 67, y: 67 },
  },
  {
    id: 'pic_daisies',
    label: 'Meadow Daisies',
    kind: 'daisies',
    title: 'A Little Wildflower Note',
    message:
      'Just something small picked up along the way to remind you how thoughtful, funny and genuinely amazing you are my baby.',
    snoopyLine: 'Woodstock says these match the sunshine.',
    position: { x: 18, y: 72 },
  },
  {
    id: 'pic_note',
    label: 'Tucked-Away Napkin Note',
    kind: 'note',
    title: 'An Inside Joke',
    message:
      "I don't think we have one actually, our whole relationship may be some sort of inside joke. No one from the outside would actually understand anything we say, doesn't that make us so special? Two VERY unique people just happen to end up together- let the chaos ensue",
    snoopyLine: 'P.S. Look under the napkin next time too.',
    position: { x: 35, y: 55 },
  },
  {
    id: 'pic_thermos',
    label: 'Warm Cocoa Thermos',
    kind: 'lemonade',
    title: 'For Chilly December Days',
    message:
      'Since it is December after all, Snoopy snuck a thermos of extra-chocolatey hot cocoa and two tiny mugs onto the blanket. Stay warm out there.',
    snoopyLine: 'Warning: may contain an irresponsible number of marshmallows.',
    position: { x: 24, y: 36 },
  },
];

export const DEFAULT_MAILBOX_LETTERS: MailboxLetterItem[] = [
  {
    id: 'starter_mail_1',
    title: 'A little birthday note',
    authorName: 'From Penguin',
    body: 'Happy birthday! I hope today feels calm, warm, and unmistakably yours—from the very first cup of coffee to the last laugh of the evening. You deserve a whole year that treats you as kindly as you treat everyone around you.',
  },
  {
    id: 'starter_mail_2',
    title: '10 things I love about you',
    authorName: 'From Yoda',
    body: "1. The way you notice small details other people walk right past.\n2. Your ability make my day so much better without knowing it.\n3. The amount of patience you have even when I'm unbearably difficult.\n4. The way you standby anyone you care about, no questions asked.\n5. Your way of showing love and how grateful you are to receive it.\n6. How you can make me smile or laugh so easily.\n7. You're a great listener\n8. How uniquely yourself you are \n9. Your smile\n10. The fact that you're my bf, all mine.",
  },
  {
    id: 'starter_mail_3',
    title: 'Some of my favourite memories',
    authorName: 'From Your baby',
    body: "My favourite memories with you are rarely any substantial milestone- they're the times we spent being unforgivably ourselves and still managed to get along so well (maybe its a sign). The way we danced in the middle of your living room or the way you kiss me when you first see me, those are my favourites and those are the ones I replay the most. The pillow fights, the laughing, yelling, anything that makes us actually us. I'm so lucky to be able to say that, to have someone who makes even the smallest moments feel amazing.",
  },
  {
    id: 'starter_mail_4',
    title: 'Open when you need a laugh',
    authorName: 'Snoopy & Woodstock',
    body: 'Official Neighborhood Notice:\n\nOn bad days, you are legally entitled to one cozy blanket, zero obligations, an extra dessert, and Snoopy performing a ridiculous happy dance until further notice.',
  },
  {
    id: 'starter_mail_5',
    title: 'A little surprise',
    authorName: 'From Yoshi',
    body: 'Take your time wandering through the rest of this little neighbourhood—check the comic panels, click around the picnic blanket, spin a record in the music corner, and do not miss the letter waiting beside the doghouse at sunset.',
  },
  // Daily Countdown Letters: December 1st through December 25th (25 days)
  {
    id: 'dec_01',
    unlockDate: '2026-12-01',
    dayLabel: 'Dec 1',
    sealColor: '#2F6B3B',
    title: '24 days to go: Welcome to December',
    authorName: 'From The Beagle Post',
    body: "Happy first day of December!\n\nSnoopy hung a tiny wreath on his red doghouse, Woodstock dusted off the sorting desk, and I tucked a whole stack of 25 envelopes inside the Red Mailbox—one for every single day leading up to the 25th.\n\nNo rush, no pressure. Just one warm little note a day to make this month feel extra yours.",
  },
  {
    id: 'dec_02',
    unlockDate: '2026-12-02',
    dayLabel: 'Dec 2',
    sealColor: '#D93829',
    title: '23 days to go: First warm mug of the month',
    authorName: 'From Penguin',
    body: "Today's tiny decree: drink something warm with both hands around the mug, sit somewhere comfortable for five unhurried minutes, and let December ease in softly.\n\nIf I were right beside you right now, I'd steal half a sip and grin at you.",
  },
  {
    id: 'dec_03',
    unlockDate: '2026-12-03',
    dayLabel: 'Dec 3',
    sealColor: '#C98A1C',
    title: '22 days to go: A very important fact',
    authorName: 'From Yoda',
    body: "Just checking in to deliver an urgent postal bulletin:\n\nYou have the kind of smile that quietly fixes the whole mood of a room before anyone even realizes why they feel lighter.\n\nEnd of bulletin. Please smile once right now for verification.",
  },
  {
    id: 'dec_04',
    unlockDate: '2026-12-04',
    dayLabel: 'Dec 4',
    sealColor: '#2F6B3B',
    title: '21 days to go: Three weeks left',
    authorName: 'Snoopy & Woodstock',
    body: "Official Neighborhood Check-In:\n\nWoodstock says December is going great so far because it's officially sweater weather, excuse-for-desserts weather, and extra-long-cuddles weather.\n\nSnoopy concurs (and asks if suppertime can be moved up two hours).",
  },
  {
    id: 'dec_05',
    unlockDate: '2026-12-05',
    dayLabel: 'Dec 5',
    sealColor: '#D93829',
    title: '20 days to go: Little things you do',
    authorName: 'From Your baby',
    body: "I love the tiny, unannounced things you do without ever making a show of them—the way you look out for people, the way you listen when I ramble, and the way being around you feels immediately easy.\n\nThose are my favourite parts of knowing you.",
  },
  {
    id: 'dec_06',
    unlockDate: '2026-12-06',
    dayLabel: 'Dec 6',
    sealColor: '#C98A1C',
    title: '19 days to go: Official song recommendation',
    authorName: 'From Yoshi',
    body: "Head over to The Music Corner today and flip the record to Side B for the winter music box—then mentally dedicate it to our next slow drive or lazy evening together.\n\nBetter yet, put on whatever song makes us both grin immediately.",
  },
  {
    id: 'dec_07',
    unlockDate: '2026-12-07',
    dayLabel: 'Dec 7',
    sealColor: '#2F6B3B',
    title: '18 days to go: Counting down to Dec 25',
    authorName: 'From The Beagle Post',
    body: "Eighteen sleeps left until the biggest day on the entire Beagle Post calendar.\n\nSlow down, pour something warm, and enjoy the quiet magic of the countdown. The best envelope is waiting right at the end of the stack.",
  },
  {
    id: 'dec_08',
    unlockDate: '2026-12-08',
    dayLabel: 'Dec 8',
    sealColor: '#D93829',
    title: '17 days to go: The calendar is turning red',
    authorName: 'With all my love',
    body: "Seventeen days until December 25th—the day the whole neighbourhood decks itself out just to celebrate you (and okay, maybe Christmas too).\n\nConsider this your mid-countdown reminder that you are wildly loved, endlessly appreciated, and worth counting down every single day for.",
  },
  {
    id: 'dec_09',
    unlockDate: '2026-12-09',
    dayLabel: 'Dec 9',
    sealColor: '#C98A1C',
    title: '16 days to go: The night we launched',
    authorName: 'From Penguin',
    body: "Do you remember opening this little world on 09/12/26? \n\nI still smile thinking about hiding notes in every corner for you to find. Fair warning: there are actual hidden secrets tucked all over town—go peek behind the daisies and floorboards!",
  },
  {
    id: 'dec_10',
    unlockDate: '2026-12-10',
    dayLabel: 'Dec 10',
    sealColor: '#2F6B3B',
    title: '15 days to go: Halfway vibe check',
    authorName: 'Snoopy & Woodstock',
    body: "Gentle mid-month reminder from atop the doghouse:\n\nDrink some water, unclench your jaw, drop your shoulders, and remember you're doing better than you think.\n\n(Also you're very cute, in case nobody told you yet today.)",
  },
  {
    id: 'dec_11',
    unlockDate: '2026-12-11',
    dayLabel: 'Dec 11',
    sealColor: '#D93829',
    title: '14 days to go: Two weeks to Christmas',
    authorName: 'From Yoda',
    body: "Exactly two weeks until the 25th!\n\nIf you asked me what I'm wishing for this year, I wouldn't even need a list—just more silly living-room dancing, more late-night talks that stretch way past midnight, and more ordinary days with you.",
  },
  {
    id: 'dec_12',
    unlockDate: '2026-12-12',
    dayLabel: 'Dec 12',
    sealColor: '#C98A1C',
    title: '13 days to go: Certified teammate',
    authorName: 'From Your baby',
    body: "Whether today feels like a victory lap or a slightly annoying Tuesday, I am permanently in your corner—red baseball cap on, loudest cheers ready, proud of you always.",
  },
  {
    id: 'dec_13',
    unlockDate: '2026-12-13',
    dayLabel: 'Dec 13',
    sealColor: '#2F6B3B',
    title: '12 days to go: Comfort food treaty',
    authorName: 'From Yoshi',
    body: "Officially declaring today a guilt-free snack day. Something sweet, anything warm and comforting—Woodstock stamped the requisition slip in triplicate, so it cannot be appealed.",
  },
  {
    id: 'dec_14',
    unlockDate: '2026-12-14',
    dayLabel: 'Dec 14',
    sealColor: '#D93829',
    title: '11 days to go: Favourite chaos',
    authorName: 'From Penguin',
    body: "Still grinning at the fact that nobody from the outside would understand half of what we say to each other—and I wouldn't trade our bizarre little language for anything on earth.",
  },
  {
    id: 'dec_15',
    unlockDate: '2026-12-15',
    dayLabel: 'Dec 15',
    sealColor: '#C98A1C',
    title: '10 days to go: Double digits!',
    authorName: 'Snoopy & Woodstock',
    body: "TEN DAYS LEFT until Christmas!\n\nSnoopy just tried to wrap himself up in a red ribbon as a present. Woodstock says he's already adorable enough—just like you.",
  },
  {
    id: 'dec_16',
    unlockDate: '2026-12-16',
    dayLabel: 'Dec 16',
    sealColor: '#2F6B3B',
    title: '9 days to go: Single-digit countdown tomorrow',
    authorName: 'From Yoda',
    body: "Here is a pocket-sized compliment to carry around today:\n\nBeing loved by you feels like stepping inside out of cold wind into a warm, brightly lit room where your favourite song is already playing.",
  },
  {
    id: 'dec_17',
    unlockDate: '2026-12-17',
    dayLabel: 'Dec 17',
    sealColor: '#D93829',
    title: '8 days to go: Almost a week left',
    authorName: 'From Your baby',
    body: "Eight sleeps left! Tonight I just wanted to remind you how grateful I am for every little moment we've collected this year—the quiet ones, the loud ones, and every silly giggle in between.\n\nCome back tomorrow for Day 18!",
  },
  {
    id: 'dec_18',
    unlockDate: '2026-12-18',
    dayLabel: 'Dec 18',
    sealColor: '#2F6B3B',
    title: '7 days to go: Cozy reminder',
    authorName: 'From The Beagle Post',
    body: "One whole week until Christmas! I wanted to leave a little trail of envelopes for every single day leading up to the 25th—just one small reason to grin while you check the mailbox.\n\nToday's note is simple: pause for a second, take a deep breath, and remember that you are deeply, ridiculously loved (even when you're busy or tired).",
  },
  {
    id: 'dec_19',
    unlockDate: '2026-12-19',
    dayLabel: 'Dec 19',
    sealColor: '#D93829',
    title: '6 days to go: Official hug voucher',
    authorName: 'From Penguin',
    body: "Redeemable immediately and forever:\n\n• One long, squeeze-too-tight bear hug\n• Full permission to pick the movie tonight (I wont make you watch horror)\n• Unlimited kisses (of like biting uhm)  while we do absolutely nothing\n\nSnoopy tried to stamp this voucher twelve times, so you know it's legally binding.",
  },
  {
    id: 'dec_20',
    unlockDate: '2026-12-20',
    dayLabel: 'Dec 20',
    sealColor: '#C98A1C',
    title: '5 days to go: My favourite sound',
    authorName: 'From Yoda',
    body: "Out of all the sounds in December—quiet evenings, good songs on repeat, rain or wind outside—my hands-down favourite sound in the entire world is you laughing right before you even finish telling the story.\n\nThank you for giving me a front-row seat to that every day.",
  },
  {
    id: 'dec_21',
    unlockDate: '2026-12-21',
    dayLabel: 'Dec 21',
    sealColor: '#2F6B3B',
    title: '4 days to go: Shortest day, warmest heart',
    authorName: 'Snoopy & Woodstock',
    body: "Winter Solstice Notice from the doghouse roof!\n\nToday is the longest night of the year—which officially means tonight is peak blanket-burrito weather. Woodstock recommends warm socks, something sweet to snack on, and sitting very close to your favourite person.",
  },
  {
    id: 'dec_22',
    unlockDate: '2026-12-22',
    dayLabel: 'Dec 22',
    sealColor: '#D93829',
    title: '3 days to go: Tiny things I notice',
    authorName: 'From Yoshi',
    body: "Here is today's secret little list of things I notice (even if I don't always say them out loud):\n\n1. The quiet way you check in on the people you care about.\n2. How effortlessly calm everything feels the moment you sit next to me.\n3. The look on your face when you're genuinely excited about something small.\n\nOnly three sleeps left until Christmas!",
  },
  {
    id: 'dec_23',
    unlockDate: '2026-12-23',
    dayLabel: 'Dec 23',
    sealColor: '#C98A1C',
    title: '2 days to go: To our own little chaos',
    authorName: 'From Your baby',
    body: "Two days out, and all I keep thinking is how lucky I am to share another holiday season with you. The jokes nobody else gets, the late-night rambles, the random dancing—it's my favourite kind of magic.\n\nHere's to keeping this weird, wonderful team going for a very long time.",
  },
  {
    id: 'dec_24',
    unlockDate: '2026-12-24',
    dayLabel: 'Dec 24',
    sealColor: '#2F6B3B',
    title: 'Christmas Eve: Under the warm lights',
    authorName: 'From Me',
    body: "It's Christmas Eve. Tonight feels soft and slow, like a quiet Sunday comic strip right before the final frame.\n\nBefore tomorrow arrives, I just want to say thank you for this year—for every laugh, every bit of patience, and every ordinary Tuesday you made better just by being in it. Sleep cozy tonight.",
  },
  {
    id: 'dec_25',
    unlockDate: '2026-12-25',
    dayLabel: 'Dec 25',
    sealColor: '#D93829',
    title: 'Happy Birthday & Merry Christmas! (Dec 25)',
    authorName: 'With all my love',
    body: "HAPPY BIRTHDAY, MY FAVOURITE PERSON!\n\nYou made it to December 25th—the very last envelope in the stack, and the brightest red-ink date on the whole calendar. Out of every ribbon, candle, and twinkling light in December, the greatest gift is still you being born and ending up all mine.\n\nI hope today wraps you in warmth, cake, giant laughs, and zero worries. Now go claim your corner frosting slice, extra kisses, and unlimited babying—Snoopy already signed off on it.\n\nHappy Birthday & Merry Christmas. Love you endlessly.",
  },
];

export const DEFAULT_TYPEWRITER_NOTES: TypewriterNoteItem[] = [
  {
    id: 'starter_tw_1',
    title: 'It was a bright and sunny birthday morning...',
    body: 'Snoopy adjusted his ears, tapped the keys twice, and decided that today called for an extraordinary celebration. Woodstock agreed—though mostly in tiny chirps.',
  },
  {
    id: 'starter_tw_2',
    title: 'Chapter Two: Reasons To Celebrate Today',
    body: 'According to the neighborhood ledger, another year of being wonderful has officially arrived. Cake, good songs, and zero chores have been approved by management.',
  },
  {
    id: 'starter_tw_3',
    title: 'A Short Postscript from the Typewriter',
    body: 'Some people make the world around them noticeably warmer just by showing up. Thank you for being one of those rare people every single day.',
  },
  {
    id: 'starter_tw_4',
    title: 'Field Notes: Late December Edition',
    body: 'Dispatch #4 from atop the red doghouse: Cocoa levels are steady, spirits are bright, and the Red Mailbox has officially been stocked with one letter for every day up to December 25th.',
  },
  {
    id: 'starter_tw_5',
    title: 'Three Small Wishes for Your New Year',
    body: '1. Slow mornings where the blanket feels extra warm.\n2. Loud, helpless laughter over things nobody else would understand.\n3. Every dream you work quietly toward landing right in your hands.',
  },
  {
    id: 'starter_tw_6',
    title: 'The Unofficial Beagle Post Promise',
    body: 'No matter how many seasons spin past or how many comic strips fill the Sunday paper, there will always be a spot saved for you right here by the doghouse.',
  },
];

export const DEFAULT_STORY_EVENTS: StoryEventItem[] = [
  {
    id: 'story_love_1',
    dateLabel: 'The Beginning',
    title: 'How Lucky I Am It Was You',
    location: 'Where it all started',
    body: "Out of all the people in the whole world, I somehow ended up finding you. I still think about how crazy that is.\n\nFrom the very start, talking to you just felt easy. Like I didn't have to pretend to be anyone else—I could just be me, and you liked me anyway. I'm so grateful our paths crossed.",
    imageUrl: COMIC_ASSETS.holdingFlowers,
    accentColor: '#D93829',
    snoopyNote: 'Best thing that ever happened to me, honestly.',
  },
  {
    id: 'story_love_2',
    dateLabel: 'Chapter 1',
    title: 'Falling For You',
    location: 'The quiet little moments',
    body: "It wasn't even one big dramatic moment—it was a bunch of tiny ones that made me fall for you completely. The way you look at me when you're smiling, how safe I feel next to you, and how fast you became my favourite person to tell everything to.\n\nYou just made life feel so much softer and happier.",
    imageUrl: COMIC_ASSETS.openingSleepy,
    accentColor: '#C98A1C',
    snoopyNote: 'Instant home feeling.',
  },
  {
    id: 'story_love_3',
    dateLabel: 'Chapter 2',
    title: 'All the Little Things I Love',
    location: 'Every single day',
    body: "I love your laugh. I love your patience with me even when I'm being a lot. I love how caring you are, how hard you try, and how you always stick by the people you love.\n\nEven on the boring days, just sitting beside you and doing nothing at all is still my favourite place to be.",
    imageUrl: COMIC_ASSETS.peanutsPicnic,
    accentColor: '#2F6B3B',
    snoopyNote: 'Literally everything about you.',
  },
  {
    id: 'story_love_4',
    dateLabel: 'Chapter 3',
    title: 'Our Own Silly World',
    location: 'Just us two',
    body: "Nobody else would understand half the things we laugh about, and honestly I love that so much. Being goofy with you, dancing for no reason, late-night talks, hugs when I miss you—that's the stuff I keep replaying in my head.\n\nThank you for loving me the way you do and letting me be completely myself with you.",
    imageUrl: COMIC_ASSETS.peanutsMusic,
    accentColor: '#D93829',
    snoopyNote: 'My favourite team in the whole world.',
  },
  {
    id: 'story_love_5',
    dateLabel: 'December 25',
    title: 'The Day You Were Born',
    location: 'My favourite day of the year',
    body: "Everyone gets excited for December 25th because of Christmas, and I get excited because it's the day you came into the world.\n\nYou deserve all the love, cake, hugs, and happiness today. Thank you for being born, for being my boyfriend, and for being so endlessly good to me.",
    imageUrl: COMIC_ASSETS.peanutsPartyRoom,
    accentColor: '#C98A1C',
    snoopyNote: 'Happy Birthday, baby. I love you so much.',
  },
  {
    id: 'story_love_6',
    dateLabel: 'What Comes Next',
    title: 'So Many More Days Together',
    location: 'Always & forever',
    body: "I don't need anything huge or fancy for our future—I just want more of us. More laughing until our stomachs hurt, more random memories, more birthdays together, and more growing up right next to each other.\n\nI love you more than I could ever put into words. And I can't wait for everything we still get to do together.",
    imageUrl: COMIC_ASSETS.peanutsSunset,
    accentColor: '#2F6B3B',
    snoopyNote: 'Still choosing you every single day.',
  },
];

// Keep backward-compatible aliases
export const STARTER_ENVELOPES = DEFAULT_MAILBOX_LETTERS;
export const STARTER_TYPEWRITER_NOTES = DEFAULT_TYPEWRITER_NOTES;

function mergeById<T extends { id: string }>(saved: T[], defaults: T[]): T[] {
  const existingIds = new Set(saved.map((item) => item.id));
  const additions = defaults.filter((item) => !existingIds.has(item.id));
  return additions.length > 0 ? [...saved, ...additions] : saved;
}

function mergeMailboxLetters(
  saved: MailboxLetterItem[],
  defaults: MailboxLetterItem[]
): MailboxLetterItem[] {
  const defaultMap = new Map(defaults.map((item) => [item.id, item]));
  const enriched = saved.map((item) => {
    const def = defaultMap.get(item.id);
    if (!def) return item;
    if (
      (def.unlockDate && !item.unlockDate) ||
      (def.dayLabel && !item.dayLabel) ||
      (def.sealColor && !item.sealColor)
    ) {
      return {
        ...item,
        unlockDate: item.unlockDate ?? def.unlockDate,
        dayLabel: item.dayLabel ?? def.dayLabel,
        sealColor: item.sealColor ?? def.sealColor,
      };
    }
    return item;
  });
  return mergeById(enriched, defaults);
}

function normalizeWorldData(parsed: Partial<PeanutsWorldData>): PeanutsWorldData {
  return {
    settings: { ...DEFAULT_WORLD_SETTINGS, ...(parsed.settings || {}) },
    doghouseItems:
      Array.isArray(parsed.doghouseItems) && parsed.doghouseItems.length > 0
        ? mergeById(parsed.doghouseItems, DEFAULT_DOGHOUSE_ITEMS)
        : DEFAULT_DOGHOUSE_ITEMS,
    picnicItems:
      Array.isArray(parsed.picnicItems) && parsed.picnicItems.length > 0
        ? mergeById(parsed.picnicItems, DEFAULT_PICNIC_ITEMS)
        : DEFAULT_PICNIC_ITEMS,
    mailboxLetters: Array.isArray(parsed.mailboxLetters)
      ? mergeMailboxLetters(parsed.mailboxLetters, DEFAULT_MAILBOX_LETTERS)
      : DEFAULT_MAILBOX_LETTERS,
    typewriterNotes: Array.isArray(parsed.typewriterNotes)
      ? mergeById(parsed.typewriterNotes, DEFAULT_TYPEWRITER_NOTES)
      : DEFAULT_TYPEWRITER_NOTES,
    storyEvents: (() => {
      if (!Array.isArray(parsed.storyEvents) || parsed.storyEvents.length === 0) {
        return DEFAULT_STORY_EVENTS;
      }
      const oldDefaultIds = new Set(['story_1', 'story_2', 'story_3', 'story_4', 'story_5', 'story_6']);
      const oldPoeticIds = new Set([
        'story_poetic_1',
        'story_poetic_2',
        'story_poetic_3',
        'story_poetic_4',
        'story_poetic_5',
        'story_poetic_6',
      ]);
      const isOnlyOldDefaults =
        parsed.storyEvents.length === 6 &&
        (parsed.storyEvents.every((item) => oldDefaultIds.has(item.id)) ||
          parsed.storyEvents.every((item) => oldPoeticIds.has(item.id)));
      return isOnlyOldDefaults ? DEFAULT_STORY_EVENTS : parsed.storyEvents;
    })(),
    hiddenStarterPanelIds: Array.isArray(parsed.hiddenStarterPanelIds)
      ? parsed.hiddenStarterPanelIds
      : [],
  };
}

export function getDefaultWorldData(): PeanutsWorldData {
  return {
    settings: DEFAULT_WORLD_SETTINGS,
    doghouseItems: DEFAULT_DOGHOUSE_ITEMS,
    picnicItems: DEFAULT_PICNIC_ITEMS,
    mailboxLetters: DEFAULT_MAILBOX_LETTERS,
    typewriterNotes: DEFAULT_TYPEWRITER_NOTES,
    storyEvents: DEFAULT_STORY_EVENTS,
    hiddenStarterPanelIds: [],
  };
}

export function loadWorldData(bookId: string): PeanutsWorldData {
  if (bookId === 'local_birthday_gift') {
    return getDefaultWorldData();
  }
  try {
    const raw = window.localStorage.getItem(`peanuts_world_v1_${bookId}`);
    if (raw) {
      return normalizeWorldData(JSON.parse(raw) as Partial<PeanutsWorldData>);
    }
  } catch {
    // ignore storage errors
  }
  return getDefaultWorldData();
}

export async function loadWorldDataBackup(bookId: string): Promise<PeanutsWorldData | null> {
  if (bookId === 'local_birthday_gift') {
    return getDefaultWorldData();
  }
  try {
    const raw = window.localStorage.getItem(`peanuts_world_v1_${bookId}`);
    if (raw) {
      return normalizeWorldData(JSON.parse(raw) as Partial<PeanutsWorldData>);
    }
  } catch {
    // fallback to IndexedDB
  }
  const backup = await loadLocalWorldBackup<Partial<PeanutsWorldData>>(bookId);
  if (!backup) return null;
  const normalized = normalizeWorldData(backup);
  try {
    window.localStorage.setItem(`peanuts_world_v1_${bookId}`, JSON.stringify(normalized));
  } catch {
    // ignore
  }
  return normalized;
}

export function saveWorldData(bookId: string, data: PeanutsWorldData): void {
  try {
    window.localStorage.setItem(`peanuts_world_v1_${bookId}`, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
  void saveLocalWorldBackup(bookId, data);
}
