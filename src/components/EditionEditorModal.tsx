import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  EDITION_THEME_META,
  type BirthdayBook,
  type EditionTheme,
} from '../types';

interface EditionEditorModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialBook?: BirthdayBook | null;
  onClose: () => void;
  onSubmit: (values: {
    honoreeName: string;
    headline: string;
    subheadline: string;
    birthdayDate: string;
    editionTheme: EditionTheme;
  }) => Promise<void>;
}

export function EditionEditorModal({
  isOpen,
  mode,
  initialBook,
  onClose,
  onSubmit,
}: EditionEditorModalProps) {
  const [honoreeName, setHonoreeName] = useState('');
  const [headline, setHeadline] = useState('');
  const [subheadline, setSubheadline] = useState('');
  const [birthdayDate, setBirthdayDate] = useState('');
  const [editionTheme, setEditionTheme] = useState<EditionTheme>('doghouse-red');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (mode === 'edit' && initialBook) {
      setHonoreeName(initialBook.honoreeName);
      setHeadline(initialBook.headline);
      setSubheadline(initialBook.subheadline);
      setBirthdayDate(initialBook.birthdayDate);
      setEditionTheme(initialBook.editionTheme);
    } else {
      setHonoreeName('');
      setHeadline('Happy Birthday, Good Grief It’s Your Special Day!');
      setSubheadline(
        'A Sunday-edition keepsake filled with handwritten notes, comic memories, sketches, and snapshots collected just for you.'
      );
      setBirthdayDate(
        new Date().toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })
      );
      setEditionTheme('doghouse-red');
    }
  }, [isOpen, mode, initialBook]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!honoreeName.trim()) {
      setErrorMsg('Please enter the birthday person’s name.');
      return;
    }
    if (!headline.trim()) {
      setErrorMsg('Please enter a front-page headline.');
      return;
    }
    if (!birthdayDate.trim()) {
      setErrorMsg('Please enter the celebration date.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        honoreeName: honoreeName.trim().slice(0, 80),
        headline: headline.trim().slice(0, 140),
        subheadline: subheadline.trim().slice(0, 280),
        birthdayDate: birthdayDate.trim().slice(0, 40),
        editionTheme,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save edition.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? 'Create Birthday Edition' : 'Edit Front Page'}
      className="fixed inset-0 z-[60] bg-[#1A1917]/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div className="comic-panel max-w-2xl w-full my-auto overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b-[1.5px] border-[#1A1917] bg-[#F2ECE1]">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
              Front Page Press
            </p>
            <h2 className="font-display text-2xl font-bold text-[#1A1917]">
              {mode === 'create' ? 'Create Birthday Edition' : 'Customize Front Page'}
            </h2>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded border-[1.5px] border-[#1A1917] bg-white hover:bg-[#FAF7F0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 overflow-y-auto flex flex-col gap-4">
          {errorMsg && (
            <div className="px-4 py-3 border-[1.5px] border-[#D93829] bg-[#D93829]/10 text-sm">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="honoree-name"
                className="block text-xs font-semibold text-[#1A1917] mb-1.5"
              >
                Birthday Honoree Name
              </label>
              <input
                id="honoree-name"
                type="text"
                maxLength={80}
                value={honoreeName}
                onChange={(e) => setHonoreeName(e.target.value)}
                placeholder="e.g., Maya Lin"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded"
              />
            </div>
            <div>
              <label
                htmlFor="birthday-date"
                className="block text-xs font-semibold text-[#1A1917] mb-1.5"
              >
                Celebration Date
              </label>
              <input
                id="birthday-date"
                type="text"
                maxLength={40}
                value={birthdayDate}
                onChange={(e) => setBirthdayDate(e.target.value)}
                placeholder="e.g., December 25, 2026"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="edition-headline"
              className="block text-xs font-semibold text-[#1A1917] mb-1.5"
            >
              Front Page Headline
            </label>
            <input
              id="edition-headline"
              type="text"
              maxLength={140}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded"
            />
          </div>

          <div>
            <label
              htmlFor="edition-subheadline"
              className="block text-xs font-semibold text-[#1A1917] mb-1.5"
            >
              Editorial Dedication
            </label>
            <textarea
              id="edition-subheadline"
              rows={3}
              maxLength={280}
              value={subheadline}
              onChange={(e) => setSubheadline(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#1A1917] mb-2">
              Cover Illustration
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(EDITION_THEME_META) as EditionTheme[]).map((key) => {
                const item = EDITION_THEME_META[key];
                const active = editionTheme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setEditionTheme(key)}
                    className={`flex items-center gap-3 p-2.5 border-[1.5px] rounded text-left cursor-pointer transition-colors ${
                      active
                        ? 'border-[#D93829] bg-[#F2ECE1] ring-1 ring-[#D93829]'
                        : 'border-[#1A1917] bg-white hover:bg-[#FAF7F0]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.label}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-cover border border-[#1A1917] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1A1917]">{item.label}</p>
                      <p className="text-[11px] text-[#5C5852] line-clamp-2">{item.caption}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t-[1.5px] border-[#1A1917]">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="comic-btn-secondary px-4 py-2 text-sm font-semibold rounded cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="comic-btn-primary px-6 py-2 text-sm font-semibold rounded cursor-pointer disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : mode === 'create'
                  ? 'Create Edition'
                  : 'Save Front Page'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
