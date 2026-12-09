import { Check, Copy, Eye, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { BirthdayBook } from '../types';

interface ShareGiftModalProps {
  isOpen: boolean;
  book: BirthdayBook | null;
  onClose: () => void;
  onUpdateSharing: (isPublicGift: boolean, allowGuestWishes: boolean) => Promise<void>;
  onEnterPreview: () => void;
}

export function ShareGiftModal({
  isOpen,
  book,
  onClose,
  onUpdateSharing,
  onEnterPreview,
}: ShareGiftModalProps) {
  const [isPublic, setIsPublic] = useState(false);
  const [allowGuests, setAllowGuests] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen || !book) return;
    setIsPublic(book.isPublicGift);
    setAllowGuests(book.allowGuestWishes);
    setCopied(false);
  }, [isOpen, book]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, saving, onClose]);

  if (!isOpen || !book) return null;

  const shareUrl = `${window.location.origin}/#gift=${book.id}`;

  const handleToggle = async (nextPublic: boolean, nextGuests: boolean) => {
    setIsPublic(nextPublic);
    setAllowGuests(nextGuests);
    setSaving(true);
    try {
      await onUpdateSharing(nextPublic, nextGuests);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share Birthday Edition"
      className="fixed inset-0 z-50 bg-[#1A1917]/75 flex items-center justify-center p-4 sm:p-6"
    >
      <div className="comic-panel max-w-lg w-full overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b-[1.5px] border-[#1A1917] bg-[#F2ECE1]">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
              Gift Delivery
            </p>
            <h2 className="font-display text-2xl font-bold text-[#1A1917]">
              Share Birthday Keepsake
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="w-10 h-10 rounded border-[1.5px] border-[#1A1917] bg-white hover:bg-[#FAF7F0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5">
          <label className="flex items-start gap-3 p-3.5 border-[1.5px] border-[#1A1917] bg-[#FAF7F0] rounded cursor-pointer">
            <input
              type="checkbox"
              checked={isPublic}
              disabled={saving}
              onChange={(e) => handleToggle(e.target.checked, e.target.checked ? allowGuests : false)}
              className="mt-1 w-4 h-4 accent-[#D93829]"
            />
            <div>
              <p className="text-sm font-bold text-[#1A1917]">
                Enable Gift Link Access
              </p>
              <p className="text-xs text-[#5C5852] mt-0.5 leading-relaxed">
                Anyone with the private gift URL can open and read {book.honoreeName}&apos;s birthday edition, including photos, sketches, and attachments.
              </p>
            </div>
          </label>

          <label
            className={`flex items-start gap-3 p-3.5 border-[1.5px] border-[#1A1917] rounded ${
              isPublic ? 'bg-[#FAF7F0] cursor-pointer' : 'bg-[#F2ECE1]/60 opacity-60 cursor-not-allowed'
            }`}
          >
            <input
              type="checkbox"
              checked={allowGuests}
              disabled={!isPublic || saving}
              onChange={(e) => handleToggle(isPublic, e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#D93829]"
            />
            <div>
              <p className="text-sm font-bold text-[#1A1917]">
                Allow Friends to Sign &amp; Attach Notes
              </p>
              <p className="text-xs text-[#5C5852] mt-0.5 leading-relaxed">
                Friends who open the gift link can sign in with Google to write their own birthday note and attach photos or sketches.
              </p>
            </div>
          </label>

          {isPublic && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-[#1A1917]">
                Direct Gift Link
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Gift share URL"
                  className="flex-1 px-3 py-2 text-xs font-mono bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded select-all"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="comic-btn-primary px-4 py-2 text-xs font-semibold rounded flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t-[1.5px] border-[#1A1917]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEnterPreview();
              }}
              className="comic-btn-secondary px-4 py-2 text-xs font-semibold rounded flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Gift View</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="comic-btn-primary px-5 py-2 text-xs font-semibold rounded cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
