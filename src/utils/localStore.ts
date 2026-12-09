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
  birthdayDate: new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }),
  editionTheme: 'doghouse-red',
  isPublicGift: false,
  allowGuestWishes: false,
};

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
            notes: Array.isArray(val.notes) ? val.notes : [],
            attachmentsByNote: val.attachmentsByNote || {},
          });
        } else {
          resolve({
            book: DEFAULT_BOOK,
            notes: [],
            attachmentsByNote: {},
          });
        }
      };
      req.onerror = () =>
        resolve({
          book: DEFAULT_BOOK,
          notes: [],
          attachmentsByNote: {},
        });
    });
  } catch {
    return {
      book: DEFAULT_BOOK,
      notes: [],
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
