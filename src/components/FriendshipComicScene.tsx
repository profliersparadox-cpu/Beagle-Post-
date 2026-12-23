import { ArrowLeft, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  COMIC_ASSETS,
  type BirthdayNote,
  type DraftAttachment,
  type NoteAttachment,
  type NoteCategory,
  type NoteStamp,
} from '../types';
import { compressImageFile } from '../utils/attachments';
import { playPaperRustle } from '../utils/soundFx';
import { SnoopySketchSmall, WoodstockFlutter } from './PeanutsDrawings';

interface FriendshipComicSceneProps {
  defaultAuthorName: string;
  hiddenStarterPanelIds: string[];
  onHideStarterPanel: (id: string) => void;
  notes: BirthdayNote[];
  attachmentsByNote: Record<string, NoteAttachment[]>;
  canWrite: boolean;
  onBack: () => void;
  onOpenComposer: (defaults: {
    category: NoteCategory;
    stamp: NoteStamp;
    giftLabel: string;
  }) => void;
  onEditNote: (note: BirthdayNote) => void;
  onDeleteNote: (note: BirthdayNote) => void;
  onSaveNote: (payload: {
    noteId?: string;
    authorName: string;
    title: string;
    body: string;
    category: NoteCategory;
    stamp: NoteStamp;
    newAttachments: DraftAttachment[];
    removedAttachmentIds: string[];
  }) => Promise<void>;
  onDiscoverSecret: (id: string) => void;
}

interface ComicPanelEntry {
  id: string;
  imageUrl: string;
  caption: string;
  longMemory: string;
  speechBubble: string;
  isStarter?: boolean;
  note?: BirthdayNote;
}

const STARTER_PANELS: ComicPanelEntry[] = [
  {
    id: 'starter_panel_1',
    imageUrl: COMIC_ASSETS.holdingCamera,
    caption: 'Panel 1 · Collecting the Good Days',
    speechBubble: 'Smile for the Sunday edition!',
    longMemory:
      'Every photograph and small snapshot tells part of the story—the sunny walks, the unplanned laughs, and all the little moments worth keeping forever.',
  },
  {
    id: 'starter_panel_2',
    imageUrl: COMIC_ASSETS.holdingFlowers,
    caption: 'Panel 2 · Quiet Moments & Wildflowers',
    speechBubble: 'Picked a few along the way.',
    longMemory:
      'Every good comic strip captures the small everyday moments—a walk with no destination, a coffee run, or an inside joke nobody else understands.',
  },
  {
    id: 'starter_panel_3',
    imageUrl: COMIC_ASSETS['flying-ace'],
    caption: 'Panel 3 · Adventures Big & Small',
    speechBubble: 'Off we go again!',
    longMemory:
      'From unplanned detours to unforgettable trips, here is to every adventure still waiting ahead.',
  },
  {
    id: 'starter_panel_4',
    imageUrl: COMIC_ASSETS.suppertime,
    caption: 'Panel 4 · Celebrating You Today',
    speechBubble: 'Happy birthday!!',
    longMemory:
      'Nobody deserves a fuller Sunday comic spread than you. Tap any panel to read the full story behind the picture.',
  },
  {
    id: 'starter_panel_5',
    imageUrl: COMIC_ASSETS.holdingMusic,
    caption: 'Panel 5 · Wrapped Up With Love',
    speechBubble: 'Careful, it’s full of hugs!',
    longMemory:
      'If happiness could be tied up with a red ribbon and delivered right to your doorstep, this would be the delivery slip—no signature required, just a giant grin.',
  },
  {
    id: 'starter_panel_6',
    imageUrl: COMIC_ASSETS.openingGift,
    caption: 'Panel 6 · December Countdown Edition',
    speechBubble: 'Fresh mail every day!',
    longMemory:
      'Between the birthday wishes and the daily letters leading up to December 25th, Snoopy officially declared this the coziest month in Beagle Post history.',
  },
];

