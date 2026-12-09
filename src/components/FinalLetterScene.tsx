import { ArrowLeft, Check, Mail, Pencil } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { COMIC_ASSETS, type WorldSettings } from '../types';
import {
  EnvelopeOpeningStage,
  SnoopySketchSmall,
  WoodstockFlutter,
} from './PeanutsDrawings';

interface FinalLetterSceneProps {
  honoreeName: string;
  settings: WorldSettings;
  onUpdateSettings: (partial: Partial<WorldSettings>) => void;
  canWrite: boolean;
  onBack: () => void;
}

export function FinalLetterScene({
  honoreeName,
  settings,
  onUpdateSettings,
  canWrite,
  onBack,
}: FinalLetterSceneProps) {
  const [openingEnvelope, setOpeningEnvelope] = useState(false);
  const [letterOpened, setLetterOpened] = useState(false);
  const [editing, setEditing] = useState(false);
  const openTimerRef = useRef<number | null>(null);

  const [draftGreeting, setDraftGreeting] = useState(settings.finalLetterGreeting);
  const [draftBody, setDraftBody] = useState(settings.finalLetterBody);
  const [draftClosing, setDraftClosing] = useState(settings.finalLetterClosing);
  const [draftSignature, setDraftSignature] = useState(settings.finalLetterSignature);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const cleanName = honoreeName.trim();
  const hasName = cleanName.length > 0 && cleanName.toLowerCase() !== 'you';

  const triggerOpenLetter = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setOpeningEnvelope(false);
      setLetterOpened(true);
      return;
    }
    setOpeningEnvelope(true);
    openTimerRef.current = window.setTimeout(() => {
      setOpeningEnvelope(false);
      setLetterOpened(true);
    }, 640);
  };

  const handleSaveLetter = (e: FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      finalLetterGreeting: draftGreeting.trim() || 'Happy Birthday,',
      finalLetterBody: draftBody.trim() || settings.finalLetterBody,
      finalLetterClosing:
        draftClosing.trim() || "And that's another little chapter in our story.",
      finalLetterSignature: draftSignature.trim() || 'With love',
    });
    setEditing(false);
  };

  return (
    <main
      className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter"
      style={{
        background:
          'linear-gradient(180deg, #F6E6CA 0%, #F2DEC0 48%, #FAF7F0 100%)',
      }}
    >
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

          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
              Evening at the Doghouse
            </h1>
            {canWrite && letterOpened && !editing && (
              <button
                type="button"
                onClick={() => {
                  setDraftGreeting(settings.finalLetterGreeting);
                  setDraftBody(settings.finalLetterBody);
                  setDraftClosing(settings.finalLetterClosing);
                  setDraftSignature(settings.finalLetterSignature);
                  setEditing(true);
                }}
                className="comic-btn-secondary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Letter</span>
              </button>
            )}
          </div>
        </div>

        {/* Either Golden Sunset Doghouse Scene, Envelope Opening Sequence, OR Unfolded Full Letter */}
        {openingEnvelope ? (
          <div className="comic-panel bg-[#FAF7F0]/90 p-6 sm:p-10 flex flex-col items-center justify-center min-h-[380px]">
            <EnvelopeOpeningStage label="For you, at sunset" />
            <p className="font-hand text-xl text-[#5C5852]">
              Unsealing your letter...
            </p>
          </div>
        ) : !letterOpened ? (
          <div className="comic-panel bg-[#FAF7F0] p-4 sm:p-6 flex flex-col gap-5">
            <div className="relative w-full aspect-[16/9] border-2 border-[#1A1917] overflow-hidden bg-[#F4D8B0]">
              {/* Top-left single panel of sunset doghouse & typewriter */}
              <img
                src={COMIC_ASSETS.peanutsSunset}
                alt="Snoopy sitting quietly beside his red doghouse and typewriter at golden sunset with a sealed envelope nearby"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[2.08] origin-top-left"
              />

              {/* Compact Sealed Envelope Button Tucked Beside Snoopy's Typewriter */}
              <button
                type="button"
                onClick={triggerOpenLetter}
                aria-label="Open the sealed letter tucked beside Snoopy's typewriter"
                className="group absolute bottom-[7%] right-[7%] sm:bottom-[9%] sm:right-[11%] bg-[#FAF7F0]/95 hover:bg-white border-[1.5px] border-[#1A1917] shadow-[2px_2px_0px_#1A1917] hover:shadow-[3px_3px_0px_#D93829] hover:-translate-y-0.5 transition-all px-2.5 py-1.5 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span className="w-4 h-4 rounded-full bg-[#D93829] border border-[#1A1917] text-white flex items-center justify-center shrink-0">
                  <Mail className="w-2.5 h-2.5" />
                </span>
                <span className="font-hand text-sm sm:text-base text-[#1A1917] group-hover:text-[#D93829] leading-none whitespace-nowrap">
                  Open letter
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 px-1">
              <div className="flex items-center gap-3">
                <WoodstockFlutter className="w-10 h-9 shrink-0" />
                <p className="font-hand text-xl text-[#1A1917]">
                  The sun is setting over the neighbourhood. One last letter is waiting here.
                </p>
              </div>
              <button
                type="button"
                onClick={triggerOpenLetter}
                className="comic-btn-primary px-6 py-2.5 rounded text-sm font-semibold cursor-pointer"
              >
                Read Final Letter
              </button>
            </div>
          </div>
        ) : (
          <article className="comic-panel bg-[#FAF7F0] p-6 sm:p-12 animate-letter-unfold relative">
            {/* Fold crease lines for authentic paper feel */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-1/3 h-[1px] bg-[#1A1917]/10 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-2/3 h-[1px] bg-[#1A1917]/10 pointer-events-none"
            />

            {editing ? (
              <form onSubmit={handleSaveLetter} className="flex flex-col gap-4 relative z-10">
                <h2 className="font-display text-2xl font-bold text-[#1A1917]">
                  Personalize Final Letter
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Opening Greeting
                    </label>
                    <input
                      type="text"
                      value={draftGreeting}
                      onChange={(e) => setDraftGreeting(e.target.value)}
                      className="w-full px-3 py-2 text-base font-hand bg-white border border-[#1A1917]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Signature
                    </label>
                    <input
                      type="text"
                      value={draftSignature}
                      onChange={(e) => setDraftSignature(e.target.value)}
                      className="w-full px-3 py-2 text-base font-hand bg-white border border-[#1A1917]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Letter Body
                  </label>
                  <textarea
                    rows={9}
                    value={draftBody}
                    onChange={(e) => setDraftBody(e.target.value)}
                    className="w-full px-4 py-3 text-lg font-hand leading-relaxed bg-white border border-[#1A1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Closing Line
                  </label>
                  <input
                    type="text"
                    value={draftClosing}
                    onChange={(e) => setDraftClosing(e.target.value)}
                    className="w-full px-3 py-2 text-base font-hand bg-white border border-[#1A1917]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="comic-btn-secondary px-4 py-2 text-xs font-semibold rounded cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="comic-btn-primary px-5 py-2 text-xs font-semibold rounded inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Letter</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="max-w-2xl mx-auto flex flex-col gap-6 relative z-10">
                <div className="flex items-center justify-between gap-4 border-b border-[#1A1917]/20 pb-4">
                  <h2 className="font-hand text-3xl sm:text-4xl text-[#D93829]">
                    {settings.finalLetterGreeting}
                    {hasName ? ` ${cleanName}` : ''}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setLetterOpened(false)}
                    className="text-xs font-semibold text-[#5C5852] hover:text-[#1A1917] underline cursor-pointer shrink-0"
                  >
                    Fold envelope
                  </button>
                </div>

                <div className="font-hand text-xl sm:text-2xl leading-[1.7] text-[#1A1917] whitespace-pre-wrap">
                  {settings.finalLetterBody}
                </div>

                <div className="pt-5 border-t border-[#1A1917]/20 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
                  <div>
                    <p className="font-hand text-2xl text-[#1A1917]">
                      {settings.finalLetterSignature}
                    </p>
                    <p className="font-display italic text-lg text-[#5C5852] mt-3">
                      “{settings.finalLetterClosing}”
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <SnoopySketchSmall className="w-14 h-14" />
                    <WoodstockFlutter className="w-11 h-10" />
                  </div>
                </div>
              </div>
            )}
          </article>
        )}
      </div>
    </main>
  );
}
