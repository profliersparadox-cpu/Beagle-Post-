import type {
  DoghouseKeepsakeItem,
  MailboxLetterItem,
  PicnicObjectItem,
  TypewriterNoteItem,
  WorldSettings,
} from '../types';
import { loadLocalWorldBackup, saveLocalWorldBackup } from './localStore';

export interface PeanutsWorldData {
  settings: WorldSettings;
  doghouseItems: DoghouseKeepsakeItem[];
  picnicItems: PicnicObjectItem[];
  mailboxLetters: MailboxLetterItem[];
  typewriterNotes: TypewriterNoteItem[];
  hiddenStarterPanelIds: string[];
}

export const DEFAULT_WORLD_SETTINGS: WorldSettings = {
  openingGreeting: 'A little world made just for you.',
  musicTitle: 'Sunday Afternoon Rag',
  musicArtist: 'Schroeder & The Beagle Quartet',
  musicUrl: '',
  finalLetterGreeting: 'Happy Birthday,',
  finalLetterBody:
    'I wanted to make something quiet and thoughtful for you today—a little corner of the world where all the small things we laugh about, the memories we share, and the things I appreciate most about you can live together in one place.\n\nThank you for making ordinary days feel a little brighter just by being in them. I hope this year brings you plenty of reasons to smile like Snoopy before suppertime.',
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
];

// Keep backward-compatible aliases
export const STARTER_ENVELOPES = DEFAULT_MAILBOX_LETTERS;
export const STARTER_TYPEWRITER_NOTES = DEFAULT_TYPEWRITER_NOTES;

function normalizeWorldData(parsed: Partial<PeanutsWorldData>): PeanutsWorldData {
  return {
    settings: { ...DEFAULT_WORLD_SETTINGS, ...(parsed.settings || {}) },
    doghouseItems:
      Array.isArray(parsed.doghouseItems) && parsed.doghouseItems.length > 0
        ? parsed.doghouseItems
        : DEFAULT_DOGHOUSE_ITEMS,
    picnicItems:
      Array.isArray(parsed.picnicItems) && parsed.picnicItems.length > 0
        ? parsed.picnicItems
        : DEFAULT_PICNIC_ITEMS,
    mailboxLetters: Array.isArray(parsed.mailboxLetters)
      ? parsed.mailboxLetters
      : DEFAULT_MAILBOX_LETTERS,
    typewriterNotes: Array.isArray(parsed.typewriterNotes)
      ? parsed.typewriterNotes
      : DEFAULT_TYPEWRITER_NOTES,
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
    hiddenStarterPanelIds: [],
  };
}

export function loadWorldData(bookId: string): PeanutsWorldData {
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
