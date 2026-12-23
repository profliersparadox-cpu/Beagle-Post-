import {
  FileUp,
  ImagePlus,
  Link2,
  PenTool,
  Trash2,
  X,
  FileText,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CATEGORY_LABELS,
  STAMP_META,
  type BirthdayNote,
  type DraftAttachment,
  type NoteAttachment,
  type NoteCategory,
  type NoteStamp,
} from '../types';
import {
  createDoodleAttachment,
  formatBytes,
  normalizeSafeHttpUrl,
  readSmallFileAttachment,
} from '../utils/attachments';
import { DoodlePad } from './DoodlePad';

interface NoteComposerModalProps {
  isOpen: boolean;
  bookId: string;
  defaultAuthorName: string;
  defaultCategory?: NoteCategory;
  defaultStamp?: NoteStamp;
  giftContextLabel?: string | null;
  editingNote: BirthdayNote | null;
  existingAttachments: NoteAttachment[];
  onClose: () => void;
  onSave: (payload: {
    noteId?: string;
    authorName: string;
    title: string;
    body: string;
    category: NoteCategory;
    stamp: NoteStamp;
    newAttachments: DraftAttachment[];
    removedAttachmentIds: string[];
  }) => Promise<void>;
}

const DRAFT_STORAGE_PREFIX = 'beagle_post_draft_v1_';

