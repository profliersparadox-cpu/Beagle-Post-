import type { Timestamp } from 'firebase/firestore';

export type EditionTheme =
  | 'doghouse-red'
  | 'typewriter'
  | 'flying-ace'
  | 'party-suppertime';

export type NoteCategory = 'letter' | 'memory' | 'comic' | 'toast';

export type NoteStamp = 'doghouse' | 'typewriter' | 'flying-ace' | 'suppertime';

export type AttachmentKind = 'image' | 'doodle' | 'file' | 'link';

export type SceneId =
  | 'opening'
  | 'neighbourhood'
  | 'doghouse'
  | 'mailbox'
  | 'comic'
  | 'picnic'
  | 'typewriter'
  | 'music'
  | 'celebration'
  | 'dressup'
  | 'football'
  | 'story'
  | 'stairwell'
  | 'final-letter';

export interface BirthdayBook {
  id: string;
  ownerId: string;
  honoreeName: string;
  headline: string;
  subheadline: string;
  birthdayDate: string;
  editionTheme: EditionTheme;
  isPublicGift: boolean;
  allowGuestWishes: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface BirthdayNote {
  id: string;
  bookId: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  category: NoteCategory;
  stamp: NoteStamp;
  isPinned: boolean;
  attachmentCount: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  createdAtIso?: string;
}

export interface NoteAttachment {
  id: string;
  bookId: string;
  noteId: string;
  authorId: string;
  kind: AttachmentKind;
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  externalUrl: string;
  caption: string;
  createdAt?: Timestamp;
}

export interface DraftAttachment {
  tempId: string;
  kind: AttachmentKind;
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  externalUrl: string;
  caption: string;
}

export interface DoghouseKeepsakeItem {
  id: string;
  label: string;
  title: string;
  message: string;
  snoopyLine: string;
  position: { x: number; y: number };
}

export interface PicnicObjectItem {
  id: string;
  label: string;
  kind: 'basket' | 'sandwiches' | 'lemonade' | 'daisies' | 'note';
  title: string;
  message: string;
  snoopyLine: string;
  position: { x: number; y: number };
}

export interface MailboxLetterItem {
  id: string;
  title: string;
  body: string;
  authorName: string;
  /** Optional ISO date string (YYYY-MM-DD) for daily December countdown letters */
  unlockDate?: string;
  /** Short stamp label shown on the envelope, e.g. 'Dec 18' */
  dayLabel?: string;
  /** Optional wax seal color override for seasonal envelopes */
  sealColor?: string;
}

export interface SecretTidbit {
  id: string;
  scene: SceneId;
  kicker: string;
  title: string;
  body: string;
  footnote: string;
}

export interface TypewriterNoteItem {
  id: string;
  title: string;
  body: string;
}

export interface StoryEventItem {
  id: string;
  dateLabel: string;
  title: string;
  location?: string;
  body: string;
  imageUrl: string;
  accentColor: string;
  snoopyNote?: string;
}

export interface WorldSettings {
  openingGreeting: string;
  musicTitle: string;
  musicArtist: string;
  musicUrl: string;
  finalLetterGreeting: string;
  finalLetterBody: string;
  finalLetterClosing: string;
  finalLetterSignature: string;
}

export const COMIC_ASSETS = {
  doghouse: '/src/assets/images/hero_beagle_doghouse_1796745841213.jpg',
  typewriter: '/src/assets/images/stamp_typewriter_beagle_1796745841421.jpg',
  'flying-ace': '/src/assets/images/stamp_flying_ace_1796745842083.jpg',
  suppertime: '/src/assets/images/stamp_party_suppertime_1796745842676.jpg',
  openingSleepy: '/src/assets/images/opening_sleepy_morning_1796746270936.jpg',
  openingGift: '/src/assets/images/opening_gift_delivery_1796746272680.jpg',
  holdingCamera: '/src/assets/images/snoopy_holding_camera_1796747559261.jpg',
  holdingFlowers: '/src/assets/images/snoopy_holding_flowers_1796747557454.jpg',
  holdingMusic: '/src/assets/images/snoopy_holding_music_gift_1796747560269.jpg',
  peanutsMailbox: '/src/assets/images/peanuts_mailbox_woodstock_1796835080478.jpg',
  peanutsPicnic: '/src/assets/images/peanuts_picnic_blanket_1796835080396.jpg',
  peanutsMusic: '/src/assets/images/peanuts_music_record_1796835081263.jpg',
  peanutsSunset: '/src/assets/images/peanuts_doghouse_sunset_1796835082239.jpg',
  peanutsDoghouseCozy: '/src/assets/images/peanuts_doghouse_cozy_1796835081257.jpg',
  peanutsPartyRoom: '/src/assets/images/peanuts_party_room_1797613779909.jpg',
  peanutsStairwell: '/src/assets/images/peanuts_fire_stairwell_1797755721618.jpg',
  birthdayCandlesOut: '/src/assets/images/snoopy_candles_blown_out_1796749249729.jpg',
} as const;

export const EDITION_THEME_META: Record<
  EditionTheme,
  { label: string; image: string; caption: string }
> = {
  'doghouse-red': {
    label: 'Red Doghouse Afternoon',
    image: COMIC_ASSETS.doghouse,
    caption: 'A quiet afternoon on top of the red doghouse with Woodstock.',
  },
  typewriter: {
    label: 'The Novelist Desk',
    image: COMIC_ASSETS.typewriter,
    caption: 'Typing out a birthday story, one keystroke at a time.',
  },
  'flying-ace': {
    label: 'The Flying Ace',
    image: COMIC_ASSETS['flying-ace'],
    caption: 'Soaring across paper skies to deliver warm wishes.',
  },
  'party-suppertime': {
    label: 'Dance & Suppertime',
    image: COMIC_ASSETS.suppertime,
    caption: 'Happy feet for cake, music, and good company.',
  },
};

export const STAMP_META: Record<
  NoteStamp,
  { label: string; image: string }
> = {
  doghouse: {
    label: 'Doghouse Roof',
    image: COMIC_ASSETS.doghouse,
  },
  typewriter: {
    label: 'Typewriter',
    image: COMIC_ASSETS.typewriter,
  },
  'flying-ace': {
    label: 'Flying Ace',
    image: COMIC_ASSETS['flying-ace'],
  },
  suppertime: {
    label: 'Happy Dance',
    image: COMIC_ASSETS.suppertime,
  },
};

export const CATEGORY_LABELS: Record<NoteCategory, string> = {
  letter: 'Mailbox Letter',
  memory: 'Friendship Comic',
  comic: 'Comic Panel',
  toast: 'Typewriter Note',
};
