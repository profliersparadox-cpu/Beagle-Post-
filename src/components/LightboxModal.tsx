import { Download, X } from 'lucide-react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { NoteAttachment } from '../types';

interface LightboxModalProps {
  attachment: NoteAttachment | null;
  onClose: () => void;
}

export function LightboxModal({ attachment, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!attachment) return;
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
  }, [attachment, onClose]);

  if (!attachment) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={attachment.name}
      className="fixed inset-0 z-[60] bg-[#1A1917]/80 flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="comic-panel max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh] animate-letter-unfold"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b-[1.5px] border-[#1A1917] bg-[#F2ECE1]">
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{attachment.name}</p>
            {attachment.caption && (
              <p className="text-xs text-[#5C5852] truncate">{attachment.caption}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={attachment.dataUrl}
              download={attachment.name}
              className="comic-btn-secondary px-3 py-1.5 text-xs font-semibold rounded flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="w-9 h-9 rounded border-[1.5px] border-[#1A1917] bg-white hover:bg-[#FAF7F0] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="p-4 sm:p-6 bg-[#FAF7F0] overflow-auto flex items-center justify-center">
          <img
            src={attachment.dataUrl}
            alt={attachment.caption || attachment.name}
            referrerPolicy="no-referrer"
            className="max-h-[70vh] w-auto object-contain border-[1.5px] border-[#1A1917] bg-white"
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
