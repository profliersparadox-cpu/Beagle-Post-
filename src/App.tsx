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
import { AmbientOverlay } from './components/AmbientOverlay';
import { CelebrationRoomScene } from './components/CelebrationRoomScene';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { DoghouseScene } from './components/DoghouseScene';
import { FinalLetterScene } from './components/FinalLetterScene';
import { FriendshipComicScene } from './components/FriendshipComicScene';
import { LightboxModal } from './components/LightboxModal';
import { MailboxScene } from './components/MailboxScene';
import { MusicCornerScene } from './components/MusicCornerScene';
import { NeighbourhoodMap } from './components/NeighbourhoodMap';
import { OpeningScene } from './components/OpeningScene';
import { OurStoryScene } from './components/OurStoryScene';
import { PicnicScene } from './components/PicnicScene';
import { RiddleLedgerModal } from './components/RiddleLedgerModal';
import { SecretTidbitModal } from './components/SecretTidbitModal';
import { SnoopyDressUpScene } from './components/SnoopyDressUpScene';
import { SnoopyFootballScene } from './components/SnoopyFootballScene';
import { StairwellScene } from './components/StairwellScene';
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
  type DoghouseKeepsakeItem,
  type MailboxLetterItem,
  type NoteAttachment,
  type PicnicObjectItem,
  type SceneId,
  type StoryEventItem,
  type TypewriterNoteItem,
  type WorldSettings,
} from './types';
import {
  ALL_SECRETS_BONUS_TIDBIT,
  loadDiscoveredSecrets,
  loadOpenedMailIds,
  loadVisitedScenes,
  markMailOpened,
  markSceneVisited,
  PARTY_ROOM_SECRET,
  saveDiscoveredSecret,
  SECRET_TIDBITS,
  type SecretMeta,
  STAIRWELL_SECRET,
  SUNSET_STAR_SECRET,
} from './utils/discoveryStore';
import {
  DEFAULT_BOOK,
  DEFAULT_NOTES,
  loadLocalKeepsake,
} from './utils/localStore';
import {
  loadWorldData,
  loadWorldDataBackup,
  type PeanutsWorldData,
  saveWorldData,
} from './utils/peanutsWorldStore';
import { playSecretChime } from './utils/soundFx';

