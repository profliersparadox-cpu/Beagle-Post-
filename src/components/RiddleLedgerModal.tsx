import { X } from 'lucide-react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SECRET_TIDBITS, type SecretMeta } from '../utils/discoveryStore';

interface RiddleLedgerModalProps {
  open: boolean;
  discoveredIds: string[];
  onClose: () => void;
  onSelectFound: (tidbit: SecretMeta) => void;
}

export function RiddleLedgerModal({
  open,
  discoveredIds,
  onClose,
  onSelectFound,
}: RiddleLedgerModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const foundCount = SECRET_TIDBITS.filter((t) =>
    discoveredIds.includes(t.id)
  ).length;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Field Notes & Secret Riddles"
      onClick={onClose}
      className="fixed inset-0 z-[60] bg-[#1A1917]/70 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="comic-panel bg-[#FAF7F0] max-w-2xl w-full p-6 sm:p-8 relative animate-letter-unfold my-auto max-h-[88vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close riddles"
          className="absolute top-4 right-4 w-9 h-9 border-[1.5px] border-[#1A1917] bg-white hover:bg-[#F2ECE1] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="border-b-2 border-[#1A1917] pb-3 pr-10 mb-5">
          <p className="font-mono text-xs uppercase tracking-wider text-[#D93829] tabular-nums">
            Hidden Ledger · {foundCount} of {SECRET_TIDBITS.length} Found
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917] mt-1">
            Whispers Around Town
          </h2>
          <p className="font-hand text-lg text-[#5C5852] mt-1">
            No sparkles giving them away—just quiet clues if you want to hunt for every last slip.
          </p>
        </div>

        <ol className="flex flex-col divide-y divide-[#1A1917]/15">
          {SECRET_TIDBITS.map((item, idx) => {
            const found = discoveredIds.includes(item.id);
            return (
              <li key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                <div className="flex gap-3 min-w-0">
                  <span className="font-mono text-xs text-[#5C5852] tabular-nums pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <div>
                    <p
                      className={`font-hand text-xl leading-snug ${
                        found ? 'text-[#1A1917]' : 'text-[#5C5852]'
                      }`}
                    >
                      {found ? item.title : `“${item.riddle}”`}
                    </p>
                    <p className="font-mono text-[11px] text-[#5C5852] mt-0.5">
                      {found ? 'Discovered · Click to re-read' : 'Still hidden somewhere in town'}
                    </p>
                  </div>
                </div>
                {found && (
                  <button
                    type="button"
                    onClick={() => onSelectFound(item)}
                    className="comic-btn-secondary px-3 py-1 text-xs font-semibold rounded shrink-0 cursor-pointer"
                  >
                    Read
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>,
    document.body
  );
}
