import { ArrowLeft, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import {
  COMIC_ASSETS,
  type BirthdayNote,
  type DoghouseKeepsakeItem,
  type DraftAttachment,
  type NoteAttachment,
  type NoteCategory,
  type NoteStamp,
} from '../types';
import { playPaperRustle } from '../utils/soundFx';
import { SnoopySketchSmall, WoodstockFlutter } from './PeanutsDrawings';

interface DoghouseSceneProps {
  items: DoghouseKeepsakeItem[];
  onUpdateItem: (updated: DoghouseKeepsakeItem) => void;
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
  onOpenLightbox: (att: NoteAttachment) => void;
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

export function DoghouseScene({
  items,
  onUpdateItem,
  notes,
  attachmentsByNote,
  canWrite,
  onBack,
  onOpenComposer,
  onEditNote,
  onDeleteNote,
  onOpenLightbox,
  onDiscoverSecret,
}: DoghouseSceneProps) {
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? 'dh_lamp');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftMessage, setDraftMessage] = useState('');
  const [draftSnoopy, setDraftSnoopy] = useState('');

  const activeItem = items.find((i) => i.id === selectedId) ?? items[0];
  const doghouseNotes = notes.filter(
    (n) => n.stamp === 'doghouse' && n.category === 'comic'
  );

  const startEdit = (item: DoghouseKeepsakeItem) => {
    setEditingItemId(item.id);
    setDraftTitle(item.title);
    setDraftMessage(item.message);
    setDraftSnoopy(item.snoopyLine);
  };

  const handleSaveItem = (e: FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    onUpdateItem({
      ...activeItem,
      title: draftTitle.trim() || activeItem.title,
      message: draftMessage.trim() || activeItem.message,
      snoopyLine: draftSnoopy.trim() || activeItem.snoopyLine,
    });
    setEditingItemId(null);
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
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

          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
              Inside Snoopy’s Doghouse
            </h1>
            {canWrite && (
              <button
                type="button"
                onClick={() =>
                  onOpenComposer({
                    category: 'comic',
                    stamp: 'doghouse',
                    giftLabel: "Snoopy's Doghouse",
                  })
                }
                className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Keepsake</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Cozy Doghouse Illustration + Discovery Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Illustrated Interactive Interior */}
          <div className="lg:col-span-7 comic-panel p-3 bg-[#FAF7F0] flex flex-col gap-3">
            <div className="relative w-full aspect-[4/3] border-2 border-[#1A1917] overflow-hidden bg-[#F2ECE1]">
              <img
                src={COMIC_ASSETS.peanutsDoghouseCozy}
                alt="Inside Snoopy's cozy red doghouse filled with framed sketches, books, a lamp, and Woodstock"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.12]"
              />

              {/* Concealed loose wooden floorboard plank in lower-left corner */}
              <button
                type="button"
                onClick={() => onDiscoverSecret('secret_doghouse_blueprint')}
                aria-label="Loose wooden floorboard"
                className="absolute bottom-2 left-3 w-16 h-6 border border-dashed border-[#1A1917]/25 bg-[#D4B896]/25 hover:bg-[#D4B896]/70 hover:border-[#1A1917]/75 hover:-rotate-3 transition-all cursor-grab z-10"
              />

              {/* Interactive Object Hotspots */}
              {items.map((item) => {
                const active = item.id === activeItem?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playPaperRustle();
                      setSelectedId(item.id);
                      setEditingItemId(null);
                    }}
                    style={{
                      left: `${item.position.x}%`,
                      top: `${item.position.y}%`,
                    }}
                    className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 border-2 border-[#1A1917] font-hand text-sm sm:text-base leading-none whitespace-nowrap transition-transform cursor-pointer ${
                      active
                        ? 'bg-[#D93829] text-white scale-105 shadow-[3px_3px_0px_#1A1917] z-20'
                        : 'bg-[#FAF7F0]/95 text-[#1A1917] hover:bg-[#F4C430] shadow-[2px_2px_0px_#1A1917] z-10'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 px-1">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playPaperRustle();
                    setSelectedId(item.id);
                    setEditingItemId(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold border border-[#1A1917] cursor-pointer transition-colors ${
                    item.id === activeItem?.id
                      ? 'bg-[#1A1917] text-white'
                      : 'bg-white text-[#1A1917] hover:bg-[#F2ECE1]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Revealed Personal Surprise Card */}
          <div className="lg:col-span-5 comic-panel bg-[#FAF7F0] p-6 flex flex-col justify-between gap-5 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-1/2 h-[1px] bg-[#1A1917]/10 pointer-events-none"
            />
            {activeItem && editingItemId === activeItem.id ? (
              <form onSubmit={handleSaveItem} className="flex flex-col gap-4 relative z-10">
                <div className="flex items-center justify-between border-b border-[#1A1917]/20 pb-2">
                  <span className="font-hand text-xl text-[#D93829]">
                    Editing: {activeItem.label}
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Title</label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#1A1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Personal Message
                  </label>
                  <textarea
                    rows={4}
                    value={draftMessage}
                    onChange={(e) => setDraftMessage(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#1A1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Snoopy Reaction Note
                  </label>
                  <input
                    type="text"
                    value={draftSnoopy}
                    onChange={(e) => setDraftSnoopy(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#1A1917]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingItemId(null)}
                    className="comic-btn-secondary px-4 py-2 text-xs font-semibold rounded cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="comic-btn-primary px-4 py-2 text-xs font-semibold rounded inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>
              </form>
            ) : (
              activeItem && (
                <div
                  key={activeItem.id}
                  className="flex-1 flex flex-col justify-between gap-5 animate-paper-unfold relative z-10"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3 border-b border-[#1A1917]/20 pb-3">
                      <div>
                        <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
                          {activeItem.label}
                        </p>
                        <h2 className="font-display text-2xl font-bold text-[#1A1917] mt-1">
                          {activeItem.title}
                        </h2>
                      </div>
                      {canWrite && (
                        <button
                          type="button"
                          onClick={() => startEdit(activeItem)}
                          title="Edit keepsake note"
                          className="p-2 border border-[#1A1917] bg-white hover:bg-[#F2ECE1] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="text-[16px] leading-[1.75] text-[#1A1917]">
                      {activeItem.message}
                    </p>
                  </div>

                  {/* Snoopy Speech Bubble Reaction */}
                  <div className="mt-4 pt-4 border-t border-[#1A1917]/15 flex items-center gap-3">
                    <SnoopySketchSmall className="w-12 h-12 shrink-0" />
                    <div className="bg-white border-[1.5px] border-[#1A1917] rounded-2xl px-4 py-2.5 flex-1">
                      <p className="font-hand text-lg text-[#1A1917] leading-snug">
                        {activeItem.snoopyLine}
                      </p>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        {/* Custom Added Keepsake Photos & Notes Inside Doghouse */}
        {doghouseNotes.length > 0 && (
          <section className="flex flex-col gap-4 pt-2">
            <div className="flex items-center gap-3">
              <WoodstockFlutter className="w-9 h-9" />
              <h2 className="font-hand text-2xl text-[#1A1917]">
                Extra Treasures Collected Inside
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {doghouseNotes.map((note) => {
                const atts = attachmentsByNote[note.id] ?? [];
                return (
                  <article
                    key={note.id}
                    className="comic-panel-paper p-5 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#1A1917]">
                          {note.title}
                        </h3>
                        <p className="text-xs text-[#5C5852]">By {note.authorName}</p>
                      </div>
                      {canWrite && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditNote(note)}
                            className="p-1.5 border border-[#1A1917] bg-[#FAF7F0] cursor-pointer"
                            aria-label="Edit keepsake"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteNote(note)}
                            className="p-1.5 border border-[#1A1917] bg-[#FAF7F0] hover:bg-[#D93829] hover:text-white cursor-pointer"
                            aria-label="Delete keepsake"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed text-[#1A1917] whitespace-pre-wrap">
                      {note.body}
                    </p>
                    {atts
                      .filter((a) => a.kind === 'image' || a.kind === 'doodle')
                      .map((att) => (
                        <button
                          key={att.id}
                          type="button"
                          onClick={() => onOpenLightbox(att)}
                          className="border border-[#1A1917] overflow-hidden cursor-pointer"
                        >
                          <img
                            src={att.dataUrl}
                            alt={att.caption || att.name}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-[4/3] object-cover"
                          />
                        </button>
                      ))}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