function parseGiftHash(): string | null {
  const hash = window.location.hash || '';
  const match = hash.match(/^#gift=([a-zA-Z0-9_-]+)$/);
  return match ? match[1] : null;
}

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

  // Interactive discovery, snowfall, confetti, and secret tidbit state
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [discoveredSecrets, setDiscoveredSecrets] = useState<string[]>(() =>
    loadDiscoveredSecrets()
  );
  const [openedMailIds, setOpenedMailIds] = useState<string[]>(() =>
    loadOpenedMailIds()
  );
  const [visitedScenes, setVisitedScenes] = useState<SceneId[]>(() =>
    loadVisitedScenes()
  );
  const [activeTidbit, setActiveTidbit] = useState<SecretMeta | null>(null);
  const [activeTidbitIsNew, setActiveTidbitIsNew] = useState(false);
  const [pendingGrandReward, setPendingGrandReward] = useState(false);
  const [riddleLedgerOpen, setRiddleLedgerOpen] = useState(false);

  const triggerCelebrate = useCallback(() => {
    setConfettiBurstKey((k) => k + 1);
  }, []);

  const handleSelectScene = useCallback((target: SceneId) => {
    setScene(target);
    if (target !== 'opening' && target !== 'neighbourhood') {
      setVisitedScenes(markSceneVisited(target));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDiscoverSecret = useCallback((id: string) => {
    const tidbit = [
      ...SECRET_TIDBITS,
      SUNSET_STAR_SECRET,
      PARTY_ROOM_SECRET,
      STAIRWELL_SECRET,
    ].find((t) => t.id === id);
    if (!tidbit) return;

    const current = loadDiscoveredSecrets();
    const already = current.includes(id);
    const next = already ? current : saveDiscoveredSecret(id);

    setDiscoveredSecrets(next);
    setActiveTidbitIsNew(!already);
    setActiveTidbit(tidbit);
    playSecretChime();

    if (
      !already &&
      id !== SUNSET_STAR_SECRET.id &&
      id !== PARTY_ROOM_SECRET.id &&
      id !== STAIRWELL_SECRET.id &&
      SECRET_TIDBITS.every((t) => next.includes(t.id))
    ) {
      setPendingGrandReward(true);
      setConfettiBurstKey((k) => k + 1);
    }
  }, []);

  const handleCloseTidbit = useCallback(() => {
    if (pendingGrandReward) {
      setPendingGrandReward(false);
      setActiveTidbitIsNew(true);
      setActiveTidbit(ALL_SECRETS_BONUS_TIDBIT);
      playSecretChime();
      setConfettiBurstKey((k) => k + 1);
      return;
    }
    setActiveTidbit(null);
  }, [pendingGrandReward]);

  const handleMarkMailOpened = useCallback((id: string) => {
    setOpenedMailIds(markMailOpened(id));
  }, []);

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

  const handleUpdateWorldData = useCallback(
    (updater: (prev: PeanutsWorldData) => PeanutsWorldData) => {
      setWorldData((prev) => {
        const next = updater(prev);
        saveWorldData(effectiveBookId, next);
        return next;
      });
    },
    [effectiveBookId]
  );

  const handleUpdateDoghouseItem = useCallback(
    (updated: DoghouseKeepsakeItem) => {
      handleUpdateWorldData((prev) => ({
        ...prev,
        doghouseItems: prev.doghouseItems.map((item) =>
          item.id === updated.id ? updated : item
        ),
      }));
    },
    [handleUpdateWorldData]
  );

  const handleUpdatePicnicItem = useCallback(
    (updated: PicnicObjectItem) => {
      handleUpdateWorldData((prev) => ({
        ...prev,
        picnicItems: prev.picnicItems.map((item) =>
          item.id === updated.id ? updated : item
        ),
      }));
    },
    [handleUpdateWorldData]
  );

  const handleUpdateMailboxLetters = useCallback(
    (updater: (prev: MailboxLetterItem[]) => MailboxLetterItem[]) => {
      handleUpdateWorldData((prev) => ({
        ...prev,
        mailboxLetters: updater(prev.mailboxLetters),
      }));
    },
    [handleUpdateWorldData]
  );

  const handleUpdateTypewriterNotes = useCallback(
    (updater: (prev: TypewriterNoteItem[]) => TypewriterNoteItem[]) => {
      handleUpdateWorldData((prev) => ({
        ...prev,
        typewriterNotes: updater(prev.typewriterNotes),
      }));
    },
    [handleUpdateWorldData]
  );

  const handleUpdateStoryEvents = useCallback(
    (updater: (prev: StoryEventItem[]) => StoryEventItem[]) => {
      handleUpdateWorldData((prev) => ({
        ...prev,
        storyEvents: updater(prev.storyEvents),
      }));
    },
    [handleUpdateWorldData]
  );

  const handleHideStarterPanel = useCallback(
    (id: string) => {
      handleUpdateWorldData((prev) => ({
        ...prev,
        hiddenStarterPanelIds: prev.hiddenStarterPanelIds.includes(id)
          ? prev.hiddenStarterPanelIds
          : [...prev.hiddenStarterPanelIds, id],
      }));
    },
    [handleUpdateWorldData]
  );

  const handleUpdateSettings = useCallback(
    (partial: Partial<WorldSettings>) => {
      handleUpdateWorldData((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
    },
    [handleUpdateWorldData]
  );

  const handleNoopComposer = useCallback(() => {}, []);
  const handleNoopNote = useCallback((_note: BirthdayNote) => {}, []);
  const handleNoopSaveNote = useCallback(async () => {}, []);

  return (
    <div className="min-h-screen text-[#1A1917] relative">
      <AmbientOverlay enabled={snowEnabled} />
      <ConfettiCanvas burstKey={confettiBurstKey} />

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
          onEnterNeighbourhood={() => handleSelectScene('neighbourhood')}
          onDiscoverSecret={handleDiscoverSecret}
        />
      ) : scene === 'neighbourhood' ? (
        <NeighbourhoodMap
          honoreeName={honoreeName}
          onSelectScene={handleSelectScene}
          onOpenOpening={() => handleSelectScene('opening')}
          onDiscoverSecret={handleDiscoverSecret}
          discoveredSecrets={discoveredSecrets}
          visitedScenes={visitedScenes}
          snowEnabled={snowEnabled}
          onToggleSnow={() => setSnowEnabled((s) => !s)}
          onOpenRiddles={() => setRiddleLedgerOpen(true)}
          onCelebrate={triggerCelebrate}
        />
      ) : scene === 'doghouse' ? (
        <DoghouseScene
          items={worldData.doghouseItems}
          onUpdateItem={handleUpdateDoghouseItem}
          notes={notes}
          attachmentsByNote={attachmentsByNote}
          canWrite={canWrite}
          onBack={() => handleSelectScene('neighbourhood')}
          onOpenComposer={handleNoopComposer}
          onEditNote={handleNoopNote}
          onDeleteNote={handleNoopNote}
          onOpenLightbox={(att) => setLightboxAttachment(att)}
          onSaveNote={handleNoopSaveNote}
          onDiscoverSecret={handleDiscoverSecret}
        />
      ) : scene === 'mailbox' ? (
        <MailboxScene
          defaultAuthorName={defaultAuthorName}
          letters={worldData.mailboxLetters}
          onUpdateLetters={handleUpdateMailboxLetters}
          notes={notes}
          attachmentsByNote={attachmentsByNote}
          canWrite={canWrite}
          onBack={() => handleSelectScene('neighbourhood')}
          onEditNote={handleNoopNote}
          onDeleteNote={handleNoopNote}
          onOpenLightbox={(att) => setLightboxAttachment(att)}
          openedMailIds={openedMailIds}
          onMarkMailOpened={handleMarkMailOpened}
          onDiscoverSecret={handleDiscoverSecret}
          onCelebrate={triggerCelebrate}
        />
      ) : scene === 'story' ? (
        <OurStoryScene
          events={worldData.storyEvents}
          onUpdateEvents={handleUpdateStoryEvents}
          canWrite={canWrite}
          onBack={() => handleSelectScene('neighbourhood')}
        />
      ) : scene === 'dressup' ? (
        <SnoopyDressUpScene
          honoreeName={honoreeName}
          onBack={() => handleSelectScene('neighbourhood')}
          onCelebrate={triggerCelebrate}
        />
      ) : scene === 'football' ? (
        <SnoopyFootballScene
          onBack={() => handleSelectScene('neighbourhood')}
          onCelebrate={triggerCelebrate}
        />
      ) : scene === 'stairwell' ? (
        <StairwellScene
          onBack={() => handleSelectScene('neighbourhood')}
          onCelebrate={triggerCelebrate}
          onDiscoverSecret={handleDiscoverSecret}
        />
      ) : scene === 'comic' ? (
        <FriendshipComicScene
          defaultAuthorName={defaultAuthorName}
          hiddenStarterPanelIds={worldData.hiddenStarterPanelIds}
          onHideStarterPanel={handleHideStarterPanel}
          notes={notes}
          attachmentsByNote={attachmentsByNote}
          canWrite={canWrite}
          onBack={() => handleSelectScene('neighbourhood')}
          onOpenComposer={handleNoopComposer}
          onEditNote={handleNoopNote}
          onDeleteNote={handleNoopNote}
          onSaveNote={handleNoopSaveNote}
          onDiscoverSecret={handleDiscoverSecret}
        />
      ) : scene === 'picnic' ? (
        <PicnicScene
          items={worldData.picnicItems}
          onUpdateItem={handleUpdatePicnicItem}
          canWrite={canWrite}
          onBack={() => handleSelectScene('neighbourhood')}
          onDiscoverSecret={handleDiscoverSecret}
        />
      ) : scene === 'typewriter' ? (
        <TypewriterScene
          typewriterNotes={worldData.typewriterNotes}
          onUpdateTypewriterNotes={handleUpdateTypewriterNotes}
          notes={notes}
          canWrite={canWrite}
          onBack={() => handleSelectScene('neighbourhood')}
          onEditNote={handleNoopNote}
          onDeleteNote={handleNoopNote}
          onDiscoverSecret={handleDiscoverSecret}
          onCelebrate={triggerCelebrate}
        />
      ) : scene === 'music' ? (
        <MusicCornerScene
          settings={worldData.settings}
          onUpdateSettings={handleUpdateSettings}
          canWrite={canWrite}
          onBack={() => handleSelectScene('neighbourhood')}
          onDiscoverSecret={handleDiscoverSecret}
        />
      ) : scene === 'celebration' ? (
        <CelebrationRoomScene
          honoreeName={honoreeName}
          onBack={() => handleSelectScene('neighbourhood')}
          onCelebrate={triggerCelebrate}
          onDiscoverSecret={handleDiscoverSecret}
        />
      ) : (
        <FinalLetterScene
          honoreeName={honoreeName}
          settings={worldData.settings}
          onUpdateSettings={handleUpdateSettings}
          canWrite={canWrite}
          onBack={() => handleSelectScene('neighbourhood')}
          onCelebrate={triggerCelebrate}
          onDiscoverSecret={handleDiscoverSecret}
        />
      )}

      <LightboxModal
        attachment={lightboxAttachment}
        onClose={() => setLightboxAttachment(null)}
      />

      <RiddleLedgerModal
        open={riddleLedgerOpen}
        discoveredIds={discoveredSecrets}
        onClose={() => setRiddleLedgerOpen(false)}
        onSelectFound={(tidbit) => {
          setRiddleLedgerOpen(false);
          setActiveTidbitIsNew(false);
          setActiveTidbit(tidbit);
          playSecretChime();
        }}
      />

      <SecretTidbitModal
        tidbit={activeTidbit}
        isNew={activeTidbitIsNew}
        onClose={handleCloseTidbit}
      />
    </div>
  );
}
