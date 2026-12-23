import { ArrowLeft, Check, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  COMIC_ASSETS,
  type BirthdayNote,
  type MailboxLetterItem,
  type NoteAttachment,
} from '../types';
import { DEFAULT_MAILBOX_LETTERS } from '../utils/peanutsWorldStore';
import { playChirp, playFlagSnap, playPaperRustle, playWaxPop } from '../utils/soundFx';
import {
  ComicEnvelopeArt,
  EnvelopeOpeningStage,
  SnoopySketchSmall,
  WoodstockFlutter,
} from './PeanutsDrawings';

interface MailboxSceneProps {
  defaultAuthorName: string;
  letters: MailboxLetterItem[];
  onUpdateLetters: (
    updater: (prev: MailboxLetterItem[]) => MailboxLetterItem[]
  ) => void;
  notes: BirthdayNote[];
  attachmentsByNote: Record<string, NoteAttachment[]>;
  canWrite: boolean;
  onBack: () => void;
  onEditNote: (note: BirthdayNote) => void;
  onDeleteNote: (note: BirthdayNote) => void;
  onOpenLightbox: (att: NoteAttachment) => void;
  openedMailIds: string[];
  onMarkMailOpened: (id: string) => void;
  onDiscoverSecret: (id: string) => void;
  onCelebrate?: () => void;
}

