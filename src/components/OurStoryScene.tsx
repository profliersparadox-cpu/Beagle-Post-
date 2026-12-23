import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { COMIC_ASSETS, type StoryEventItem } from '../types';
import { compressImageFile } from '../utils/attachments';
import { playPaperRustle } from '../utils/soundFx';
import { SnoopySketchSmall, WoodstockFlutter } from './PeanutsDrawings';

interface OurStorySceneProps {
  events: StoryEventItem[];
  onUpdateEvents: (updater: (prev: StoryEventItem[]) => StoryEventItem[]) => void;
  canWrite: boolean;
  onBack: () => void;
}

const ART_CHOICES = [
  { label: 'Flowers', url: COMIC_ASSETS.holdingFlowers },
  { label: 'Picnic', url: COMIC_ASSETS.peanutsPicnic },
  { label: 'Music', url: COMIC_ASSETS.peanutsMusic },
  { label: 'Doghouse', url: COMIC_ASSETS.peanutsDoghouseCozy },
  { label: 'Party Room', url: COMIC_ASSETS.peanutsPartyRoom },
  { label: 'Sunset', url: COMIC_ASSETS.peanutsSunset },
  { label: 'Camera', url: COMIC_ASSETS.holdingCamera },
  { label: 'Gift Box', url: COMIC_ASSETS.openingGift },
];

const ACCENT_COLORS = [
  { label: 'Doghouse Red', value: '#D93829' },
  { label: 'Mustard Gold', value: '#C98A1C' },
  { label: 'Pine Green', value: '#2F6B3B' },
];