export function FriendshipComicScene({
  defaultAuthorName,
  hiddenStarterPanelIds,
  onHideStarterPanel,
  notes,
  attachmentsByNote,
  canWrite,
  onBack,
  onOpenComposer,
  onEditNote,
  onDeleteNote,
  onSaveNote,
  onDiscoverSecret,
}: FriendshipComicSceneProps) {
  const [expandedPanel, setExpandedPanel] = useState<ComicPanelEntry | null>(null);
  const [uploading, setUploading] = useState(false);
  const [quickCaption, setQuickCaption] = useState('');
  const [quickBubble, setQuickBubble] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!expandedPanel) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpandedPanel(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [expandedPanel]);

  const memoryNotes = notes.filter((n) => n.category === 'memory');
  const userPanels: ComicPanelEntry[] = [];
  for (const note of memoryNotes) {
    const visualAtts = (attachmentsByNote[note.id] ?? []).filter(
      (a) => a.kind === 'image' || a.kind === 'doodle'
    );
    if (visualAtts.length > 0) {
      for (const att of visualAtts) {
        userPanels.push({
          id: `${note.id}_${att.id}`,
          imageUrl: att.dataUrl,
          caption: att.caption || note.title,
          longMemory: note.body,
          speechBubble: note.title,
          note,
        });
      }
    } else {
      userPanels.push({
        id: note.id,
        imageUrl: COMIC_ASSETS.holdingCamera,
        caption: note.title,
        longMemory: note.body,
        speechBubble: note.title,
        note,
      });
    }
  }

  const visibleStarterPanels: ComicPanelEntry[] = STARTER_PANELS.filter(
    (p) => !hiddenStarterPanelIds.includes(p.id)
  ).map((p) => ({ ...p, isStarter: true }));

  const panels = [...userPanels, ...visibleStarterPanels];

  const handleQuickPhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    setUploading(true);
    try {
      const picked = Array.from(files).slice(0, 4);
      const draftAtts: DraftAttachment[] = [];
      for (const file of picked) {
        const att = await compressImageFile(file);
        att.caption = quickCaption.trim().slice(0, 200);
        draftAtts.push(att);
      }
      await onSaveNote({
        authorName: defaultAuthorName,
        title:
          quickBubble.trim().slice(0, 120) ||
          quickCaption.trim().slice(0, 120) ||
          'A Favourite Memory',
        body:
          quickCaption.trim() ||
          'Captured inside our Peanuts Sunday friendship strip.',
        category: 'memory',
        stamp: 'doghouse',
        newAttachments: draftAtts,
        removedAttachmentIds: [],
      });
      setQuickCaption('');
      setQuickBubble('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add photo.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Vary panel column spans across rows so the strip reads like a real Sunday comic page
  const getSpanClass = (idx: number) => {
    const pattern = idx % 5;
    if (pattern === 0) return 'md:col-span-7';
    if (pattern === 1) return 'md:col-span-5';
    if (pattern === 2) return 'md:col-span-4';
    if (pattern === 3) return 'md:col-span-8';
    return 'md:col-span-12';
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        {/* Top Header */}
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
              The Friendship Comic
            </h1>
            {canWrite && (
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleQuickPhotoUpload(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Add Comic Photo'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenComposer({
                      category: 'memory',
                      stamp: 'doghouse',
                      giftLabel: 'Friendship Comic Panel',
                    })
                  }
                  className="comic-btn-secondary px-3.5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Write Panel</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Optional Quick Speech Bubble + Caption Input before picking a photo */}
        {canWrite && (
          <div className="comic-panel-soft p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              maxLength={120}
              value={quickBubble}
              onChange={(e) => setQuickBubble(e.target.value)}
              placeholder="Optional speech bubble text for your next photo..."
              className="px-3.5 py-2 text-sm bg-white border border-[#1A1917]"
            />
            <input
              type="text"
              maxLength={300}
              value={quickCaption}
              onChange={(e) => setQuickCaption(e.target.value)}
              placeholder="Optional memory caption..."
              className="px-3.5 py-2 text-sm bg-white border border-[#1A1917]"
            />
          </div>
        )}

        {errorMsg && (
          <p className="text-sm text-[#D93829] font-semibold">{errorMsg}</p>
        )}

        {/* Newspaper Comic Page Wrapper */}
        <section className="comic-panel bg-[#FAF7F0] p-4 sm:p-6 relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1A1917] pb-2 mb-5">
            <span className="font-hand text-2xl text-[#D93829]">
              Our Favourite Memories — Sunday Strip
            </span>
            <WoodstockFlutter className="w-9 h-8" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {panels.map((panel, idx) => (
              <button
                key={panel.id}
                type="button"
                onClick={() => {
                  playPaperRustle();
                  setExpandedPanel(panel);
                }}
                className={`group text-left bg-white border-2 border-[#1A1917] p-3 flex flex-col justify-between gap-2.5 shadow-[3px_3px_0px_#1A1917] hover:shadow-[5px_5px_0px_#D93829] hover:-translate-y-1 transition-all duration-200 cursor-pointer ${getSpanClass(
                  idx
                )}`}
              >
                <div className="relative w-full aspect-[16/10] border border-[#1A1917] bg-[#FAF7F0] overflow-hidden">
                  <img
                    src={panel.imageUrl}
                    alt={panel.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />

                  {/* Comic Speech Bubble */}
                  {panel.speechBubble && (
                    <div className="absolute top-3 left-3 max-w-[78%] bg-white border-2 border-[#1A1917] rounded-2xl px-3 py-1 shadow-[2px_2px_0px_#1A1917]">
                      <p className="font-hand text-sm sm:text-base text-[#1A1917] leading-tight">
                        {panel.speechBubble}
                      </p>
                    </div>
                  )}

                  {/* Small hand-drawn Snoopy or Woodstock detail in corner */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-2 right-2 bg-[#FAF7F0]/90 border border-[#1A1917] rounded-full p-1"
                  >
                    {idx % 2 === 0 ? (
                      <SnoopySketchSmall className="w-7 h-7" />
                    ) : (
                      <WoodstockFlutter className="w-7 h-7" />
                    )}
                  </div>
                </div>

                <div className="flex items-baseline justify-between gap-2 pt-0.5">
                  <p className="font-hand text-lg text-[#1A1917] leading-snug">
                    {panel.caption}
                  </p>
                  <span className="text-[11px] font-mono text-[#5C5852] shrink-0">
                    Read more
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Subtle bent torn-paper corner revealing Lost Panel #0 scratch card */}
          <button
            type="button"
            onClick={() => onDiscoverSecret('secret_comic_zero')}
            aria-label="Bent newspaper page corner"
            style={{
              clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
            }}
            className="absolute bottom-0 right-0 w-9 h-9 bg-[#E4DAC8] hover:bg-[#D4C5A9] border-t border-l border-[#1A1917]/35 shadow-[-2px_-2px_4px_rgba(26,25,23,0.12)] transition-all hover:w-12 hover:h-12 cursor-pointer z-20"
          />
        </section>

        {/* Expanded Full-Size Comic Panel Modal */}
        {expandedPanel &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={expandedPanel.caption}
              className="fixed inset-0 z-[60] bg-[#1A1917]/80 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
              onClick={() => setExpandedPanel(null)}
            >
            <div
              className="comic-panel bg-[#FAF7F0] max-w-3xl w-full p-5 sm:p-7 relative my-auto max-h-[92vh] overflow-y-auto animate-letter-unfold"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setExpandedPanel(null)}
                aria-label="Close panel"
                className="absolute top-4 right-4 z-10 w-9 h-9 border border-[#1A1917] bg-white hover:bg-[#F2ECE1] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col gap-4">
                <div className="border-2 border-[#1A1917] bg-white overflow-hidden">
                  <img
                    src={expandedPanel.imageUrl}
                    alt={expandedPanel.caption}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[58vh] object-contain bg-[#F2ECE1]"
                  />
                </div>

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1 min-w-[220px]">
                    <h2 className="font-hand text-2xl sm:text-3xl text-[#1A1917]">
                      {expandedPanel.caption}
                    </h2>
                    <p className="text-[15px] leading-[1.7] text-[#1A1917] mt-2 whitespace-pre-wrap">
                      {expandedPanel.longMemory}
                    </p>
                  </div>

                  {canWrite && (expandedPanel.note || expandedPanel.isStarter) && (
                    <div className="flex items-center gap-2 shrink-0">
                      {expandedPanel.note && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = expandedPanel.note!;
                            setExpandedPanel(null);
                            onEditNote(target);
                          }}
                          className="comic-btn-secondary px-3.5 py-2 text-xs font-semibold rounded inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit Panel</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (expandedPanel.note) {
                            const target = expandedPanel.note;
                            setExpandedPanel(null);
                            onDeleteNote(target);
                          } else if (expandedPanel.isStarter) {
                            const targetId = expandedPanel.id;
                            setExpandedPanel(null);
                            onHideStarterPanel(targetId);
                          }
                        }}
                        className="comic-btn-secondary px-3 py-2 text-xs font-semibold rounded text-[#D93829] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            </div>,
            document.body
          )}
      </div>
    </main>
  );
}