export function NoteComposerModal({
  isOpen,
  bookId,
  defaultAuthorName,
  defaultCategory = 'letter',
  defaultStamp = 'typewriter',
  giftContextLabel = null,
  editingNote,
  existingAttachments,
  onClose,
  onSave,
}: NoteComposerModalProps) {
  const [authorName, setAuthorName] = useState(defaultAuthorName);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<NoteCategory>('letter');
  const [stamp, setStamp] = useState<NoteStamp>('typewriter');

  const [keptExisting, setKeptExisting] = useState<NoteAttachment[]>([]);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [newAttachments, setNewAttachments] = useState<DraftAttachment[]>([]);

  const [showDoodlePad, setShowDoodlePad] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkCaption, setLinkCaption] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setShowDoodlePad(false);
    setShowLinkInput(false);

    if (editingNote) {
      setAuthorName(editingNote.authorName);
      setTitle(editingNote.title);
      setBody(editingNote.body);
      setCategory(editingNote.category);
      setStamp(editingNote.stamp);
      setKeptExisting(existingAttachments);
      setRemovedIds([]);
      setNewAttachments([]);
    } else {
      setKeptExisting([]);
      setRemovedIds([]);
      setNewAttachments([]);
      try {
        const raw = localStorage.getItem(`${DRAFT_STORAGE_PREFIX}${bookId}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          setAuthorName(parsed.authorName || defaultAuthorName);
          setTitle(parsed.title || '');
          setBody(parsed.body || '');
          setCategory(defaultCategory || parsed.category || 'letter');
          setStamp(defaultStamp || parsed.stamp || 'typewriter');
        } else {
          setAuthorName(defaultAuthorName);
          setTitle('');
          setBody('');
          setCategory(defaultCategory);
          setStamp(defaultStamp);
        }
      } catch {
        setAuthorName(defaultAuthorName);
        setTitle('');
        setBody('');
        setCategory(defaultCategory);
        setStamp(defaultStamp);
      }
    }
  }, [isOpen, editingNote, existingAttachments, bookId, defaultAuthorName, defaultCategory, defaultStamp]);

  useEffect(() => {
    if (!isOpen || editingNote) return;
    try {
      localStorage.setItem(
        `${DRAFT_STORAGE_PREFIX}${bookId}`,
        JSON.stringify({ authorName, title, body, category, stamp })
      );
    } catch {
      // ignore storage quota
    }
  }, [isOpen, editingNote, bookId, authorName, title, body, category, stamp]);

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

  const totalAttachments = keptExisting.length + newAttachments.length;

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    const remainingSlots = 6 - totalAttachments;
    if (remainingSlots <= 0) {
      setErrorMsg('Maximum of 6 attachments per note reached.');
      return;
    }

    const picked = Array.from(files).slice(0, remainingSlots);
    const added: DraftAttachment[] = [];
    for (const file of picked) {
      try {
        const att = await readSmallFileAttachment(file);
        added.push(att);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to attach file.');
      }
    }
    if (added.length > 0) {
      setNewAttachments((prev) => [...prev, ...added]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddLink = () => {
    setErrorMsg(null);
    if (totalAttachments >= 6) {
      setErrorMsg('Maximum of 6 attachments per note reached.');
      return;
    }
    const safeUrl = normalizeSafeHttpUrl(linkUrl);
    if (!safeUrl) {
      setErrorMsg('Please enter a valid http:// or https:// URL.');
      return;
    }
    const label = (linkTitle.trim() || safeUrl).slice(0, 140);
    setNewAttachments((prev) => [
      ...prev,
      {
        tempId: `lnk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        kind: 'link',
        name: label,
        mimeType: 'text/uri-list',
        sizeBytes: 0,
        dataUrl: '',
        externalUrl: safeUrl,
        caption: linkCaption.trim().slice(0, 200),
      },
    ]);
    setLinkTitle('');
    setLinkUrl('');
    setLinkCaption('');
    setShowLinkInput(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanAuthor = authorName.trim().slice(0, 80);
    const cleanTitle = title.trim().slice(0, 120);
    const cleanBody = body.trim().slice(0, 15000);

    if (!cleanAuthor) {
      setErrorMsg('Please enter your name or signature.');
      return;
    }
    if (!cleanTitle) {
      setErrorMsg('Please give your birthday note a title or comic caption.');
      return;
    }
    if (!cleanBody) {
      setErrorMsg('Please write your birthday message before saving.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        noteId: editingNote?.id,
        authorName: cleanAuthor,
        title: cleanTitle,
        body: cleanBody,
        category,
        stamp,
        newAttachments,
        removedAttachmentIds: removedIds,
      });
      if (!editingNote) {
        localStorage.removeItem(`${DRAFT_STORAGE_PREFIX}${bookId}`);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save note.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingNote ? 'Edit Birthday Note' : 'Write a Birthday Note'}
      className="fixed inset-0 z-[60] bg-[#1A1917]/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div className="comic-panel max-w-3xl w-full my-auto max-h-[92vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b-[1.5px] border-[#1A1917] bg-[#F2ECE1]">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
              {giftContextLabel || 'Birthday Keepsake'}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#1A1917]">
              {editingNote ? 'Edit Birthday Note' : 'Write & Attach'}
            </h2>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close composer"
            className="w-10 h-10 rounded border-[1.5px] border-[#1A1917] bg-white hover:bg-[#FAF7F0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex flex-col gap-5">
          {errorMsg && (
            <div
              role="alert"
              className="px-4 py-3 border-[1.5px] border-[#D93829] bg-[#D93829]/10 text-sm text-[#1A1917]"
            >
              <strong className="text-[#D93829]">Notice: </strong>
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="note-author"
                className="block text-xs font-semibold text-[#1A1917] mb-1.5"
              >
                Signed By
              </label>
              <input
                id="note-author"
                type="text"
                maxLength={80}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name or nickname"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded focus:outline-none focus:ring-2 focus:ring-[#D93829]"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#1A1917] mb-1.5">
                Entry Type
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-[#F2ECE1] border-[1.5px] border-[#1A1917] rounded">
                {(Object.keys(CATEGORY_LABELS) as NoteCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-2 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap truncate cursor-pointer ${
                      category === cat
                        ? 'bg-[#1A1917] text-white'
                        : 'text-[#1A1917] hover:bg-white/60'
                    }`}
                  >
                    {cat === 'letter'
                      ? 'Letter'
                      : cat === 'memory'
                        ? 'Memory'
                        : cat === 'comic'
                          ? 'Comic'
                          : 'Toast'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="note-title"
              className="block text-xs font-semibold text-[#1A1917] mb-1.5"
            >
              Headline or Comic Strip Caption
            </label>
            <input
              id="note-title"
              type="text"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., It was a bright and sunny birthday morning..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded focus:outline-none focus:ring-2 focus:ring-[#D93829]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#1A1917] mb-1.5">
              Choose a Comic Stamp
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(Object.keys(STAMP_META) as NoteStamp[]).map((key) => {
                const item = STAMP_META[key];
                const selected = stamp === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStamp(key)}
                    className={`flex items-center gap-2.5 p-2 border-[1.5px] rounded text-left cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#D93829] bg-[#F2ECE1] ring-1 ring-[#D93829]'
                        : 'border-[#1A1917] bg-white hover:bg-[#FAF7F0]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.label}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 object-cover border border-[#1A1917] shrink-0"
                    />
                    <span className="text-xs font-semibold text-[#1A1917] leading-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="note-body"
                className="block text-xs font-semibold text-[#1A1917]"
              >
                Your Message
              </label>
              <span className="text-xs font-mono tabular-nums text-[#5C5852]">
                {body.length} / 15000
              </span>
            </div>
            <textarea
              id="note-body"
              rows={5}
              maxLength={15000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write a heartfelt birthday wish, favorite story, or inside joke..."
              className="w-full px-3.5 py-3 text-[15px] leading-relaxed bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded focus:outline-none focus:ring-2 focus:ring-[#D93829]"
            />
          </div>

          {/* Attachments Section */}
          <div className="border-t-[1.5px] border-[#D8D0C2] pt-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-[#1A1917]">
                  Attachments
                </h3>
                <p className="text-xs text-[#5C5852]">
                  Add photos, hand-drawn sketches, small files (PDF/audio/TXT), or keepsake links ({totalAttachments}/6).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,application/pdf,text/plain,audio/*"
                  onChange={(e) => handleFilesSelected(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={totalAttachments >= 6}
                  onClick={() => fileInputRef.current?.click()}
                  className="comic-btn-secondary px-3 py-1.5 text-xs font-semibold rounded flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Photo / File</span>
                </button>
                <button
                  type="button"
                  disabled={totalAttachments >= 6}
                  onClick={() => {
                    setShowDoodlePad((v) => !v);
                    setShowLinkInput(false);
                  }}
                  className="comic-btn-secondary px-3 py-1.5 text-xs font-semibold rounded flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>Draw Sketch</span>
                </button>
                <button
                  type="button"
                  disabled={totalAttachments >= 6}
                  onClick={() => {
                    setShowLinkInput((v) => !v);
                    setShowDoodlePad(false);
                  }}
                  className="comic-btn-secondary px-3 py-1.5 text-xs font-semibold rounded flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Add Link</span>
                </button>
              </div>
            </div>

            {showDoodlePad && (
              <DoodlePad
                onCancel={() => setShowDoodlePad(false)}
                onAttachSketch={(dataUrl) => {
                  setNewAttachments((prev) => [
                    ...prev,
                    createDoodleAttachment(dataUrl, 'Birthday Sketch'),
                  ]);
                  setShowDoodlePad(false);
                }}
              />
            )}

            {showLinkInput && (
              <div className="border-[1.5px] border-[#1A1917] bg-[#F2ECE1] p-4 rounded-lg flex flex-col gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    maxLength={140}
                    value={linkTitle}
                    onChange={(e) => setLinkTitle(e.target.value)}
                    placeholder="Link label (e.g., Birthday Playlist)"
                    className="px-3 py-2 text-sm bg-white border border-[#1A1917] rounded"
                  />
                  <input
                    type="url"
                    maxLength={500}
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="px-3 py-2 text-sm bg-white border border-[#1A1917] rounded"
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <input
                    type="text"
                    maxLength={200}
                    value={linkCaption}
                    onChange={(e) => setLinkCaption(e.target.value)}
                    placeholder="Optional caption"
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#1A1917] rounded"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowLinkInput(false)}
                      className="px-3 py-1.5 text-xs font-semibold border border-[#1A1917] bg-white rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleAddLink}
                      className="comic-btn-primary px-3.5 py-1.5 text-xs font-semibold rounded cursor-pointer"
                    >
                      Attach Link
                    </button>
                  </div>
                </div>
              </div>
            )}

            {(keptExisting.length > 0 || newAttachments.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {keptExisting.map((att) => (
                  <div
                    key={att.id}
                    className="border border-[#1A1917] bg-[#FAF7F0] p-2.5 rounded flex items-center gap-3"
                  >
                    {att.kind === 'image' || att.kind === 'doodle' ? (
                      <img
                        src={att.dataUrl}
                        alt={att.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 object-cover border border-[#1A1917] shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 border border-[#1A1917] bg-white flex items-center justify-center shrink-0">
                        {att.kind === 'link' ? (
                          <Link2 className="w-5 h-5 text-[#D93829]" />
                        ) : (
                          <FileText className="w-5 h-5 text-[#1A1917]" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate">{att.name}</p>
                      <p className="text-[11px] text-[#5C5852] truncate">
                        Saved · {att.kind === 'link' ? att.externalUrl : formatBytes(att.sizeBytes)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setKeptExisting((prev) => prev.filter((x) => x.id !== att.id));
                        setRemovedIds((prev) => [...prev, att.id]);
                      }}
                      aria-label={`Remove ${att.name}`}
                      className="w-8 h-8 rounded border border-[#1A1917] bg-white hover:bg-[#D93829] hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {newAttachments.map((att) => (
                  <div
                    key={att.tempId}
                    className="border border-[#1A1917] bg-white p-2.5 rounded flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-3">
                      {att.kind === 'image' || att.kind === 'doodle' ? (
                        <img
                          src={att.dataUrl}
                          alt={att.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 object-cover border border-[#1A1917] shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 border border-[#1A1917] bg-[#FAF7F0] flex items-center justify-center shrink-0">
                          {att.kind === 'link' ? (
                            <Link2 className="w-5 h-5 text-[#D93829]" />
                          ) : (
                            <FileUp className="w-5 h-5 text-[#1A1917]" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate">{att.name}</p>
                        <p className="text-[11px] text-[#5C5852] truncate">
                          Ready to save ·{' '}
                          {att.kind === 'link' ? att.externalUrl : formatBytes(att.sizeBytes)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setNewAttachments((prev) =>
                            prev.filter((x) => x.tempId !== att.tempId)
                          )
                        }
                        aria-label={`Remove ${att.name}`}
                        className="w-8 h-8 rounded border border-[#1A1917] bg-white hover:bg-[#D93829] hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      maxLength={200}
                      value={att.caption}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewAttachments((prev) =>
                          prev.map((x) =>
                            x.tempId === att.tempId ? { ...x, caption: val } : x
                          )
                        );
                      }}
                      placeholder="Add an optional caption..."
                      className="w-full px-2.5 py-1 text-xs bg-[#FAF7F0] border border-[#D8D0C2] rounded"
                    />
                  </div>
                ))}
              </div>
            )}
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
              {saving ? 'Saving...' : editingNote ? 'Save Changes' : 'Save Note'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
