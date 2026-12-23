import { X } from 'lucide-react';
import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { SecretMeta } from '../utils/discoveryStore';
import { playCreak, playPaperRustle, playSecretChime } from '../utils/soundFx';
import { SnoopySketchSmall, WoodstockFlutter } from './PeanutsDrawings';

interface SecretTidbitModalProps {
  tidbit: SecretMeta | null;
  isNew?: boolean;
  onClose: () => void;
}

export function SecretTidbitModal({
  tidbit,
  isNew = false,
  onClose,
}: SecretTidbitModalProps) {
  const [revealed, setRevealed] = useState(false);
  const [prySteps, setPrySteps] = useState(0);
  const [scratchPct, setScratchPct] = useState(0);
  const [wobbleKey, setWobbleKey] = useState(0);
  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const scratchMoveCountRef = useRef(0);
  const tidbitId = tidbit?.id ?? null;

  useEffect(() => {
    if (!tidbit) return;
    // Already-discovered secrets open immediately for effortless re-reading
    setRevealed(!isNew || tidbit.interaction === 'standard');
    setPrySteps(0);
    setScratchPct(0);
    setWobbleKey(0);
    scratchMoveCountRef.current = 0;
  }, [tidbitId, isNew]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!tidbitId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [tidbitId, onClose]);

  // Paint vintage pencil scratch-off foil for 'scratch' interaction
  useEffect(() => {
    if (!tidbit || revealed || tidbit.interaction !== 'scratch') return;
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#D9CFBC';
    ctx.fillRect(0, 0, w, h);

    // Subtle vintage diagonal cross-hatch ink lines
    ctx.strokeStyle = 'rgba(26, 25, 23, 0.16)';
    ctx.lineWidth = 2;
    for (let x = -h; x < w + h; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    ctx.fillStyle = '#1A1917';
    ctx.font = 'bold 20px "Patrick Hand", cursive';
    ctx.textAlign = 'center';
    ctx.fillText('Rub gently to scratch open', w / 2, h / 2 - 4);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#5C5852';
    ctx.fillText('drag mouse or finger across', w / 2, h / 2 + 20);
  }, [tidbit, revealed]);

  if (!tidbit) return null;

  const scratchAt = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();

    // Sample cleared alpha periodically so scratching feels smooth on every device
    scratchMoveCountRef.current += 1;
    if (scratchMoveCountRef.current % 3 !== 1) return;

    try {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const total = pixels.length / 16;
      for (let i = 3; i < pixels.length; i += 16) {
        if (pixels[i] < 40) cleared++;
      }
      const pct = Math.min(100, Math.round((cleared / total) * 100));
      setScratchPct(pct);
      if (pct >= 42 && !revealed) {
        setRevealed(true);
        playSecretChime();
      }
    } catch {
      // ignore canvas read errors
    }
  };

  const handlePryClick = () => {
    const next = prySteps + 1;
    setPrySteps(next);
    setWobbleKey((k) => k + 1);
    if (next < 3) {
      playCreak();
    } else {
      playPaperRustle();
      playSecretChime();
      setRevealed(true);
    }
  };

  const handleFlipReveal = () => {
    playPaperRustle();
    playSecretChime();
    setRevealed(true);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tidbit.title}
      onClick={onClose}
      className="fixed inset-0 z-[60] bg-[#1A1917]/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`comic-panel bg-[#FFFDF7] max-w-lg w-full p-6 sm:p-8 relative my-auto ${
          revealed ? 'animate-card-flip-in' : 'animate-paper-unfold'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close secret note"
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 border-[1.5px] border-[#1A1917] bg-white hover:bg-[#F2ECE1] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!revealed && tidbit.interaction === 'scratch' ? (
          <div className="flex flex-col gap-4 pt-2">
            <div className="pr-10">
              <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
                Hidden Discovery Found!
              </p>
              <h2 className="font-display text-2xl font-bold text-[#1A1917] mt-1">
                Scratch to Reveal
              </h2>
            </div>

            <div className="relative w-full h-48 border-2 border-[#1A1917] overflow-hidden bg-[#FAF7F0] select-none touch-none">
              {/* Revealed preview text underneath */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
                <p className="font-hand text-2xl text-[#D93829] leading-snug">
                  {tidbit.title}
                </p>
                <p className="text-xs font-mono text-[#5C5852] mt-2">
                  Almost there...
                </p>
              </div>
              <canvas
                ref={scratchCanvasRef}
                width={440}
                height={192}
                onPointerDown={(e) => {
                  scratchingRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  playPaperRustle();
                  scratchAt(e);
                }}
                onPointerMove={(e) => {
                  if (!scratchingRef.current) return;
                  scratchAt(e);
                }}
                onPointerUp={() => {
                  scratchingRef.current = false;
                }}
                onPointerCancel={() => {
                  scratchingRef.current = false;
                }}
                className="w-full h-full cursor-crosshair relative z-10"
              />
            </div>

            <div className="flex items-center justify-between text-xs font-mono text-[#5C5852]">
              <span className="tabular-nums">Scratched: {scratchPct}%</span>
              <button
                type="button"
                onClick={() => {
                  playSecretChime();
                  setRevealed(true);
                }}
                className="underline hover:text-[#1A1917] cursor-pointer"
              >
                Finish uncovering
              </button>
            </div>
          </div>
        ) : !revealed && tidbit.interaction === 'pry' ? (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
              Something is tucked right beneath...
            </p>
            <button
              key={wobbleKey}
              type="button"
              onClick={handlePryClick}
              style={{
                transform: `rotate(${prySteps * -5}deg) translateY(${prySteps * -4}px)`,
              }}
              className="w-56 h-32 border-2 border-[#1A1917] bg-[#E8DEC8] shadow-[4px_4px_0px_#1A1917] hover:bg-[#DFD2B8] flex flex-col items-center justify-center gap-1 cursor-pointer transition-all animate-shake-wobble"
            >
              <span className="font-hand text-2xl text-[#1A1917]">
                {prySteps === 0
                  ? 'Tap to pry open'
                  : prySteps === 1
                    ? 'Creak! Tap again...'
                    : 'One last pull!'}
              </span>
              <span className="font-mono text-[11px] text-[#5C5852] tabular-nums">
                {prySteps} / 3
              </span>
            </button>
            <p className="text-xs font-mono text-[#5C5852]">
              Keep tapping to lift the hidden slip
            </p>
          </div>
        ) : !revealed ? (
          <div className="flex flex-col items-center gap-5 py-6 text-center">
            <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
              Secret Slip Discovered!
            </p>
            <button
              type="button"
              onClick={handleFlipReveal}
              className="group w-60 h-36 border-2 border-[#1A1917] bg-[#FAF7F0] shadow-[4px_4px_0px_#1A1917] hover:shadow-[6px_6px_0px_#D93829] hover:-translate-y-1 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <span className="w-10 h-10 rounded-full bg-[#D93829] border-2 border-[#1A1917] text-white font-hand text-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                ★
              </span>
              <span className="font-hand text-xl text-[#1A1917]">
                Flip card to read
              </span>
            </button>
          </div>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-1/2 h-[1px] bg-[#1A1917]/10 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="animate-stamp-drop absolute -top-5 -left-4 w-16 h-16 rounded-full border-2 border-[#D93829] bg-[#FAF7F0] flex flex-col items-center justify-center text-[#D93829] shadow-[2px_2px_0px_#1A1917] select-none pointer-events-none"
            >
              <span className="font-mono text-[8px] uppercase tracking-wider leading-tight">
                {isNew ? 'Found!' : 'Saved'}
              </span>
              <span className="font-hand text-base leading-none">★</span>
              <span className="font-mono text-[7px] uppercase tracking-wider leading-tight">
                Secret
              </span>
            </div>

            <div className="flex flex-col gap-4 relative z-10 pt-2">
              <div className="border-b border-[#1A1917]/20 pb-3 pr-10">
                <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
                  {tidbit.kicker}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#1A1917] mt-1 leading-snug">
                  {tidbit.title}
                </h2>
              </div>

              <p className="font-hand text-xl sm:text-[22px] leading-[1.6] text-[#1A1917] whitespace-pre-wrap">
                {tidbit.body}
              </p>

              <div className="pt-3 border-t border-[#1A1917]/15 flex items-center justify-between gap-4">
                <p className="text-xs font-mono text-[#5C5852] leading-snug">
                  {tidbit.footnote}
                </p>
                <div className="flex items-center gap-1 shrink-0">
                  {tidbit.id === 'secret_all_found' ? (
                    <>
                      <SnoopySketchSmall className="w-10 h-10" />
                      <WoodstockFlutter className="w-9 h-8" />
                    </>
                  ) : (
                    <WoodstockFlutter className="w-9 h-8" />
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
