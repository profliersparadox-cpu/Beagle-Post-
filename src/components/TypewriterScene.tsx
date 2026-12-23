import {
  ArrowLeft,
  Check,
  ChevronRight,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import {
  COMIC_ASSETS,
  type BirthdayNote,
  type TypewriterNoteItem,
} from '../types';
import { WoodstockFlutter } from './PeanutsDrawings';

interface TypewriterSceneProps {
  typewriterNotes: TypewriterNoteItem[];
  onUpdateTypewriterNotes: (
    updater: (prev: TypewriterNoteItem[]) => TypewriterNoteItem[]
  ) => void;
  notes: BirthdayNote[];
  canWrite: boolean;
  onBack: () => void;
  onEditNote: (note: BirthdayNote) => void;
  onDeleteNote: (note: BirthdayNote) => void;
  onDiscoverSecret: (id: string) => void;
  onCelebrate?: () => void;
}

interface TypedEntry {
  id: string;
  title: string;
  body: string;
  isWorldNote: boolean;
  savedNote?: BirthdayNote;
}

export function TypewriterScene({
  typewriterNotes,
  onUpdateTypewriterNotes,
  notes,
  canWrite,
  onBack,
  onEditNote,
  onDeleteNote,
  onDiscoverSecret,
  onCelebrate,
}: TypewriterSceneProps) {
  const userToastNotes = notes.filter((n) => n.category === 'toast');
  const entries: TypedEntry[] = [
    ...typewriterNotes.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      isWorldNote: true,
    })),
    ...userToastNotes.map((n) => ({
      id: `note_${n.id}`,
      title: n.title,
      body: n.body,
      isWorldNote: false,
      savedNote: n,
    })),
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIdx = entries.length > 0 ? Math.min(activeIndex, entries.length - 1) : 0;
  const currentEntry = entries[safeIdx] ?? null;

  const [typedCount, setTypedCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  const [editingMode, setEditingMode] = useState<'none' | 'add' | 'edit'>('none');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [easterNote, setEasterNote] = useState<string | null>(null);

  useEffect(() => {
    let buffer = '';
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key.length !== 1 || !/[a-zA-Z]/.test(e.key)) return;
      buffer = (buffer + e.key.toUpperCase()).slice(-8);

      if (buffer.endsWith('SNOOPY')) {
        onCelebrate?.();
        setEasterNote(
          'Ding! You typed the secret word SNOOPY — Snoopy drops his supper dish to do a happy dance just for you!'
        );
        buffer = '';
      } else if (buffer.endsWith('LOVE')) {
        onCelebrate?.();
        setEasterNote(
          'Ding! Secret margin note unlocked: P.S. I love you more than extra frosting, late-night talks, and cozy blanket days combined.'
        );
        buffer = '';
      } else if (buffer.endsWith('YODA')) {
        onCelebrate?.();
        setEasterNote(
          'Ding! “Much adoration for you, this whole little neighbourhood holds. Hmm!” — From Yoda.'
        );
        buffer = '';
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCelebrate]);

  useEffect(() => {
    setTypedCount(0);
    setIsTyping(false);
  }, [currentEntry?.id]);

  useEffect(() => {
    if (!isTyping || !currentEntry) return;
    if (typedCount >= currentEntry.body.length) {
      setIsTyping(false);
      return;
    }
    const ch = currentEntry.body[typedCount];
    const delay = ch === '\n' ? 140 : ch === '.' || ch === '!' || ch === '?' ? 110 : 28;
    const timer = window.setTimeout(() => {
      setTypedCount((c) => c + 1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [isTyping, typedCount, currentEntry]);

  const handleStartTyping = () => {
    if (!currentEntry) return;
    if (typedCount >= currentEntry.body.length) {
      setTypedCount(0);
      setIsTyping(true);
    } else if (!isTyping) {
      setIsTyping(true);
    }
  };

  const handleRevealAll = () => {
    if (!currentEntry) return;
    setIsTyping(false);
    setTypedCount(currentEntry.body.length);
  };

  const handleSaveNoteForm = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = draftTitle.trim().slice(0, 120);
    const cleanBody = draftBody.trim().slice(0, 15000);
    if (!cleanTitle || !cleanBody) return;

    if (editingMode === 'add') {
      const newId = `tw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      onUpdateTypewriterNotes((prev) => [
        ...prev,
        { id: newId, title: cleanTitle, body: cleanBody },
      ]);
      setActiveIndex(typewriterNotes.length);
      setEditingMode('none');
    } else if (editingMode === 'edit' && currentEntry?.isWorldNote) {
      onUpdateTypewriterNotes((prev) =>
        prev.map((item) =>
          item.id === currentEntry.id
            ? { ...item, title: cleanTitle, body: cleanBody }
            : item
        )
      );
      setEditingMode('none');
      setTypedCount(cleanBody.length);
      setIsTyping(false);
    }
  };

  const visibleBody = currentEntry
    ? currentEntry.body.slice(0, typedCount)
    : '';
  const hasStarted = typedCount > 0 || isTyping;
  const isFinished = currentEntry ? typedCount >= currentEntry.body.length : false;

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
              Snoopy’s Typewriter Corner
            </h1>
            {canWrite && (
              <button
                type="button"
                onClick={() => {
                  setDraftTitle('');
                  setDraftBody('');
                  setEditingMode('add');
                }}
                className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Note</span>
              </button>
            )}
          </div>
        </div>

        {/* Scene Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Typewriter Illustration */}
          <div className="lg:col-span-5 comic-panel bg-[#FAF7F0] p-4 flex flex-col justify-between gap-4">
            <button
              type="button"
              onClick={handleStartTyping}
              className="group relative aspect-square w-full border-2 border-[#1A1917] overflow-hidden bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D93829]"
            >
              <img
                src={COMIC_ASSETS.typewriter}
                alt="Snoopy sitting at his vintage typewriter with Woodstock perched nearby"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-transform duration-150 ${
                  isTyping
                    ? typedCount % 2 === 0
                      ? 'scale-[1.03] -translate-y-0.5'
                      : 'scale-[1.03] translate-y-0.5'
                    : 'group-hover:scale-[1.02]'
                }`}
              />
              <div className="absolute bottom-3 left-3 right-3 bg-[#FAF7F0]/95 border-2 border-[#1A1917] px-3 py-2 flex items-center justify-between">
                <span className="font-hand text-lg text-[#1A1917]">
                  {isTyping
                    ? 'Click-clack... typing!'
                    : isFinished
                      ? 'Click typewriter to replay'
                      : 'Click the typewriter to start'}
                </span>
                <div className={isTyping ? 'animate-snoopy-dance' : ''}>
                  <WoodstockFlutter className="w-8 h-7 shrink-0" />
                </div>
              </div>
            </button>

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-1.5">
                {entries.map((entry, idx) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      setEditingMode('none');
                      setActiveIndex(idx);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold border border-[#1A1917] cursor-pointer transition-colors tabular-nums ${
                      idx === safeIdx
                        ? 'bg-[#1A1917] text-white'
                        : 'bg-white text-[#1A1917] hover:bg-[#F2ECE1]'
                    }`}
                  >
                    Page {idx + 1}
                  </button>
                ))}
              </div>

              {entries.length > 1 && (
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMode('none');
                      setActiveIndex((i) => (i + 1) % entries.length);
                    }}
                    className="text-xs font-semibold text-[#D93829] inline-flex items-center gap-0.5 hover:underline cursor-pointer"
                  >
                    <span>Next page</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Paper Sheet Output */}
          <div className="lg:col-span-7 comic-panel bg-[#FFFFFF] p-6 sm:p-8 flex flex-col justify-between gap-6">
            {editingMode !== 'none' ? (
              <form
                onSubmit={handleSaveNoteForm}
                className="flex-1 flex flex-col justify-between gap-4 animate-paper-unfold"
              >
                <div className="flex flex-col gap-4">
                  <h2 className="font-hand text-2xl text-[#D93829] border-b border-[#1A1917]/20 pb-2">
                    {editingMode === 'add'
                      ? 'Type a New Note'
                      : 'Edit Typewriter Note'}
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Page Title
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="e.g., It was a bright and sunny birthday morning..."
                      className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAF7F0] border border-[#1A1917]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Message
                    </label>
                    <textarea
                      rows={6}
                      maxLength={15000}
                      value={draftBody}
                      onChange={(e) => setDraftBody(e.target.value)}
                      placeholder="Write a note for Snoopy to type..."
                      className="w-full px-3.5 py-2.5 text-sm font-mono leading-relaxed bg-[#FAF7F0] border border-[#1A1917]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-[#1A1917]/15">
                  <button
                    type="button"
                    onClick={() => setEditingMode('none')}
                    className="comic-btn-secondary px-4 py-2 text-xs font-semibold rounded cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="comic-btn-primary px-5 py-2 text-xs font-semibold rounded inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Page</span>
                  </button>
                </div>
              </form>
            ) : (
              currentEntry && (
                <div
                  key={currentEntry.id}
                  className="flex-1 flex flex-col justify-between gap-6 animate-paper-unfold"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3 border-b border-[#1A1917]/20 pb-3">
                      <div>
                        <p className="text-xs font-mono uppercase tracking-wider text-[#5C5852] tabular-nums">
                          Page {safeIdx + 1} of {entries.length}
                        </p>
                        <h2 className="font-mono text-lg sm:text-xl font-medium text-[#1A1917] mt-1">
                          {currentEntry.title}
                        </h2>
                      </div>

                      {canWrite && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (currentEntry.isWorldNote) {
                                setDraftTitle(currentEntry.title);
                                setDraftBody(currentEntry.body);
                                setEditingMode('edit');
                              } else if (currentEntry.savedNote) {
                                onEditNote(currentEntry.savedNote);
                              }
                            }}
                            aria-label="Edit note"
                            className="p-2 border border-[#1A1917] bg-[#FAF7F0] hover:bg-[#F2ECE1] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (currentEntry.isWorldNote) {
                                onUpdateTypewriterNotes((prev) =>
                                  prev.filter((n) => n.id !== currentEntry.id)
                                );
                              } else if (currentEntry.savedNote) {
                                onDeleteNote(currentEntry.savedNote);
                              }
                            }}
                            aria-label="Delete note"
                            className="p-2 border border-[#1A1917] bg-[#FAF7F0] hover:bg-[#D93829] hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Typewriter Paper Surface */}
                    <div className="min-h-[260px] bg-[#FAF7F0] border border-[#1A1917]/30 p-5 sm:p-7 font-mono text-[15px] leading-[1.85] text-[#1A1917] whitespace-pre-wrap relative">
                      {!hasStarted ? (
                        <span className="text-[#5C5852] italic">
                          Click Snoopy’s typewriter or press “Type Message” to watch Snoopy write...
                        </span>
                      ) : (
                        <>
                          {visibleBody}
                          {!isFinished && (
                            <span
                              aria-hidden="true"
                              className="inline-block w-2 h-4 bg-[#D93829] ml-0.5 align-middle animate-pulse"
                            />
                          )}
                        </>
                      )}

                      {easterNote && (
                        <div className="mt-5 p-3.5 bg-[#FFF9E6] border-[1.5px] border-[#1A1917] shadow-[2px_2px_0px_#D93829] animate-paper-unfold font-hand text-lg text-[#1A1917] leading-snug">
                          {easterNote}
                        </div>
                      )}

                      {/* Concealed crumpled paper ball tucked beside the bottom-right margin */}
                      <button
                        type="button"
                        onClick={() => onDiscoverSecret('secret_typewriter_draft')}
                        aria-label="Crumpled draft beside the paper margin"
                        className="group absolute bottom-2.5 right-3 w-8 h-8 flex items-center justify-center rounded-full opacity-70 hover:opacity-100 hover:scale-115 hover:rotate-12 transition-all cursor-pointer"
                      >
                        <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none">
                          <path
                            d="M8 12L13 6L21 7L26 14L23 23L15 26L7 21L8 12Z"
                            fill="#F2ECE1"
                            stroke="#1A1917"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M11 11L17 15L22 11M13 21L17 15L21 20M9 17L13 15"
                            stroke="#1A1917"
                            strokeWidth="1"
                            strokeLinecap="round"
                            opacity="0.55"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1A1917]/15">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleStartTyping}
                        className="comic-btn-primary px-5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {isFinished ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Type Again</span>
                          </>
                        ) : (
                          <span>{isTyping ? 'Typing...' : 'Type Message'}</span>
                        )}
                      </button>
                      {!isFinished && (
                        <button
                          type="button"
                          onClick={handleRevealAll}
                          className="comic-btn-secondary px-4 py-2 rounded text-xs font-semibold cursor-pointer"
                        >
                          Show Full Page
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
