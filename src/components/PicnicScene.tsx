import { ArrowLeft, Check, Pencil } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { COMIC_ASSETS, type PicnicObjectItem } from '../types';
import { playPaperRustle } from '../utils/soundFx';
import { ComicDaisy, WoodstockFlutter } from './PeanutsDrawings';

interface PicnicSceneProps {
  items: PicnicObjectItem[];
  onUpdateItem: (updated: PicnicObjectItem) => void;
  canWrite: boolean;
  onBack: () => void;
  onDiscoverSecret: (id: string) => void;
}

export function PicnicScene({
  items,
  onUpdateItem,
  canWrite,
  onBack,
  onDiscoverSecret,
}: PicnicSceneProps) {
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? 'pic_basket');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftMessage, setDraftMessage] = useState('');
  const [draftSnoopy, setDraftSnoopy] = useState('');

  const activeItem = items.find((i) => i.id === selectedId) ?? items[0];

  const startEdit = (item: PicnicObjectItem) => {
    setEditingId(item.id);
    setDraftTitle(item.title);
    setDraftMessage(item.message);
    setDraftSnoopy(item.snoopyLine);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    onUpdateItem({
      ...activeItem,
      title: draftTitle.trim() || activeItem.title,
      message: draftMessage.trim() || activeItem.message,
      snoopyLine: draftSnoopy.trim() || activeItem.snoopyLine,
    });
    setEditingId(null);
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

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
            The Sunny Picnic Meadow
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Outdoor Picnic Illustration + Clickable Objects */}
          <div className="lg:col-span-7 comic-panel bg-[#FAF7F0] p-3 flex flex-col gap-3">
            <div className="relative w-full aspect-[16/10] border-2 border-[#1A1917] overflow-hidden bg-[#F2ECE1]">
              {/* Crop cleanly to top-left single panel of peanuts_picnic_blanket */}
              <img
                src={COMIC_ASSETS.peanutsPicnic}
                alt="Snoopy and Woodstock sitting on a red checkered picnic blanket with basket, sandwiches, lemonade, and daisies"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[2.08] origin-top-left"
              />

              {/* Swaying daisies */}
              <ComicDaisy className="hidden sm:block absolute bottom-2 left-3 w-8 h-10 animate-flower-sway pointer-events-none" />

              {/* Concealed folded dog-ear corner tucked in lower-right edge */}
              <button
                type="button"
                onClick={() => onDiscoverSecret('secret_picnic_treaty')}
                aria-label="Folded corner under the picnic blanket"
                style={{
                  clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
                }}
                className="absolute bottom-0 right-0 w-9 h-9 bg-[#D93829]/45 hover:bg-[#D93829]/90 border-t border-l border-[#1A1917]/40 transition-all hover:w-11 hover:h-11 cursor-pointer z-20"
              />

              {items.map((item) => {
                const active = item.id === activeItem?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playPaperRustle();
                      setSelectedId(item.id);
                      setEditingId(null);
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
                    setEditingId(null);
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

          {/* Picnic Discovery Card */}
          <div className="lg:col-span-5 comic-panel bg-[#FAF7F0] p-6 flex flex-col justify-between gap-5 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-1/2 h-[1px] bg-[#1A1917]/10 pointer-events-none"
            />
            {activeItem && editingId === activeItem.id ? (
              <form onSubmit={handleSave} className="flex flex-col gap-4 relative z-10">
                <span className="font-hand text-xl text-[#D93829] border-b border-[#1A1917]/20 pb-2">
                  Editing: {activeItem.label}
                </span>
                <div>
                  <label className="block text-xs font-semibold mb-1">Heading</label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#1A1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Favourite / Inside Joke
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
                    Comic Comment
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
                    onClick={() => setEditingId(null)}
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
                          title="Edit picnic note"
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

                  <div className="pt-4 border-t border-[#1A1917]/15 flex items-center gap-3">
                    <WoodstockFlutter className="w-11 h-10 shrink-0" />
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
      </div>
    </main>
  );
}