export function OurStoryScene({
  events,
  onUpdateEvents,
  canWrite,
  onBack,
}: OurStorySceneProps) {
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [editingMode, setEditingMode] = useState<'none' | 'add' | 'edit'>('none');
  const [editingTargetId, setEditingTargetId] = useState<string | null>(null);

  const [draftDate, setDraftDate] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftLocation, setDraftLocation] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftImage, setDraftImage] = useState<string>(COMIC_ASSETS.holdingFlowers);
  const [draftAccent, setDraftAccent] = useState('#D93829');
  const [draftSnoopyNote, setDraftSnoopyNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeIndex = events.findIndex((e) => e.id === activeEventId);
  const activeEvent = activeIndex >= 0 ? events[activeIndex] : null;
  const anyModalOpen = Boolean(activeEvent) || editingMode !== 'none';

  useEffect(() => {
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveEventId(null);
        setEditingMode('none');
        setEditingTargetId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [anyModalOpen]);

  const openAddForm = () => {
    setErrorMsg(null);
    setEditingTargetId(null);
    setDraftDate(`Chapter ${events.length + 1}`);
    setDraftTitle('');
    setDraftLocation('');
    setDraftBody('');
    setDraftImage(COMIC_ASSETS.holdingCamera);
    setDraftAccent(ACCENT_COLORS[events.length % ACCENT_COLORS.length].value);
    setDraftSnoopyNote('');
    setEditingMode('add');
  };

  const openEditForm = (item: StoryEventItem) => {
    setErrorMsg(null);
    setActiveEventId(null);
    setEditingTargetId(item.id);
    setDraftDate(item.dateLabel);
    setDraftTitle(item.title);
    setDraftLocation(item.location || '');
    setDraftBody(item.body);
    setDraftImage(item.imageUrl);
    setDraftAccent(item.accentColor || '#D93829');
    setDraftSnoopyNote(item.snoopyNote || '');
    setEditingMode('edit');
  };

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    setUploading(true);
    try {
      const compressed = await compressImageFile(files[0]);
      setDraftImage(compressed.dataUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not load photo.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveForm = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = draftTitle.trim().slice(0, 120);
    const cleanBody = draftBody.trim().slice(0, 5000);
    const cleanDate = (draftDate.trim() || 'Special Day').slice(0, 50);

    if (!cleanTitle) {
      setErrorMsg('Please give this chapter a title.');
      return;
    }
    if (!cleanBody) {
      setErrorMsg('Please write a short memory for this chapter.');
      return;
    }

    if (editingMode === 'add') {
      const newItem: StoryEventItem = {
        id: `story_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        dateLabel: cleanDate,
        title: cleanTitle,
        location: draftLocation.trim().slice(0, 80),
        body: cleanBody,
        imageUrl: draftImage,
        accentColor: draftAccent,
        snoopyNote: draftSnoopyNote.trim().slice(0, 140),
      };
      onUpdateEvents((prev) => [...prev, newItem]);
    } else if (editingMode === 'edit' && editingTargetId) {
      onUpdateEvents((prev) =>
        prev.map((item) =>
          item.id === editingTargetId
            ? {
                ...item,
                dateLabel: cleanDate,
                title: cleanTitle,
                location: draftLocation.trim().slice(0, 80),
                body: cleanBody,
                imageUrl: draftImage,
                accentColor: draftAccent,
                snoopyNote: draftSnoopyNote.trim().slice(0, 140),
              }
            : item
        )
      );
    }
    setEditingMode('none');
    setEditingTargetId(null);
  };

  const moveEvent = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= events.length) return;
    playPaperRustle();
    onUpdateEvents((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  };

  const deleteEvent = (id: string) => {
    playPaperRustle();
    onUpdateEvents((prev) => prev.filter((item) => item.id !== id));
    if (activeEventId === id) setActiveEventId(null);
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1A1917] pb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-hand text-xl text-[#1A1917] hover:text-[#D93829] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Neighbourhood</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
              Our Story
            </h1>
            {canWrite && (
              <button
                type="button"
                onClick={openAddForm}
                className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Chapter</span>
              </button>
            )}
          </div>
        </div>

        {/* Intro Scrapbook Strip & Chapter Jump Pills */}
        <section className="comic-panel bg-[#FAF7F0] p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <WoodstockFlutter className="w-11 h-10 shrink-0" />
              <div>
                <p className="font-hand text-2xl text-[#1A1917] leading-tight">
                  All the sweet, silly, honest reasons I love you so much.
                </p>
                <p className="text-xs font-mono text-[#5C5852] mt-0.5 tabular-nums">
                  {events.length} chapter{events.length === 1 ? '' : 's'} collected so far
                </p>
              </div>
            </div>
          </div>

          {events.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1A1917]/15">
              {events.map((ev, idx) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    playPaperRustle();
                    setActiveEventId(ev.id);
                  }}
                  className="px-2.5 py-1 text-xs font-mono border border-[#1A1917] bg-white hover:bg-[#FFF8DF] text-[#1A1917] cursor-pointer transition-colors tabular-nums"
                >
                  {String(idx + 1).padStart(2, '0')} · {ev.dateLabel}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Illustrated Vertical Comic Timeline */}
        {events.length === 0 ? (
          <div className="comic-panel bg-[#FAF7F0] p-10 text-center flex flex-col items-center gap-4">
            <p className="font-hand text-2xl text-[#1A1917]">
              No chapters on the timeline yet.
            </p>
            {canWrite && (
              <button
                type="button"
                onClick={openAddForm}
                className="comic-btn-primary px-5 py-2.5 rounded text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Chapter</span>
              </button>
            )}
          </div>
        ) : (
          <div className="relative py-2">
            {/* Dashed timeline ink spine */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] border-l-2 border-dashed border-[#1A1917]/35 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="md:hidden absolute top-0 bottom-0 left-5 w-[2px] border-l-2 border-dashed border-[#1A1917]/35 pointer-events-none"
            />

            <div className="flex flex-col gap-7 sm:gap-8">
              {events.map((ev, idx) => {
                const isRight = idx % 2 === 1;
                return (
                  <div
                    key={ev.id}
                    className={`relative grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-10 items-start ${
                      isRight ? 'md:[direction:rtl]' : ''
                    }`}
                  >
                    {/* Numbered Wax-Seal Node on the Spine */}
                    <span
                      style={{ backgroundColor: ev.accentColor || '#D93829' }}
                      aria-hidden="true"
                      className="w-9 h-9 rounded-full border-2 border-[#1A1917] text-white font-mono text-xs font-bold flex items-center justify-center shadow-[2px_2px_0px_#1A1917] absolute left-0.5 md:left-1/2 md:-translate-x-1/2 top-5 z-10 tabular-nums"
                    >
                      {idx + 1}
                    </span>

                    <article className="pl-12 md:pl-0 md:[direction:ltr] comic-panel bg-[#FFFDF7] p-4 flex flex-col gap-3 transition-transform duration-200 hover:-translate-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          playPaperRustle();
                          setActiveEventId(ev.id);
                        }}
                        className="text-left flex flex-col gap-3 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#D93829]"
                      >
                        <div className="aspect-[16/9] w-full border-2 border-[#1A1917] overflow-hidden bg-[#F2ECE1]">
                          <img
                            src={ev.imageUrl}
                            alt={ev.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              style={{ color: ev.accentColor || '#D93829' }}
                              className="text-xs font-mono uppercase tracking-wider font-semibold"
                            >
                              {ev.dateLabel}
                            </span>
                            {ev.location && (
                              <span className="text-[11px] font-mono text-[#5C5852]">
                                {ev.location}
                              </span>
                            )}
                          </div>
                          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1A1917] group-hover:text-[#D93829] transition-colors">
                            {ev.title}
                          </h2>
                          <p className="font-hand text-lg text-[#1A1917]/90 leading-snug line-clamp-3">
                            {ev.body}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1A1917]/15">
                        <button
                          type="button"
                          onClick={() => {
                            playPaperRustle();
                            setActiveEventId(ev.id);
                          }}
                          className="text-xs font-mono text-[#5C5852] hover:text-[#1A1917] underline underline-offset-4 cursor-pointer"
                        >
                          Open chapter
                        </button>

                        {canWrite && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveEvent(idx, -1)}
                              aria-label="Move chapter earlier"
                              className="p-1.5 border border-[#1A1917] bg-[#FAF7F0] hover:bg-[#F2ECE1] disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === events.length - 1}
                              onClick={() => moveEvent(idx, 1)}
                              aria-label="Move chapter later"
                              className="p-1.5 border border-[#1A1917] bg-[#FAF7F0] hover:bg-[#F2ECE1] disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditForm(ev)}
                              aria-label="Edit chapter"
                              className="p-1.5 border border-[#1A1917] bg-[#FAF7F0] hover:bg-[#F2ECE1] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteEvent(ev.id)}
                              aria-label="Delete chapter"
                              className="p-1.5 border border-[#1A1917] bg-[#FAF7F0] hover:bg-[#D93829] hover:text-white cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </article>

                    {/* Spacer column on desktop */}
                    <div className="hidden md:block" aria-hidden="true" />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Closing "To Be Continued" Frame */}
        <section className="comic-panel bg-[#FAF7F0] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SnoopySketchSmall className="w-12 h-12 shrink-0" />
            <div>
              <p className="font-hand text-2xl text-[#D93829] leading-tight">
                To be continued...
              </p>
              <p className="text-xs font-mono text-[#5C5852]">
                Plenty of blank Sunday pages left for everything still ahead of us.
              </p>
            </div>
          </div>
          {canWrite && (
            <button
              type="button"
              onClick={openAddForm}
              className="comic-btn-secondary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Another Chapter</span>
            </button>
          )}
        </section>

        {/* Full Chapter Reader Modal */}
        {activeEvent &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={activeEvent.title}
              onClick={() => setActiveEventId(null)}
              className="fixed inset-0 z-[60] bg-[#1A1917]/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="comic-panel bg-[#FFFDF7] max-w-2xl w-full p-5 sm:p-8 relative animate-letter-unfold my-auto max-h-[90vh] overflow-y-auto flex flex-col gap-5"
              >
                <button
                  type="button"
                  onClick={() => setActiveEventId(null)}
                  aria-label="Close chapter"
                  className="absolute top-4 right-4 z-10 w-9 h-9 border-[1.5px] border-[#1A1917] bg-white hover:bg-[#F2ECE1] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="border-2 border-[#1A1917] bg-[#F2ECE1] overflow-hidden">
                  <img
                    src={activeEvent.imageUrl}
                    alt={activeEvent.title}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[45vh] object-cover"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      style={{ color: activeEvent.accentColor || '#D93829' }}
                      className="text-xs font-mono uppercase tracking-wider font-semibold"
                    >
                      Chapter {activeIndex + 1} · {activeEvent.dateLabel}
                    </span>
                    {activeEvent.location && (
                      <span className="text-xs font-mono text-[#5C5852]">
                        · {activeEvent.location}
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
                    {activeEvent.title}
                  </h2>
                  <p className="font-hand text-xl leading-[1.65] text-[#1A1917] whitespace-pre-wrap mt-1">
                    {activeEvent.body}
                  </p>
                </div>

                {activeEvent.snoopyNote && (
                  <div className="bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded-2xl px-4 py-2.5 flex items-center gap-3">
                    <SnoopySketchSmall className="w-10 h-10 shrink-0" />
                    <p className="font-hand text-lg text-[#1A1917]">
                      {activeEvent.snoopyNote}
                    </p>
                  </div>
                )}

                <div className="pt-3 border-t border-[#1A1917]/20 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={activeIndex <= 0}
                      onClick={() => {
                        playPaperRustle();
                        setActiveEventId(events[activeIndex - 1].id);
                      }}
                      className="comic-btn-secondary px-3 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      disabled={activeIndex >= events.length - 1}
                      onClick={() => {
                        playPaperRustle();
                        setActiveEventId(events[activeIndex + 1].id);
                      }}
                      className="comic-btn-secondary px-3 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-35 cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {canWrite && (
                    <button
                      type="button"
                      onClick={() => openEditForm(activeEvent)}
                      className="comic-btn-primary px-4 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit Chapter</span>
                    </button>
                  )}
                </div>
              </div>
            </div>,
            document.body
          )}

        {/* Add / Edit Chapter Modal */}
        {editingMode !== 'none' &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={editingMode === 'add' ? 'Add Story Chapter' : 'Edit Story Chapter'}
              onClick={() => {
                setEditingMode('none');
                setEditingTargetId(null);
              }}
              className="fixed inset-0 z-[60] bg-[#1A1917]/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
            >
              <form
                onSubmit={handleSaveForm}
                onClick={(e) => e.stopPropagation()}
                className="comic-panel bg-[#FAF7F0] max-w-2xl w-full p-6 sm:p-7 relative my-auto max-h-[92vh] overflow-y-auto flex flex-col gap-4"
              >
                <div className="flex items-center justify-between border-b border-[#1A1917]/20 pb-3">
                  <h2 className="font-display text-2xl font-bold text-[#1A1917]">
                    {editingMode === 'add' ? 'Add a Chapter to Our Story' : 'Edit Chapter'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMode('none');
                      setEditingTargetId(null);
                    }}
                    aria-label="Close form"
                    className="w-9 h-9 border border-[#1A1917] bg-white hover:bg-[#F2ECE1] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-[#D93829] bg-white border border-[#D93829] px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Date / Chapter Label</label>
                    <input
                      type="text"
                      maxLength={50}
                      value={draftDate}
                      onChange={(e) => setDraftDate(e.target.value)}
                      placeholder="e.g., May 14, 2025"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#1A1917]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Place / Tag (optional)</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={draftLocation}
                      onChange={(e) => setDraftLocation(e.target.value)}
                      placeholder="e.g., Late-night drive"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#1A1917]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Chapter Title</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="e.g., The Day We Couldn't Stop Laughing"
                    className="w-full px-3 py-2 text-base font-hand bg-white border border-[#1A1917]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Story / Memory</label>
                  <textarea
                    rows={5}
                    maxLength={5000}
                    value={draftBody}
                    onChange={(e) => setDraftBody(e.target.value)}
                    placeholder="Tell the story of this moment..."
                    className="w-full px-3 py-2 text-base font-hand leading-relaxed bg-white border border-[#1A1917]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Snoopy Footnote (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={draftSnoopyNote}
                    onChange={(e) => setDraftSnoopyNote(e.target.value)}
                    placeholder="e.g., Still one of our favourite days."
                    className="w-full px-3 py-2 text-sm bg-white border border-[#1A1917]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold">Illustration or Photo</span>
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(e.target.files)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="comic-btn-secondary px-3 py-1 text-xs font-semibold rounded inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>{uploading ? 'Loading...' : 'Upload Photo'}</span>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {ART_CHOICES.map((art) => (
                      <button
                        key={art.label}
                        type="button"
                        onClick={() => setDraftImage(art.url)}
                        className={`border-2 overflow-hidden cursor-pointer ${
                          draftImage === art.url
                            ? 'border-[#D93829] ring-1 ring-[#D93829]'
                            : 'border-[#1A1917]'
                        }`}
                      >
                        <img
                          src={art.url}
                          alt={art.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-12 object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold mb-1.5">Marker Color</span>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_COLORS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setDraftAccent(c.value)}
                        className={`px-3 py-1.5 text-xs font-semibold border border-[#1A1917] inline-flex items-center gap-1.5 cursor-pointer ${
                          draftAccent === c.value ? 'bg-[#1A1917] text-white' : 'bg-white'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-[#1A1917]"
                          style={{ backgroundColor: c.value }}
                        />
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#1A1917]/20">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMode('none');
                      setEditingTargetId(null);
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
                    <span>{editingMode === 'add' ? 'Add Chapter' : 'Save Chapter'}</span>
                  </button>
                </div>
              </form>
            </div>,
            document.body
          )}
      </div>
    </main>
  );
}
