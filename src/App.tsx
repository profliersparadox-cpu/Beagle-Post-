import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { DoghouseScene } from './components/DoghouseScene';
import { FinalLetterScene } from './components/FinalLetterScene';
import { FriendshipComicScene } from './components/FriendshipComicScene';
import { LightboxModal } from './components/LightboxModal';
import { MailboxScene } from './components/MailboxScene';
import { MusicCornerScene } from './components/MusicCornerScene';
import { NeighbourhoodMap } from './components/NeighbourhoodMap';
import { OpeningScene } from './components/OpeningScene';
import { PicnicScene } from './components/PicnicScene';
import { TypewriterScene } from './components/TypewriterScene';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './firebase';
import {
  type BirthdayBook,
  type BirthdayNote,
  type NoteAttachment,
  type SceneId,
} from './types';
import { DEFAULT_BOOK, DEFAULT_NOTES, loadLocalKeepsake } from './utils/localStore';
import {
  loadWorldData,
  loadWorldDataBackup,
  type PeanutsWorldData,
} from './utils/peanutsWorldStore';

function parseGiftHash(): string | null {
  const hash = window.location.hash || '';
  const match = hash.match(/^#gift=([a-zA-Z0-9_-]+)$/);
  return match ? match[1] : null;
}

const noopAsync = async () => {};
const noop = () => {};

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [giftBookId, setGiftBookId] = useState<string | null>(() => parseGiftHash());

  const [scene, setScene] = useState<SceneId>('opening');

  const [books, setBooks] = useState<BirthdayBook[]>([]);
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [giftBook, setGiftBook] = useState<BirthdayBook | null>(null);
  const [loadingBook, setLoadingBook] = useState(() => Boolean(parseGiftHash()));
  const [bookLoadError, setBookLoadError] = useState<string | null>(null);

  const [localBook, setLocalBook] = useState<BirthdayBook>(DEFAULT_BOOK);
  const [localNotes, setLocalNotes] = useState<BirthdayNote[]>(DEFAULT_NOTES);
  const [localAttachments, setLocalAttachments] = useState<
    Record<string, NoteAttachment[]>
  >({});

  const [cloudNotes, setCloudNotes] = useState<BirthdayNote[]>([]);
  const [cloudAttachments, setCloudAttachments] = useState<
    Record<string, NoteAttachment[]>
  >({});
  const [loadingAttIds, setLoadingAttIds] = useState<Record<string, boolean>>({});

  const [lightboxAttachment, setLightboxAttachment] =
    useState<NoteAttachment | null>(null);

  useEffect(() => {
    void loadLocalKeepsake().then((state) => {
      setLocalBook(state.book);
      setLocalNotes(state.notes);
      setLocalAttachments(state.attachmentsByNote);
    });
    const onHashChange = () => {
      setGiftBookId(parseGiftHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  useEffect(() => {
    if (!giftBookId) {
      setAuthReady(true);
      return;
    }
    void testConnection();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, [giftBookId]);

  const uid = user?.uid ?? null;

  const refreshOwnedBooks = useCallback(async (currentUid: string) => {
    setLoadingBook(true);
    setBookLoadError(null);
    const path = 'books';
    try {
      const q = query(
        collection(db, path),
        where('ownerId', '==', currentUid),
        limit(15)
      );
      const snap = await getDocs(q);
      const list: BirthdayBook[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<BirthdayBook, 'id'>),
      }));
      list.sort((a, b) => {
        const at = a.updatedAt?.toMillis?.() ?? 0;
        const bt = b.updatedAt?.toMillis?.() ?? 0;
        return bt - at;
      });
      setBooks(list);
      setActiveBookId((prev) => {
        if (prev && list.some((b) => b.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setLoadingBook(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (giftBookId) {
      setLoadingBook(true);
      setBookLoadError(null);
      getDoc(doc(db, 'books', giftBookId))
        .then((snap) => {
          if (snap.exists()) {
            setGiftBook({
              id: snap.id,
              ...(snap.data() as Omit<BirthdayBook, 'id'>),
            });
          } else {
            setGiftBook(null);
            setBookLoadError('This birthday keepsake was not found or is private.');
          }
        })
        .catch(() => {
          setGiftBook(null);
          setBookLoadError('This birthday keepsake is private or unavailable.');
        })
        .finally(() => setLoadingBook(false));
      return;
    }

    setGiftBook(null);
    if (!uid) {
      setBooks([]);
      setActiveBookId(null);
      setLoadingBook(false);
      return;
    }

    void refreshOwnedBooks(uid);
  }, [authReady, uid, giftBookId, refreshOwnedBooks]);

  const activeCloudBook = useMemo(() => {
    if (giftBookId) return giftBook;
    if (!uid) return null;
    return books.find((b) => b.id === activeBookId) ?? null;
  }, [giftBookId, giftBook, uid, books, activeBookId]);

  const isCloudMode = Boolean(activeCloudBook);
  const activeBook = activeCloudBook ?? localBook;
  const effectiveBookId = activeBook?.id ?? 'local_birthday_gift';

  const [worldData, setWorldData] = useState<PeanutsWorldData>(() =>
    loadWorldData(effectiveBookId)
  );

  useEffect(() => {
    let active = true;
    const loaded = loadWorldData(effectiveBookId);
    setWorldData(loaded);
    void loadWorldDataBackup(effectiveBookId).then((backup) => {
      if (!active || !backup) return;
      setWorldData(backup);
    });
    return () => {
      active = false;
    };
  }, [effectiveBookId]);

  useEffect(() => {
    if (!activeCloudBook) {
      setCloudNotes([]);
      setCloudAttachments({});
      return;
    }

    setCloudAttachments({});
    const notesPath = `books/${activeCloudBook.id}/notes`;
    const notesQuery = query(
      collection(db, notesPath),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      notesQuery,
      (snapshot) => {
        const loaded: BirthdayNote[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<BirthdayNote, 'id'>),
        }));
        setCloudNotes(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, notesPath);
      }
    );

    return unsubscribe;
  }, [activeCloudBook?.id]);

  const fetchAttachmentsForNote = useCallback(
    async (bookId: string, noteId: string) => {
      if (cloudAttachments[noteId]) return;
      setLoadingAttIds((prev) => ({ ...prev, [noteId]: true }));
      const path = `books/${bookId}/notes/${noteId}/attachments`;
      try {
        const snap = await getDocs(
          query(collection(db, path), orderBy('createdAt', 'asc'), limit(6))
        );
        const list: NoteAttachment[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<NoteAttachment, 'id'>),
        }));
        setCloudAttachments((prev) => ({ ...prev, [noteId]: list }));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      } finally {
        setLoadingAttIds((prev) => ({ ...prev, [noteId]: false }));
      }
    },
    [cloudAttachments]
  );

  useEffect(() => {
    if (!activeCloudBook) return;
    for (const note of cloudNotes) {
      if (
        note.attachmentCount > 0 &&
        !cloudAttachments[note.id] &&
        !loadingAttIds[note.id]
      ) {
        void fetchAttachmentsForNote(activeCloudBook.id, note.id);
      }
    }
  }, [
    activeCloudBook,
    cloudNotes,
    cloudAttachments,
    loadingAttIds,
    fetchAttachmentsForNote,
  ]);

  const notes = isCloudMode ? cloudNotes : localNotes;
  const attachmentsByNote = isCloudMode ? cloudAttachments : localAttachments;

  const canWrite = false;
  const honoreeName = activeBook?.honoreeName ?? 'You';
  const defaultAuthorName = user?.displayName || 'From Me';

  return (
    <div className="min-h-screen text-[#1A1917] relative">
      <ConfettiCanvas burstKey={0} />

      {loadingBook && !activeBook ? (
        <main className="min-h-screen flex items-center justify-center p-6">
          <div className="comic-panel p-8 text-center">
            <p className="font-hand text-2xl text-[#5C5852]">
              Opening Snoopy’s neighbourhood...
            </p>
          </div>
        </main>
      ) : giftBookId && bookLoadError ? (
        <main className="min-h-screen flex items-center justify-center p-6">
          <div className="comic-panel p-8 max-w-md w-full text-center">
            <h1 className="font-display text-2xl font-bold mb-2">
              This birthday keepsake is private
            </h1>
            <p className="text-sm text-[#5C5852] mb-6">{bookLoadError}</p>
            <button
              type="button"
              onClick={() => {
                window.location.hash = '';
              }}
              className="comic-btn-primary px-5 py-2.5 text-sm font-semibold rounded cursor-pointer"
            >
              Open Birthday Keepsake
            </button>
          </div>
        </main>
      ) : scene === 'opening' ? (
        <OpeningScene
          honoreeName={honoreeName}
          greetingText={worldData.settings.openingGreeting}
          onEnterNeighbourhood={() => setScene('neighbourhood')}
        />
      ) : scene === 'neighbourhood' ? (
        <NeighbourhoodMap
          honoreeName={honoreeName}
          onSelectScene={(target) => setScene(target)}
          onOpenOpening={() => setScene('opening')}
        />
      ) : scene === 'doghouse' ? (
        <DoghouseScene
          items={worldData.doghouseItems}
          onUpdateItem={noop}
          notes={notes}
          attachmentsByNote={attachmentsByNote}
          canWrite={canWrite}
          onBack={() => setScene('neighbourhood')}
          onOpenComposer={noop}
          onEditNote={noop}
          onDeleteNote={noop}
          onOpenLightbox={(att) => setLightboxAttachment(att)}
          onSaveNote={noopAsync}
        />
      ) : scene === 'mailbox' ? (
        <MailboxScene
          defaultAuthorName={defaultAuthorName}
          letters={worldData.mailboxLetters}
          onUpdateLetters={noop}
          notes={notes}
          attachmentsByNote={attachmentsByNote}
          canWrite={canWrite}
          onBack={() => setScene('neighbourhood')}
          onEditNote={noop}
          onDeleteNote={noop}
          onOpenLightbox={(att) => setLightboxAttachment(att)}
        />
      ) : scene === 'comic' ? (
        <FriendshipComicScene
          defaultAuthorName={defaultAuthorName}
          hiddenStarterPanelIds={worldData.hiddenStarterPanelIds}
          onHideStarterPanel={noop}
          notes={notes}
          attachmentsByNote={attachmentsByNote}
          canWrite={canWrite}
          onBack={() => setScene('neighbourhood')}
          onOpenComposer={noop}
          onEditNote={noop}
          onDeleteNote={noop}
          onSaveNote={noopAsync}
        />
      ) : scene === 'picnic' ? (
        <PicnicScene
          items={worldData.picnicItems}
          onUpdateItem={noop}
          canWrite={canWrite}
          onBack={() => setScene('neighbourhood')}
        />
      ) : scene === 'typewriter' ? (
        <TypewriterScene
          typewriterNotes={worldData.typewriterNotes}
          onUpdateTypewriterNotes={noop}
          notes={notes}
          canWrite={canWrite}
          onBack={() => setScene('neighbourhood')}
          onEditNote={noop}
          onDeleteNote={noop}
        />
      ) : scene === 'music' ? (
        <MusicCornerScene
          settings={worldData.settings}
          onUpdateSettings={noop}
          canWrite={canWrite}
          onBack={() => setScene('neighbourhood')}
        />
      ) : (
        <FinalLetterScene
          honoreeName={honoreeName}
          settings={worldData.settings}
          onUpdateSettings={noop}
          canWrite={canWrite}
          onBack={() => setScene('neighbourhood')}
        />
      )}

      <LightboxModal
        attachment={lightboxAttachment}
        onClose={() => setLightboxAttachment(null)}
      />
    </div>
  );
}