interface DisplayEnvelope {
  id: string;
  title: string;
  body: string;
  authorName: string;
  isWorldLetter: boolean;
  savedNote?: BirthdayNote;
  unlockDate?: string;
  dayLabel?: string;
  sealColor?: string;
}

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function MailboxScene({
  defaultAuthorName,
  letters,
  onUpdateLetters,
  notes,
  attachmentsByNote,
  canWrite,
  onBack,
  onEditNote,
  onDeleteNote,
  onOpenLightbox,
  openedMailIds,
  onMarkMailOpened,
  onDiscoverSecret,
  onCelebrate,
}: MailboxSceneProps) {
  const todayIso = getLocalTodayIso();

  const customNoteLetters = notes.filter(
    (n) =>
      n.category === 'letter' &&
      n.stamp !== 'suppertime' &&
      !letters.some((d) => d.title === n.title && d.body === n.body) &&
      !DEFAULT_MAILBOX_LETTERS.some(
        (d) => d.title === n.title && d.body === n.body
      )
  );

  const allEnvelopes: DisplayEnvelope[] = [
    ...letters.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      authorName: item.authorName,
      isWorldLetter: true,
      unlockDate: item.unlockDate,
      dayLabel: item.dayLabel,
      sealColor: item.sealColor,
    })),
    ...customNoteLetters.map((n) => ({
      id: `note_${n.id}`,
      title: n.title,
      body: n.body,
      authorName: n.authorName,
      isWorldLetter: false,
      savedNote: n,
    })),
  ];

  // Sort Dec 1 -> Dec 25 cleanly for the full 25-day Advent Countdown
  const countdownEnvelopes = allEnvelopes
    .filter((e) => Boolean(e.unlockDate))
    .sort((a, b) => (a.unlockDate || '').localeCompare(b.unlockDate || ''));
  const keepsakeEnvelopes = allEnvelopes.filter((e) => !e.unlockDate);

  const [filterTab, setFilterTab] = useState<'all' | 'countdown' | 'keepsake'>('all');
  const [openEnvelopeId, setOpenEnvelopeId] = useState<string | null>(null);
  const [peekConfirmId, setPeekConfirmId] = useState<string | null>(null);
  const [openingAnimation, setOpeningAnimation] = useState(false);
  const [composingNew, setComposingNew] = useState(false);
  const [editingLetter, setEditingLetter] = useState(false);

  // Interactive red mailbox flag mechanic (hides Woodstock's sorting log!)
  const [flagRaised, setFlagRaised] = useState(false);
  const [flagFlips, setFlagFlips] = useState(0);
  const [woodstockTaps, setWoodstockTaps] = useState(0);

  const [draftTitle, setDraftTitle] = useState('');
  const [draftAuthor, setDraftAuthor] = useState(defaultAuthorName);
  const [draftBody, setDraftBody] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const timerRef = useRef<number | null>(null);
  const rustleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (rustleTimerRef.current) window.clearTimeout(rustleTimerRef.current);
    };
  }, []);

  const activeEnvelope = allEnvelopes.find((e) => e.id === openEnvelopeId) ?? null;
  const peekEnvelope = allEnvelopes.find((e) => e.id === peekConfirmId) ?? null;
  const modalOpen = Boolean(activeEnvelope || composingNew || peekEnvelope);

  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (timerRef.current) window.clearTimeout(timerRef.current);
        if (rustleTimerRef.current) window.clearTimeout(rustleTimerRef.current);
        setOpeningAnimation(false);
        setOpenEnvelopeId(null);
        setPeekConfirmId(null);
        setComposingNew(false);
        setEditingLetter(false);
        setFormError(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen]);

  const actuallyOpenEnvelope = (env: DisplayEnvelope) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (rustleTimerRef.current) window.clearTimeout(rustleTimerRef.current);
    playWaxPop();
    rustleTimerRef.current = window.setTimeout(() => playPaperRustle(), 160);

    setPeekConfirmId(null);
    setComposingNew(false);
    setEditingLetter(false);
    setFormError(null);
    setJustSaved(false);
    setOpenEnvelopeId(env.id);
    onMarkMailOpened(env.id);

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setOpeningAnimation(false);
      if (env.id === 'dec_25' || env.id === 'dec_08') onCelebrate?.();
      return;
    }

    setOpeningAnimation(true);
    timerRef.current = window.setTimeout(() => {
      setOpeningAnimation(false);
      if (env.id === 'dec_25' || env.id === 'dec_08') onCelebrate?.();
    }, 640);
  };

  const handleClickEnvelope = (env: DisplayEnvelope) => {
    const isFuture = Boolean(env.unlockDate && env.unlockDate > todayIso);
    const alreadyOpened = openedMailIds.includes(env.id);
    if (isFuture && !alreadyOpened) {
      playPaperRustle();
      setPeekConfirmId(env.id);
      return;
    }
    actuallyOpenEnvelope(env);
  };

  const handleFlagToggle = () => {
    playFlagSnap();
    setFlagRaised((r) => !r);
    const next = flagFlips + 1;
    setFlagFlips(next);
    if (next >= 3) {
      setFlagFlips(0);
      onDiscoverSecret('secret_mailbox_log');
    }
  };

  const handleWoodstockTap = () => {
    playChirp();
    const next = woodstockTaps + 1;
    setWoodstockTaps(next);
    if (next >= 3) {
      setWoodstockTaps(0);
      onDiscoverSecret('secret_mailbox_log');
    }
  };

  const handleStartComposeNew = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setOpeningAnimation(false);
    setOpenEnvelopeId(null);
    setPeekConfirmId(null);
    setEditingLetter(false);
    setFormError(null);
    setJustSaved(false);
    setDraftTitle('');
    setDraftAuthor(defaultAuthorName);
    setDraftBody('');
    setComposingNew(true);
  };

  const handleStartEdit = (env: DisplayEnvelope) => {
    setFormError(null);
    setJustSaved(false);
    setDraftTitle(env.title);
    setDraftAuthor(env.authorName);
    setDraftBody(env.body);
    setEditingLetter(true);
  };

  const handleCloseModal = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (rustleTimerRef.current) window.clearTimeout(rustleTimerRef.current);
    setOpeningAnimation(false);
    setOpenEnvelopeId(null);
    setPeekConfirmId(null);
    setComposingNew(false);
    setEditingLetter(false);
    setFormError(null);
  };

  const handleSaveLetterForm = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = draftTitle.trim().slice(0, 120);
    const cleanAuthor = (draftAuthor.trim() || defaultAuthorName).slice(0, 80);
    const cleanBody = draftBody.trim().slice(0, 15000);

    if (!cleanTitle) {
      setFormError('Please give this envelope a label.');
      return;
    }
    if (!cleanBody) {
      setFormError('Please write your letter before saving.');
      return;
    }

    if (composingNew) {
      const newId = `mail_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const newLetter: MailboxLetterItem = {
        id: newId,
        title: cleanTitle,
        authorName: cleanAuthor,
        body: cleanBody,
      };
      onUpdateLetters((prev) => [...prev, newLetter]);
      setComposingNew(false);
      setEditingLetter(false);
      setOpenEnvelopeId(newId);
      setJustSaved(true);
      return;
    }

    if (activeEnvelope && activeEnvelope.isWorldLetter) {
      onUpdateLetters((prev) =>
        prev.map((item) =>
          item.id === activeEnvelope.id
            ? {
                ...item,
                title: cleanTitle,
                authorName: cleanAuthor,
                body: cleanBody,
              }
            : item
        )
      );
      setEditingLetter(false);
      setJustSaved(true);
    }
  };

  const handleDeleteEnvelope = (env: DisplayEnvelope) => {
    if (env.isWorldLetter) {
      onUpdateLetters((prev) => prev.filter((item) => item.id !== env.id));
      handleCloseModal();
    } else if (env.savedNote) {
      const target = env.savedNote;
      handleCloseModal();
      onDeleteNote(target);
    }
  };

  const handleRestoreDefaults = () => {
    onUpdateLetters((prev) => {
      const existingIds = new Set(prev.map((l) => l.id));
      const missing = DEFAULT_MAILBOX_LETTERS.filter(
        (d) => !existingIds.has(d.id)
      );
      return [...prev, ...missing];
    });
  };

  const readCountdownCount = countdownEnvelopes.filter((e) =>
    openedMailIds.includes(e.id)
  ).length;

  const renderEnvelopeCard = (env: DisplayEnvelope) => {
    const isToday = Boolean(env.unlockDate && env.unlockDate === todayIso);
    const isFuture = Boolean(env.unlockDate && env.unlockDate > todayIso);
    const wasOpened = openedMailIds.includes(env.id);

    return (
      <button
        key={env.id}
        type="button"
        onClick={() => handleClickEnvelope(env)}
        className="group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D93829]"
      >
        <ComicEnvelopeArt
          label={env.title}
          isOpen={openEnvelopeId === env.id}
          dayLabel={env.dayLabel}
          sealColor={env.sealColor}
          isToday={isToday}
          isFuture={isFuture}
          wasOpened={wasOpened}
        />
      </button>
    );
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1A1917] pb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-hand text-xl text-[#1A1917] hover:text-[#D93829] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Neighbourhood</span>
          </button>

          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
              The Red Mailbox
            </h1>
            {canWrite && (
              <button
                type="button"
                onClick={handleStartComposeNew}
                className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Write New Letter</span>
              </button>
            )}
          </div>
        </div>

        {/* Illustrated Mailbox Hero + Envelopes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Bright Red Mailbox with Interactive Mechanical Flag */}
          <div className="lg:col-span-4 comic-panel bg-[#FAF7F0] p-4 flex flex-col gap-3 lg:sticky lg:top-6">
            <div className="relative aspect-[4/3] w-full border-2 border-[#1A1917] overflow-hidden bg-white">
              <img
                src={COMIC_ASSETS.peanutsMailbox}
                alt="Bright red neighbourhood mailbox with Woodstock sitting on top"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.12]"
              />

              {/* Subtle Interactive Red Metal Mailbox Flag (flip 3 times for secret log!) */}
              <button
                type="button"
                onClick={handleFlagToggle}
                aria-label={flagRaised ? 'Lower mailbox flag' : 'Raise mailbox flag'}
                title={flagRaised ? 'Flag up' : 'Flag down'}
                className="absolute right-3 bottom-3 w-10 h-14 flex flex-col items-center justify-end cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#D93829]"
              >
                <div
                  style={{
                    transformOrigin: 'bottom center',
                    transform: flagRaised ? 'rotate(0deg)' : 'rotate(-86deg)',
                    transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="flex flex-col items-center"
                >
                  <div className="w-6 h-4 bg-[#D93829] border-2 border-[#1A1917] -mr-3 shadow-[1px_1px_0px_#1A1917]" />
                  <div className="w-1.5 h-9 bg-[#1A1917]" />
                </div>
                <div className="w-3 h-3 rounded-full bg-[#FAF7F0] border-2 border-[#1A1917] -mt-1.5" />
              </button>
            </div>

            <div className="flex items-center gap-2.5 px-1">
              <button
                type="button"
                onClick={handleWoodstockTap}
                aria-label="Woodstock sorting mail"
                className="shrink-0 cursor-pointer hover:scale-110 transition-transform"
              >
                <WoodstockFlutter className="w-10 h-9" />
              </button>
              <p className="font-hand text-lg text-[#1A1917] leading-snug">
                Twenty-five daily envelopes from December 1st straight to Christmas Day—sorted by hand.
              </p>
            </div>

            {/* Compact 25-Day Advent Stamp Grid */}
            <div className="border-t border-[#1A1917]/15 pt-3 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-mono text-[#5C5852] tabular-nums">
                <span>Dec 1–25 calendar</span>
                <span>
                  {readCountdownCount} of {countdownEnvelopes.length} opened
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {countdownEnvelopes.map((env, i) => {
                  const dayNum = i + 1;
                  const isToday = env.unlockDate === todayIso;
                  const isFuture = Boolean(env.unlockDate && env.unlockDate > todayIso);
                  const opened = openedMailIds.includes(env.id);
                  return (
                    <button
                      key={env.id}
                      type="button"
                      onClick={() => handleClickEnvelope(env)}
                      title={env.title}
                      className={`h-8 text-xs font-mono tabular-nums border cursor-pointer transition-all hover:-translate-y-0.5 ${
                        isToday
                          ? 'bg-[#D93829] text-white border-[#1A1917] font-bold shadow-[2px_2px_0px_#1A1917]'
                          : opened
                            ? 'bg-[#E6EFE4] text-[#2F6B3B] border-[#2F6B3B]'
                            : isFuture
                              ? 'bg-[#F2ECE1] text-[#5C5852] border-[#1A1917]/40'
                              : 'bg-white text-[#1A1917] border-[#1A1917] hover:bg-[#FFF8DF]'
                      }`}
                    >
                      {dayNum}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Envelopes Collection */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Clean Interactive Filter Controls */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `All Mail (${allEnvelopes.length})` },
                  {
                    id: 'countdown',
                    label: `Countdown: Dec 1–25 (${countdownEnvelopes.length})`,
                  },
                  {
                    id: 'keepsake',
                    label: `Keepsake Letters (${keepsakeEnvelopes.length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold border border-[#1A1917] cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    filterTab === tab.id
                      ? 'bg-[#1A1917] text-white'
                      : 'bg-white text-[#1A1917] hover:bg-[#F2ECE1]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {allEnvelopes.length === 0 ? (
              <div className="comic-panel bg-[#FAF7F0] p-8 text-center flex flex-col items-center gap-4">
                <p className="font-hand text-2xl text-[#1A1917]">
                  The mailbox is empty right now.
                </p>
                {canWrite && (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleStartComposeNew}
                      className="comic-btn-primary px-4 py-2 text-xs font-semibold rounded cursor-pointer"
                    >
                      Write a New Letter
                    </button>
                    <button
                      type="button"
                      onClick={handleRestoreDefaults}
                      className="comic-btn-secondary px-4 py-2 text-xs font-semibold rounded inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore Default Letters</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {(filterTab === 'all' || filterTab === 'countdown') &&
                  countdownEnvelopes.length > 0 && (
                    <section className="flex flex-col gap-3">
                      <div className="border-b border-[#1A1917]/25 pb-2 flex items-baseline justify-between gap-2">
                        <h2 className="font-display text-xl font-bold text-[#1A1917]">
                          Countdown to December 25th
                        </h2>
                        <span className="font-mono text-xs text-[#5C5852]">
                          One letter a day · Dec 1–25
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {countdownEnvelopes.map(renderEnvelopeCard)}
                      </div>
                    </section>
                  )}

                {(filterTab === 'all' || filterTab === 'keepsake') &&
                  keepsakeEnvelopes.length > 0 && (
                    <section className="flex flex-col gap-3">
                      <div className="border-b border-[#1A1917]/25 pb-2 flex items-baseline justify-between gap-2">
                        <h2 className="font-display text-xl font-bold text-[#1A1917]">
                          Keepsake Letters
                        </h2>
                        <span className="font-mono text-xs text-[#5C5852]">
                          Open any time
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {keepsakeEnvelopes.map(renderEnvelopeCard)}
                      </div>
                    </section>
                  )}
              </>
            )}
          </div>
        </div>

        {/* Unfolding Opened Letter Modal / Peek Confirmation / New Letter Sheet */}
        {modalOpen &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={
                peekEnvelope
                  ? `Sealed until ${peekEnvelope.dayLabel}`
                  : composingNew
                    ? 'Write New Letter'
                    : activeEnvelope?.title ?? 'Letter'
              }
              className="fixed inset-0 z-[60] bg-[#1A1917]/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
              onClick={handleCloseModal}
            >
            {peekEnvelope ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="comic-panel bg-[#FAF7F0] max-w-md w-full p-6 sm:p-8 flex flex-col gap-5 text-center animate-letter-unfold my-auto relative"
              >
                <div className="flex justify-center">
                  <span
                    style={{ backgroundColor: peekEnvelope.sealColor || '#D93829' }}
                    className="w-12 h-12 rounded-full border-2 border-[#1A1917] text-white font-hand text-xl flex items-center justify-center shadow-[2px_2px_0px_#1A1917]"
                  >
                    ✦
                  </span>
                </div>
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[#5C5852]">
                    Sealed for {peekEnvelope.dayLabel}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#1A1917] mt-1">
                    {peekEnvelope.title}
                  </h2>
                  <p className="font-hand text-lg text-[#5C5852] mt-2 leading-snug">
                    Woodstock says this envelope is officially stamped for {peekEnvelope.dayLabel}—want to save the surprise or break the wax seal early?
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="comic-btn-secondary px-5 py-2 text-xs font-semibold rounded cursor-pointer"
                  >
                    Save for {peekEnvelope.dayLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => actuallyOpenEnvelope(peekEnvelope)}
                    className="comic-btn-primary px-5 py-2 text-xs font-semibold rounded cursor-pointer"
                  >
                    Peek early
                  </button>
                </div>
              </div>
            ) : openingAnimation && activeEnvelope ? (
              <div
                className="max-w-md w-full my-auto cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  if (timerRef.current) window.clearTimeout(timerRef.current);
                  setOpeningAnimation(false);
                  if (activeEnvelope.id === 'dec_25' || activeEnvelope.id === 'dec_08') {
                    onCelebrate?.();
                  }
                }}
              >
                <EnvelopeOpeningStage
                  label={activeEnvelope.title}
                  sealColor={activeEnvelope.sealColor}
                />
              </div>
            ) : (
              <div
                className="comic-panel bg-[#FAF7F0] max-w-2xl w-full p-6 sm:p-10 relative animate-letter-unfold my-auto max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-1/3 h-[1px] bg-[#1A1917]/10 pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-2/3 h-[1px] bg-[#1A1917]/10 pointer-events-none"
                />

                <button
                  type="button"
                  onClick={handleCloseModal}
                  aria-label="Close letter"
                  className="absolute top-4 right-4 z-10 w-9 h-9 border-[1.5px] border-[#1A1917] bg-white hover:bg-[#F2ECE1] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                {composingNew || editingLetter ? (
                  <form
                    onSubmit={handleSaveLetterForm}
                    className="flex flex-col gap-4 pt-2 relative z-10"
                  >
                    <h2 className="font-hand text-2xl sm:text-3xl text-[#D93829] pr-10">
                      {composingNew ? 'Write a New Letter' : 'Edit Letter'}
                    </h2>

                    {formError && (
                      <p className="text-xs font-semibold text-[#D93829] bg-white border border-[#D93829] px-3 py-2">
                        {formError}
                      </p>
                    )}

                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Envelope Label
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        placeholder="e.g., A little birthday note"
                        className="w-full px-3.5 py-2 text-lg font-hand bg-white border border-[#1A1917]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Signed By
                      </label>
                      <input
                        type="text"
                        maxLength={80}
                        value={draftAuthor}
                        onChange={(e) => setDraftAuthor(e.target.value)}
                        placeholder="Your name or signature"
                        className="w-full px-3.5 py-2 text-sm bg-white border border-[#1A1917]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Your Letter
                      </label>
                      <textarea
                        rows={7}
                        maxLength={15000}
                        value={draftBody}
                        onChange={(e) => setDraftBody(e.target.value)}
                        placeholder="Write your birthday letter here..."
                        className="w-full px-3.5 py-2.5 text-lg font-hand leading-relaxed bg-white border border-[#1A1917]"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (composingNew) {
                            handleCloseModal();
                          } else {
                            setEditingLetter(false);
                            setFormError(null);
                          }
                        }}
                        className="comic-btn-secondary px-4 py-2 text-xs font-semibold rounded cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="comic-btn-primary px-5 py-2 text-xs font-semibold rounded inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Letter</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  activeEnvelope && (
                    <div className="flex flex-col gap-5 relative z-10">
                      <div className="border-b border-[#1A1917]/20 pb-4 pr-10">
                        <div className="flex items-center gap-3">
                          <p
                            style={{ color: activeEnvelope.sealColor || '#D93829' }}
                            className="text-xs font-mono uppercase tracking-wider"
                          >
                            {activeEnvelope.dayLabel
                              ? `December Countdown · ${activeEnvelope.dayLabel}`
                              : 'Special Delivery'}
                          </p>
                          {justSaved && (
                            <span className="text-xs font-mono text-[#2F6B3B]">
                              · Saved
                            </span>
                          )}
                        </div>
                        <h2 className="font-hand text-3xl sm:text-4xl text-[#1A1917] mt-1">
                          {activeEnvelope.title}
                        </h2>
                      </div>

                      <p className="font-hand text-xl sm:text-2xl leading-[1.65] text-[#1A1917] whitespace-pre-wrap">
                        {activeEnvelope.body}
                      </p>

                      {activeEnvelope.savedNote &&
                        (attachmentsByNote[activeEnvelope.savedNote.id] ?? [])
                          .filter((a) => a.kind === 'image' || a.kind === 'doodle')
                          .map((att) => (
                            <button
                              key={att.id}
                              type="button"
                              onClick={() => onOpenLightbox(att)}
                              className="border-2 border-[#1A1917] overflow-hidden cursor-pointer"
                            >
                              <img
                                src={att.dataUrl}
                                alt={att.caption || att.name}
                                referrerPolicy="no-referrer"
                                className="w-full max-h-72 object-cover"
                              />
                            </button>
                          ))}

                      <div className="pt-4 border-t border-[#1A1917]/20 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <SnoopySketchSmall className="w-11 h-11 shrink-0" />
                          <span className="font-hand text-xl text-[#5C5852]">
                            — {activeEnvelope.authorName}
                          </span>
                        </div>

                        {canWrite && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (activeEnvelope.isWorldLetter) {
                                  handleStartEdit(activeEnvelope);
                                } else if (activeEnvelope.savedNote) {
                                  const target = activeEnvelope.savedNote;
                                  handleCloseModal();
                                  onEditNote(target);
                                }
                              }}
                              className="comic-btn-secondary px-3.5 py-1.5 text-xs font-semibold rounded inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit Letter</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEnvelope(activeEnvelope)}
                              className="comic-btn-secondary px-3 py-1.5 text-xs font-semibold rounded text-[#D93829] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
            </div>,
            document.body
          )}
      </div>
    </main>
  );
}
