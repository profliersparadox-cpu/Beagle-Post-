import type { BirthdayBook, BirthdayNote, NoteAttachment } from '../types';

const DB_NAME = 'snoopy_birthday_keepsake_v1';
const DB_VERSION = 1;
const STORE_KEY = 'local_keepsake_state';

export interface LocalKeepsakeState {
  book: BirthdayBook;
  notes: BirthdayNote[];
  attachmentsByNote: Record<string, NoteAttachment[]>;
}

export const DEFAULT_BOOK: BirthdayBook = {
  id: 'local_birthday_gift',
  ownerId: 'local',
  honoreeName: 'You',
  headline: 'Happy Birthday!',
  subheadline:
    'A personal Snoopy-inspired birthday gift filled with notes, drawings, photos, and memories.',
  birthdayDate: 'December 25, 2026',
  editionTheme: 'doghouse-red',
  isPublicGift: false,
  allowGuestWishes: false,
};

export const DEFAULT_NOTES: BirthdayNote[] = [
  {
    id: 'note_1796837149881_p2utpmk4',
    bookId: 'local_birthday_gift',
    authorId: 'local',
    authorName: 'Birthday Friend',
    title: 'P.S I love you',
    body: "On this night, 09/12/26 I present to you the Beagle Post. EHEHEEHEHEHEHE, hi do you like it, do you love it. I'm awesome aren't I? I know you don't have to tell me I just expect EXTRA EXTRA (and I mean EXTRA) love and kisses and babying because at the end of the day I'm just a girl, a very awesome girl who loves her bf very much, so never forget it. I love you more than anything, you're my favourtiest person and I can't say more because what will I write in the big note then? Anyway I hope you enjoy the journey. \nAlso this isn't the end of this project I plan on adding more, so don't worry, there will still be something to show on your birthday.",
    category: 'toast',
    stamp: 'typewriter',
    isPinned: false,
    attachmentCount: 0,
    createdAtIso: '2026-12-09T17:25:49.881Z',
  },
];

function openLocalDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('state')) {
        db.createObjectStore('state');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadLocalKeepsake(): Promise<LocalKeepsakeState> {
  try {
    const db = await openLocalDb();
    return await new Promise<LocalKeepsakeState>((resolve) => {
      const tx = db.transaction('state', 'readonly');
      const store = tx.objectStore('state');
      const req = store.get(STORE_KEY);
      req.onsuccess = () => {
        const val = req.result as LocalKeepsakeState | undefined;
        if (val && val.book) {
          resolve({
            book: val.book,
            notes: Array.isArray(val.notes) ? val.notes : DEFAULT_NOTES,
            attachmentsByNote: val.attachmentsByNote || {},
          });
        } else {
          resolve({
            book: DEFAULT_BOOK,
            notes: DEFAULT_NOTES,
            attachmentsByNote: {},
          });
        }
      };
      req.onerror = () =>
        resolve({
          book: DEFAULT_BOOK,
          notes: DEFAULT_NOTES,
          attachmentsByNote: {},
        });
    });
  } catch {
    return {
      book: DEFAULT_BOOK,
      notes: DEFAULT_NOTES,
      attachmentsByNote: {},
    };
  }
}

export async function saveLocalKeepsake(state: LocalKeepsakeState): Promise<void> {
  try {
    const db = await openLocalDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('state', 'readwrite');
      const store = tx.objectStore('state');
      const req = store.put(state, STORE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // ignore IndexedDB unavailable
  }
}

export async function loadLocalWorldBackup<T>(bookId: string): Promise<T | null> {
  try {
    const db = await openLocalDb();
    return await new Promise<T | null>((resolve) => {
      const tx = db.transaction('state', 'readonly');
      const store = tx.objectStore('state');
      const req = store.get(`world_data_${bookId}`);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveLocalWorldBackup<T>(bookId: string, data: T): Promise<void> {
  try {
    const db = await openLocalDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('state', 'readwrite');
      const store = tx.objectStore('state');
      const req = store.put(data, `world_data_${bookId}`);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // ignore IndexedDB unavailable
  }
}
