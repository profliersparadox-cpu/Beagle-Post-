import {
  Camera,
  Copy,
  FlipHorizontal2,
  Layers,
  RotateCcw,
  RotateCw,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

export type StickerCategory = 'emoji' | 'puffy' | 'shapes';

export interface PlacedSticker {
  uid: string;
  stickerId: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  size: number; // px relative to 400px base stage
  rotation: number; // deg
  flipX?: boolean;
}

export interface StickerDef {
  id: string;
  label: string;
  category: StickerCategory;
  emoji?: string;
}

export interface FaceBackdropOption {
  id: string;
  label: string;
  bg: string;
  dot: string;
}

export const FACE_BACKDROPS: FaceBackdropOption[] = [
  { id: 'blush', label: 'Soft Pink', bg: '#FDE9EE', dot: '#F4BCCB' },
  { id: 'cream', label: 'Warm Cream', bg: '#FAF4E6', dot: '#E2D4B7' },
  { id: 'sky', label: 'Baby Blue', bg: '#E3F0FA', dot: '#B9D6EC' },
  { id: 'mint', label: 'Mint Dot', bg: '#E4F3EA', dot: '#B4D9C2' },
  { id: 'butter', label: 'Butter', bg: '#FDF4D5', dot: '#EAD286' },
  { id: 'lavender', label: 'Lilac', bg: '#EFE7FA', dot: '#D1BCEB' },
];

export const STICKER_DEFS: StickerDef[] = [
  // Emoji stickers
  { id: 'em-heart-red', label: 'Heart', category: 'emoji', emoji: '❤️' },
  { id: 'em-sparkle-heart', label: 'Sparkle Heart', category: 'emoji', emoji: '💖' },
  { id: 'em-two-hearts', label: 'Two Hearts', category: 'emoji', emoji: '💕' },
  { id: 'em-kiss', label: 'Kiss', category: 'emoji', emoji: '💋' },
  { id: 'em-blow-kiss', label: 'Blow Kiss', category: 'emoji', emoji: '😘' },
  { id: 'em-heart-eyes', label: 'Heart Eyes', category: 'emoji', emoji: '😍' },
  { id: 'em-smiling-hearts', label: 'Loved', category: 'emoji', emoji: '🥰' },
  { id: 'em-puppy', label: 'Puppy Eyes', category: 'emoji', emoji: '🥺' },
  { id: 'em-bow', label: 'Ribbon Bow', category: 'emoji', emoji: '🎀' },
  { id: 'em-sparkles', label: 'Sparkles', category: 'emoji', emoji: '✨' },
  { id: 'em-blossom', label: 'Blossom', category: 'emoji', emoji: '🌸' },
  { id: 'em-strawberry', label: 'Strawberry', category: 'emoji', emoji: '🍓' },
  { id: 'em-cherry', label: 'Cherries', category: 'emoji', emoji: '🍒' },
  { id: 'em-butterfly', label: 'Butterfly', category: 'emoji', emoji: '🦋' },
  { id: 'em-crown', label: 'Crown', category: 'emoji', emoji: '👑' },
  { id: 'em-party', label: 'Party', category: 'emoji', emoji: '🎉' },
  { id: 'em-cake', label: 'Cake', category: 'emoji', emoji: '🎂' },
  { id: 'em-teddy', label: 'Teddy', category: 'emoji', emoji: '🧸' },

  // Puffy colorful 3D vinyl stickers
  { id: 'puffy-heart-pink', label: 'Puffy Pink Heart', category: 'puffy' },
  { id: 'puffy-heart-lav', label: 'Puffy Lilac Heart', category: 'puffy' },
  { id: 'puffy-heart-peach', label: 'Puffy Peach Heart', category: 'puffy' },
  { id: 'puffy-cloud', label: 'Rainbow Cloud', category: 'puffy' },
  { id: 'puffy-daisy', label: 'Smiley Daisy', category: 'puffy' },
  { id: 'puffy-strawberry', label: 'Puffy Berry', category: 'puffy' },
  { id: 'puffy-bow', label: 'Puffy Bow', category: 'puffy' },
  { id: 'puffy-donut', label: 'Frosted Donut', category: 'puffy' },
  { id: 'puffy-moon', label: 'Sleepy Moon', category: 'puffy' },
  { id: 'puffy-paw', label: 'Pink Paw', category: 'puffy' },
  { id: 'puffy-lollipop', label: 'Swirl Pop', category: 'puffy' },
  { id: 'puffy-letter', label: 'Love Note', category: 'puffy' },
  { id: 'puffy-cupcake', label: 'Puffy Cupcake', category: 'puffy' },
  { id: 'puffy-butterfly', label: 'Puffy Butterfly', category: 'puffy' },
  { id: 'puffy-sun', label: 'Happy Sun', category: 'puffy' },
  { id: 'puffy-balloon', label: 'Red Balloon', category: 'puffy' },

  // Chunky colorful shapes & stars
  { id: 'star-gold', label: 'Gold Star', category: 'shapes' },
  { id: 'star-coral', label: 'Coral Star', category: 'shapes' },
  { id: 'star-sky', label: 'Sky Star', category: 'shapes' },
  { id: 'star-mint', label: 'Mint Star', category: 'shapes' },
  { id: 'star-lav', label: 'Lilac Star', category: 'shapes' },
  { id: 'star-shooting', label: 'Shooting Star', category: 'shapes' },
  { id: 'sparkle-pink', label: 'Pink Sparkle', category: 'shapes' },
  { id: 'sparkle-yellow', label: 'Starburst', category: 'shapes' },
  { id: 'heart-striped', label: 'Candy Heart', category: 'shapes' },
  { id: 'diamond-mint', label: 'Mint Gem', category: 'shapes' },
  { id: 'swirl-candy', label: 'Candy Swirl', category: 'shapes' },
  { id: 'rainbow-arch', label: 'Rainbow', category: 'shapes' },
  { id: 'bolt-gold', label: 'Sunny Bolt', category: 'shapes' },
  { id: 'tulip-pink', label: 'Little Tulip', category: 'shapes' },
  { id: 'note-coral', label: 'Music Note', category: 'shapes' },
  { id: 'dots-confetti', label: 'Confetti Dots', category: 'shapes' },
  { id: 'clover-mint', label: 'Lucky Clover', category: 'shapes' },
  { id: 'flower-berry', label: 'Berry Flower', category: 'shapes' },
];

const STICKER_MAP = new Map(STICKER_DEFS.map((s) => [s.id, s]));

export const STICKERS_STORAGE_KEY = 'beagle_post_snoopy_stickers_v1';

const DEFAULT_PLACED_STICKERS: PlacedSticker[] = [
  { uid: 'starter_s1', stickerId: 'puffy-heart-pink', x: 52, y: 58, size: 40, rotation: -12 },
  { uid: 'starter_s2', stickerId: 'star-gold', x: 43, y: 31, size: 34, rotation: 14 },
];

export function loadPlacedStickers(): PlacedSticker[] {
  try {
    const raw = window.localStorage.getItem(STICKERS_STORAGE_KEY);
    if (!raw) return DEFAULT_PLACED_STICKERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_PLACED_STICKERS;
    return parsed.filter(
      (item): item is PlacedSticker =>
        typeof item?.uid === 'string' &&
        typeof item?.stickerId === 'string' &&
        STICKER_MAP.has(item.stickerId) &&
        typeof item?.x === 'number' &&
        typeof item?.y === 'number'
    );
  } catch {
    return DEFAULT_PLACED_STICKERS;
  }
}

export function savePlacedStickers(items: PlacedSticker[]): void {
  try {
    window.localStorage.setItem(STICKERS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

/** Shared glossy die-cut SVG/Emoji sticker artwork rendered crisply on tray, drag ghost, canvas, and Polaroid */
export function StickerArtwork({ id }: { id: string }) {
  const uid = useId().replace(/:/g, '');
  const def = STICKER_MAP.get(id);
  if (!def) return null;

  if (def.category === 'emoji' && def.emoji) {
    return (
      <svg
        viewBox="0 0 64 64"
        className="w-full h-full select-none pointer-events-none overflow-visible"
        aria-hidden="true"
        style={{
          filter:
            'drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 0 1px #1A1917) drop-shadow(0 3px 2.5px rgba(26,25,23,0.22))',
        }}
      >
        <text
          x="32"
          y="34"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="44"
          style={{ userSelect: 'none' }}
        >
          {def.emoji}
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className="w-full h-full select-none pointer-events-none overflow-visible"
      style={{ filter: 'drop-shadow(0 3px 2.5px rgba(26,25,23,0.22))' }}
    >
      <defs>
        <radialGradient id={`g_pink_${uid}`} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFC2D9" />
          <stop offset="52%" stopColor="#FF6B9E" />
          <stop offset="100%" stopColor="#D63B74" />
        </radialGradient>
        <radialGradient id={`g_lav_${uid}`} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ECE0FF" />
          <stop offset="55%" stopColor="#B68CFA" />
          <stop offset="100%" stopColor="#7C4FD1" />
        </radialGradient>
        <radialGradient id={`g_peach_${uid}`} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFE1CE" />
          <stop offset="52%" stopColor="#FF946E" />
          <stop offset="100%" stopColor="#DF5332" />
        </radialGradient>
        <radialGradient id={`g_gold_${uid}`} cx="34%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#FFF7BE" />
          <stop offset="55%" stopColor="#FFD23F" />
          <stop offset="100%" stopColor="#DE9600" />
        </radialGradient>
        <radialGradient id={`g_mint_${uid}`} cx="34%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#DCFFF0" />
          <stop offset="55%" stopColor="#5FE0A8" />
          <stop offset="100%" stopColor="#1E9E6B" />
        </radialGradient>
        <radialGradient id={`g_sky_${uid}`} cx="34%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#E1F5FF" />
          <stop offset="55%" stopColor="#6EC3F7" />
          <stop offset="100%" stopColor="#2679BA" />
        </radialGradient>
        <radialGradient id={`g_red_${uid}`} cx="34%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#FFABA3" />
          <stop offset="52%" stopColor="#F0473B" />
          <stop offset="100%" stopColor="#AE1D15" />
        </radialGradient>
      </defs>

      {/* --- PUFFY COLORFUL 3D VINYL STICKERS --- */}
      {id === 'puffy-heart-pink' && (
        <g>
          <path d="M32 54 C10 39 7 18 20 12 C27 9 32 16 32 18 C32 16 37 9 44 12 C57 18 54 39 32 54 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <path d="M32 54 C10 39 7 18 20 12 C27 9 32 16 32 18 C32 16 37 9 44 12 C57 18 54 39 32 54 Z" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M18 21 C19 16 24 15 27 17" fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" opacity="0.88" />
          <circle cx="43" cy="20" r="2.2" fill="#FFFFFF" opacity="0.7" />
        </g>
      )}
      {id === 'puffy-heart-lav' && (
        <g>
          <path d="M32 54 C10 39 7 18 20 12 C27 9 32 16 32 18 C32 16 37 9 44 12 C57 18 54 39 32 54 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <path d="M32 54 C10 39 7 18 20 12 C27 9 32 16 32 18 C32 16 37 9 44 12 C57 18 54 39 32 54 Z" fill={`url(#g_lav_${uid})`} stroke="#532E96" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M18 21 C19 16 24 15 27 17" fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" opacity="0.9" />
          <circle cx="43" cy="20" r="2.2" fill="#FFFFFF" opacity="0.72" />
        </g>
      )}
      {id === 'puffy-heart-peach' && (
        <g>
          <path d="M32 54 C10 39 7 18 20 12 C27 9 32 16 32 18 C32 16 37 9 44 12 C57 18 54 39 32 54 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <path d="M32 54 C10 39 7 18 20 12 C27 9 32 16 32 18 C32 16 37 9 44 12 C57 18 54 39 32 54 Z" fill={`url(#g_peach_${uid})`} stroke="#A13018" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M18 21 C19 16 24 15 27 17" fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" opacity="0.88" />
        </g>
      )}
      {id === 'puffy-cloud' && (
        <g>
          <path d="M16 42 H48 C56 42 56 29 48 29 C46 18 32 16 28 24 C20 20 12 27 14 33 C8 34 9 42 16 42 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <path d="M18 29 C22 14 42 14 46 29" fill="none" stroke="#FF6B9E" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M22 29 C26 19 38 19 42 29" fill="none" stroke="#FFD23F" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M26 29 C29 24 35 24 38 29" fill="none" stroke="#5FE0A8" strokeWidth="4" strokeLinecap="round" />
          <path d="M16 44 H48 C55 44 55 32 47 32 C45 22 33 20 28 28 C21 24 14 30 16 36 C10 36 10 44 16 44 Z" fill={`url(#g_sky_${uid})`} stroke="#1B5B8F" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18 37 C22 31 28 31 32 34" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
          <circle cx="28" cy="38" r="1.6" fill="#1A1917" />
          <circle cx="38" cy="38" r="1.6" fill="#1A1917" />
          <path d="M31 40 Q33 42.5 35 40" fill="none" stroke="#1A1917" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}
      {id === 'puffy-daisy' && (
        <g>
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle key={deg} cx={32 + Math.cos((deg * Math.PI) / 180) * 16} cy={32 + Math.sin((deg * Math.PI) / 180) * 16} r="11" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          ))}
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle key={deg} cx={32 + Math.cos((deg * Math.PI) / 180) * 15} cy={32 + Math.sin((deg * Math.PI) / 180) * 15} r="9.5" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2" />
          ))}
          <circle cx="32" cy="32" r="11.5" fill={`url(#g_gold_${uid})`} stroke="#A66A00" strokeWidth="2" />
          <path d="M26 26 Q30 22 35 25" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          <circle cx="28" cy="31" r="1.7" fill="#1A1917" />
          <circle cx="36" cy="31" r="1.7" fill="#1A1917" />
          <path d="M29 35 Q32 38 35 35" fill="none" stroke="#1A1917" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {id === 'puffy-strawberry' && (
        <g>
          <path d="M32 54 C14 48 12 24 22 18 H42 C52 24 50 48 32 54 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <path d="M32 54 C14 48 12 24 22 18 H42 C52 24 50 48 32 54 Z" fill={`url(#g_red_${uid})`} stroke="#7D1410" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M18 18 Q24 10 32 16 Q40 10 46 18 Q38 25 32 20 Q26 25 18 18 Z" fill={`url(#g_mint_${uid})`} stroke="#146947" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 13 V8" stroke="#146947" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 25 C20 32 22 39 26 44" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.72" />
          {[[26, 28], [38, 28], [32, 34], [24, 38], [40, 38], [32, 44]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="1.6" ry="2.4" fill="#FFE794" />
          ))}
        </g>
      )}
      {id === 'puffy-bow' && (
        <g>
          <path d="M32 32 C16 12 6 16 8 32 C6 46 16 50 32 32 Z M32 32 C48 12 58 16 56 32 C58 46 48 50 32 32 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <path d="M27 36 L18 54 L28 49 L32 38 Z M37 36 L46 54 L36 49 L32 38 Z" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 32 C15 12 6 16 8 31 C6 45 15 48 32 32 Z" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2.2" />
          <path d="M32 32 C49 12 58 16 56 31 C58 45 49 48 32 32 Z" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2.2" />
          <path d="M14 24 C17 20 22 21 25 25" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
          <path d="M39 25 C42 21 47 20 50 24" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
          <rect x="26" y="25" width="12" height="14" rx="5" fill={`url(#g_peach_${uid})`} stroke="#8F1D48" strokeWidth="2.2" />
        </g>
      )}
      {id === 'puffy-donut' && (
        <g>
          <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" />
          <circle cx="32" cy="32" r="21" fill="#E3AD74" stroke="#7A4B1E" strokeWidth="2.2" />
          <path d="M13 31 C11 18 22 11 32 11 C43 11 53 19 51 31 C47 36 43 32 39 36 C35 39 31 33 27 36 C22 39 17 34 13 31 Z" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2" />
          <circle cx="32" cy="32" r="7.5" fill="#FAF7F0" stroke="#7A4B1E" strokeWidth="2.2" />
          <path d="M19 20 C24 15 32 14 39 16" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
          <rect x="20" y="22" width="5" height="2.4" rx="1" fill="#FFD23F" transform="rotate(-25 22 23)" />
          <rect x="40" y="22" width="5" height="2.4" rx="1" fill="#5FE0A8" transform="rotate(28 42 23)" />
          <rect x="30" y="16" width="5" height="2.4" rx="1" fill="#6EC3F7" transform="rotate(12 32 17)" />
          <rect x="43" y="30" width="5" height="2.4" rx="1" fill="#FFFFFF" transform="rotate(-40 45 31)" />
        </g>
      )}
      {id === 'puffy-moon' && (
        <g>
          <path d="M39 11 C21 11 10 26 16 42 C21 53 38 56 49 46 C34 48 24 37 26 24 C27 18 32 13 39 11 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <path d="M39 11 C21 11 10 26 16 42 C21 53 38 56 49 46 C34 48 24 37 26 24 C27 18 32 13 39 11 Z" fill={`url(#g_gold_${uid})`} stroke="#A66A00" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M22 20 C17 26 17 34 20 40" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.82" />
          <circle cx="24" cy="36" r="1.8" fill="#1A1917" />
          <path d="M26 42 Q29 44 32 41" fill="none" stroke="#1A1917" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="46" cy="20" r="3" fill={`url(#g_pink_${uid})`} />
        </g>
      )}
      {id === 'puffy-paw' && (
        <g>
          <ellipse cx="32" cy="39" rx="15" ry="12" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" />
          {[[17, 25], [27, 17], [37, 17], [47, 25]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="7" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          ))}
          <ellipse cx="32" cy="39" rx="14" ry="11" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2.2" />
          {[[17, 25], [27, 17], [37, 17], [47, 25]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="5.5" ry="6.5" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2" />
          ))}
          <path d="M24 34 C27 31 32 31 35 33" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        </g>
      )}
      {id === 'puffy-lollipop' && (
        <g>
          <rect x="29" y="34" width="6" height="24" rx="3" fill="#FFFFFF" stroke="#8C8275" strokeWidth="2" />
          <circle cx="32" cy="24" r="18" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" />
          <circle cx="32" cy="24" r="17" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2.2" />
          <path d="M32 24 m-4 0 a4 4 0 1 0 8 0 a8 8 0 1 0 -16 0 a12 12 0 1 0 24 0" fill="none" stroke="#FFF7BE" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M20 15 C24 10 31 9 37 11" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
        </g>
      )}
      {id === 'puffy-letter' && (
        <g>
          <rect x="9" y="16" width="46" height="33" rx="6" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" />
          <rect x="10" y="17" width="44" height="31" rx="5" fill="#FFFDF7" stroke="#A66A00" strokeWidth="2.2" />
          <path d="M11 19 L32 35 L53 19" fill="#FFF4D8" stroke="#A66A00" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 40 C24 34 23 27 28 25 C30.5 24 32 27 32 28 C32 27 33.5 24 36 25 C41 27 40 34 32 40 Z" fill={`url(#g_red_${uid})`} stroke="#8F1D48" strokeWidth="1.6" />
        </g>
      )}
      {id === 'puffy-cupcake' && (
        <g>
          <path d="M16 32 L21 54 H43 L48 32 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <path d="M14 33 C12 20 22 12 32 12 C42 12 52 20 50 33 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" />
          <path d="M18 33 L22 52 H42 L46 33 Z" fill={`url(#g_sky_${uid})`} stroke="#1B5B8F" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M15 34 C12 22 22 14 32 14 C42 14 52 22 49 34 Q32 40 15 34 Z" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2.2" />
          <path d="M21 22 C25 18 33 17 39 19" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
          <circle cx="32" cy="12" r="5" fill={`url(#g_red_${uid})`} stroke="#7D1410" strokeWidth="1.8" />
        </g>
      )}
      {id === 'puffy-butterfly' && (
        <g>
          <ellipse cx="20" cy="24" rx="13" ry="12" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          <ellipse cx="44" cy="24" rx="13" ry="12" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          <ellipse cx="22" cy="40" rx="10" ry="10" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          <ellipse cx="42" cy="40" rx="10" ry="10" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          <ellipse cx="20" cy="24" rx="12" ry="11" fill={`url(#g_lav_${uid})`} stroke="#532E96" strokeWidth="2" transform="rotate(-18 20 24)" />
          <ellipse cx="44" cy="24" rx="12" ry="11" fill={`url(#g_lav_${uid})`} stroke="#532E96" strokeWidth="2" transform="rotate(18 44 24)" />
          <ellipse cx="22" cy="40" rx="9" ry="8.5" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2" />
          <ellipse cx="42" cy="40" rx="9" ry="8.5" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2" />
          <circle cx="17" cy="22" r="2.6" fill="#FFFFFF" opacity="0.8" />
          <circle cx="47" cy="22" r="2.6" fill="#FFFFFF" opacity="0.8" />
          <rect x="29" y="18" width="6" height="28" rx="3" fill="#FFD23F" stroke="#7A4B1E" strokeWidth="1.8" />
        </g>
      )}
      {id === 'puffy-sun' && (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <circle key={deg} cx={32 + Math.cos((deg * Math.PI) / 180) * 20} cy={32 + Math.sin((deg * Math.PI) / 180) * 20} r="6.5" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="4" />
          ))}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <circle key={deg} cx={32 + Math.cos((deg * Math.PI) / 180) * 20} cy={32 + Math.sin((deg * Math.PI) / 180) * 20} r="5.5" fill={`url(#g_peach_${uid})`} stroke="#A13018" strokeWidth="1.8" />
          ))}
          <circle cx="32" cy="32" r="15.5" fill={`url(#g_gold_${uid})`} stroke="#A66A00" strokeWidth="2.2" />
          <path d="M24 23 C28 19 35 19 39 22" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
          <circle cx="27" cy="32" r="1.8" fill="#1A1917" />
          <circle cx="37" cy="32" r="1.8" fill="#1A1917" />
          <path d="M28 37 Q32 41 36 37" fill="none" stroke="#1A1917" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}
      {id === 'puffy-balloon' && (
        <g>
          <path d="M32 42 Q26 50 34 57" fill="none" stroke="#7A4B1E" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="32" cy="25" rx="16" ry="18" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" />
          <ellipse cx="32" cy="25" rx="15" ry="17" fill={`url(#g_red_${uid})`} stroke="#7D1410" strokeWidth="2.2" />
          <polygon points="28,42 36,42 32,46" fill="#D93829" stroke="#7D1410" strokeWidth="1.6" />
          <path d="M23 18 C23 13 28 11 32 12" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.88" />
        </g>
      )}

      {/* --- CHUNKY COLORFUL SHAPES & STARS --- */}
      {(id === 'star-gold' || id === 'star-coral' || id === 'star-sky' || id === 'star-mint' || id === 'star-lav') && (() => {
        const fillId =
          id === 'star-gold'
            ? `url(#g_gold_${uid})`
            : id === 'star-coral'
              ? `url(#g_peach_${uid})`
              : id === 'star-sky'
                ? `url(#g_sky_${uid})`
                : id === 'star-mint'
                  ? `url(#g_mint_${uid})`
                  : `url(#g_lav_${uid})`;
        const strokeCol =
          id === 'star-gold'
            ? '#A66A00'
            : id === 'star-coral'
              ? '#A13018'
              : id === 'star-sky'
                ? '#1B5B8F'
                : id === 'star-mint'
                  ? '#146947'
                  : '#532E96';
        return (
          <g>
            <polygon points="32,7 39,23 56,24 43,36 47,53 32,44 17,53 21,36 8,24 25,23" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
            <polygon points="32,7 39,23 56,24 43,36 47,53 32,44 17,53 21,36 8,24 25,23" fill={fillId} stroke={strokeCol} strokeWidth="2.3" strokeLinejoin="round" />
            <path d="M27 23 L32 14 L34 22" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.82" />
          </g>
        );
      })()}
      {id === 'star-shooting' && (
        <g>
          <path d="M8 48 C18 32 28 24 38 22" stroke="#6EC3F7" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M12 50 C20 38 30 30 40 28" stroke="#FF6B9E" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M16 52 C24 42 32 36 42 34" stroke="#FFD23F" strokeWidth="5" strokeLinecap="round" fill="none" />
          <polygon points="41,9 45,19 56,20 48,27 50,37 41,32 32,37 34,27 26,20 37,19" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" strokeLinejoin="round" />
          <polygon points="41,9 45,19 56,20 48,27 50,37 41,32 32,37 34,27 26,20 37,19" fill={`url(#g_gold_${uid})`} stroke="#A66A00" strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}
      {id === 'sparkle-pink' && (
        <g>
          <path d="M32 6 C35 24 40 29 58 32 C40 35 35 40 32 58 C29 40 24 35 6 32 C24 29 29 24 32 6 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" strokeLinejoin="round" />
          <path d="M32 6 C35 24 40 29 58 32 C40 35 35 40 32 58 C29 40 24 35 6 32 C24 29 29 24 32 6 Z" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="4" fill="#FFFFFF" opacity="0.85" />
        </g>
      )}
      {id === 'sparkle-yellow' && (
        <g>
          <polygon points="32,6 37,20 51,12 43,26 58,32 43,38 51,52 37,44 32,58 27,44 13,52 21,38 6,32 21,26 13,12 27,20" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" strokeLinejoin="round" />
          <polygon points="32,6 37,20 51,12 43,26 58,32 43,38 51,52 37,44 32,58 27,44 13,52 21,38 6,32 21,26 13,12 27,20" fill={`url(#g_gold_${uid})`} stroke="#A66A00" strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}
      {id === 'heart-striped' && (
        <g>
          <path d="M32 54 C10 39 7 18 20 12 C27 9 32 16 32 18 C32 16 37 9 44 12 C57 18 54 39 32 54 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <path d="M32 54 C10 39 7 18 20 12 C27 9 32 16 32 18 C32 16 37 9 44 12 C57 18 54 39 32 54 Z" fill="#FFFDF7" stroke="#8F1D48" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M13 24 H51 M16 33 H48 M23 42 H41" stroke="#FF6B9E" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}
      {id === 'diamond-mint' && (
        <g>
          <polygon points="32,7 54,32 32,57 10,32" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" strokeLinejoin="round" />
          <polygon points="32,7 54,32 32,57 10,32" fill={`url(#g_mint_${uid})`} stroke="#146947" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="32,14 44,32 32,32" fill="#FFFFFF" opacity="0.45" />
          <polygon points="20,32 32,14 32,32" fill="#FFFFFF" opacity="0.22" />
        </g>
      )}
      {id === 'swirl-candy' && (
        <g>
          <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" />
          <circle cx="32" cy="32" r="21" fill={`url(#g_lav_${uid})`} stroke="#532E96" strokeWidth="2.2" />
          <path d="M32 32 m-5 0 a5 5 0 1 0 10 0 a10 10 0 1 0 -20 0 a15 15 0 1 0 30 0" fill="none" stroke="#FFF7BE" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {id === 'rainbow-arch' && (
        <g>
          <path d="M10 46 A22 22 0 0 1 54 46" fill="none" stroke="#FFFFFF" strokeWidth="20" strokeLinecap="round" />
          <path d="M10 46 A22 22 0 0 1 54 46" fill="none" stroke="#FF6B9E" strokeWidth="7" strokeLinecap="round" />
          <path d="M17 46 A15 15 0 0 1 47 46" fill="none" stroke="#FFD23F" strokeWidth="7" strokeLinecap="round" />
          <path d="M24 46 A8 8 0 0 1 40 46" fill="none" stroke="#5FE0A8" strokeWidth="7" strokeLinecap="round" />
        </g>
      )}
      {id === 'bolt-gold' && (
        <g>
          <polygon points="36,6 13,35 29,35 25,58 51,26 35,26" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <polygon points="36,6 13,35 29,35 25,58 51,26 35,26" fill={`url(#g_gold_${uid})`} stroke="#A66A00" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      )}
      {id === 'tulip-pink' && (
        <g>
          <path d="M32 38 V55" stroke="#2F9E6B" strokeWidth="5" strokeLinecap="round" />
          <path d="M32 49 Q22 48 18 40" fill="none" stroke="#5FE0A8" strokeWidth="5" strokeLinecap="round" />
          <path d="M17 20 C17 34 23 41 32 41 C41 41 47 34 47 20 L40 26 L32 13 L24 26 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="6" strokeLinejoin="round" />
          <path d="M17 20 C17 34 23 41 32 41 C41 41 47 34 47 20 L40 26 L32 13 L24 26 Z" fill={`url(#g_pink_${uid})`} stroke="#8F1D48" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      )}
      {id === 'note-coral' && (
        <g>
          <path d="M24 44 V16 L50 10 V38" fill="none" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 44 V16 L50 10 V38" fill="none" stroke="#DF5332" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="18" cy="46" rx="9" ry="7" fill={`url(#g_peach_${uid})`} stroke="#A13018" strokeWidth="2" transform="rotate(-18 18 46)" />
          <ellipse cx="44" cy="40" rx="9" ry="7" fill={`url(#g_peach_${uid})`} stroke="#A13018" strokeWidth="2" transform="rotate(-18 44 40)" />
        </g>
      )}
      {id === 'dots-confetti' && (
        <g>
          <circle cx="20" cy="20" r="8" fill={`url(#g_pink_${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="44" cy="24" r="7" fill={`url(#g_gold_${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="26" cy="44" r="9" fill={`url(#g_sky_${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="47" cy="44" r="6" fill={`url(#g_mint_${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
        </g>
      )}
      {id === 'clover-mint' && (
        <g>
          <circle cx="23" cy="23" r="11" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="41" cy="23" r="11" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="23" cy="40" r="11" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="41" cy="40" r="11" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="23" cy="23" r="10" fill={`url(#g_mint_${uid})`} stroke="#146947" strokeWidth="2" />
          <circle cx="41" cy="23" r="10" fill={`url(#g_mint_${uid})`} stroke="#146947" strokeWidth="2" />
          <circle cx="23" cy="40" r="10" fill={`url(#g_mint_${uid})`} stroke="#146947" strokeWidth="2" />
          <circle cx="41" cy="40" r="10" fill={`url(#g_mint_${uid})`} stroke="#146947" strokeWidth="2" />
          <circle cx="32" cy="31" r="4" fill={`url(#g_gold_${uid})`} />
        </g>
      )}
      {id === 'flower-berry' && (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle key={deg} cx={32 + Math.cos((deg * Math.PI) / 180) * 15} cy={32 + Math.sin((deg * Math.PI) / 180) * 15} r="10.5" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" />
          ))}
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle key={deg} cx={32 + Math.cos((deg * Math.PI) / 180) * 14} cy={32 + Math.sin((deg * Math.PI) / 180) * 14} r="9.5" fill={`url(#g_red_${uid})`} stroke="#7D1410" strokeWidth="2" />
          ))}
          <circle cx="32" cy="32" r="8.5" fill={`url(#g_gold_${uid})`} stroke="#A66A00" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

/** Big adorable close-up Snoopy face canvas SVG */
export function SnoopyCloseUpFaceSvg({
  backdropId,
}: {
  backdropId: string;
}) {
  const bg = FACE_BACKDROPS.find((b) => b.id === backdropId) ?? FACE_BACKDROPS[0];
  const patternId = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 400 360"
      className="w-full h-full select-none pointer-events-none"
      role="img"
      aria-label="Close-up of Snoopy's smiling face ready for stickers"
    >
      <defs>
        <pattern
          id={`dots_${patternId}`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="6" cy="6" r="2.2" fill={bg.dot} opacity="0.65" />
          <circle cx="18" cy="18" r="1.6" fill={bg.dot} opacity="0.5" />
        </pattern>
      </defs>

      {/* Soft polka-dot craft paper background */}
      <rect x="0" y="0" width="400" height="360" fill={bg.bg} />
      <rect x="0" y="0" width="400" height="360" fill={`url(#dots_${patternId})`} />

      {/* Gentle decorative vignette frame */}
      <rect
        x="14"
        y="14"
        width="372"
        height="332"
        rx="16"
        fill="none"
        stroke="#1A1917"
        strokeWidth="1.5"
        strokeDasharray="6 6"
        opacity="0.18"
      />

      {/* Neck & shoulders */}
      <path
        d="M126 360 C130 302 152 278 176 270 H226 C250 278 272 302 276 360 Z"
        fill="#FFFDF7"
        stroke="#1A1917"
        strokeWidth="3.8"
        strokeLinejoin="round"
      />

      {/* Red collar & gold tag */}
      <path
        d="M142 292 Q200 318 258 292 L262 312 Q200 338 138 312 Z"
        fill="#D93829"
        stroke="#1A1917"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <circle
        cx="200"
        cy="326"
        r="11"
        fill="#F4C430"
        stroke="#1A1917"
        strokeWidth="2.8"
      />
      <circle cx="197" cy="323" r="2.6" fill="#FFF7C7" />

      {/* Back ear (right side subtle ear peeking slightly behind face) */}
      <path
        d="M276 116 C312 132 328 192 314 234 C306 254 282 246 280 212 C278 186 274 148 276 116 Z"
        fill="#1A1917"
      />

      {/* Big adorable close-up Snoopy head (plenty of cheek, forehead & chin space for stickers!) */}
      <path
        d="M84 196
           C76 102 132 42 206 48
           C264 52 296 86 306 122
           C338 132 356 164 342 198
           C326 236 282 268 232 276
           C164 286 92 262 84 196 Z"
        fill="#FFFDF7"
        stroke="#1A1917"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />

      {/* Classic floppy velvety black ear on the left */}
      <path
        d="M112 102
           C76 128 58 194 74 246
           C84 274 118 276 128 242
           C138 206 132 136 112 102 Z"
        fill="#1A1917"
      />
      {/* Subtle sheen stroke on ear */}
      <path
        d="M92 152 C82 178 82 204 88 224"
        fill="none"
        stroke="#46433E"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Sweet rosy cheek blush hints */}
      <ellipse cx="164" cy="204" rx="18" ry="10" fill="#FFB8CE" opacity="0.45" />
      <ellipse cx="268" cy="200" rx="15" ry="9" fill="#FFB8CE" opacity="0.45" />

      {/* Expressive dark eyes + cute arched eyebrows */}
      <ellipse cx="186" cy="146" rx="8.5" ry="13.5" fill="#1A1917" />
      <ellipse cx="183.5" cy="141" rx="2.8" ry="4" fill="#FFFFFF" opacity="0.72" />
      <ellipse cx="232" cy="144" rx="7.8" ry="12.5" fill="#1A1917" />
      <ellipse cx="230" cy="139.5" rx="2.5" ry="3.5" fill="#FFFFFF" opacity="0.72" />

      <path
        d="M170 116 Q186 105 202 114"
        fill="none"
        stroke="#1A1917"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M218 115 Q232 106 245 114"
        fill="none"
        stroke="#1A1917"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Glossy round button nose */}
      <ellipse cx="326" cy="160" rx="23" ry="18" fill="#1A1917" />
      <ellipse cx="318" cy="153" rx="6.5" ry="4.2" fill="#FFFFFF" opacity="0.75" />

      {/* Big happy Snoopy smile */}
      <path
        d="M196 226 Q244 256 298 220"
        fill="none"
        stroke="#1A1917"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M190 220 Q196 226 192 234"
        fill="none"
        stroke="#1A1917"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface ActiveStickerDrag {
  source: 'tray' | 'placed';
  stickerId: string;
  label: string;
  uid?: string;
  size: number;
  rotation: number;
  flipX?: boolean;
  startX: number;
  startY: number;
  moved: boolean;
}

interface SnoopyStickerStudioProps {
  stickers: PlacedSticker[];
  onChangeStickers: (next: PlacedSticker[]) => void;
  backdropId: string;
  onChangeBackdrop: (id: string) => void;
  onSnapPolaroid: () => void;
}

export function SnoopyStickerStudio({
  stickers,
  onChangeStickers,
  backdropId,
  onChangeBackdrop,
  onSnapPolaroid,
}: SnoopyStickerStudioProps) {
  const [pack, setPack] = useState<StickerCategory>('puffy');
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [history, setHistory] = useState<PlacedSticker[][]>([]);
  const [activeDrag, setActiveDrag] = useState<ActiveStickerDrag | null>(null);
  const [overCanvas, setOverCanvas] = useState(false);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<ActiveStickerDrag | null>(null);
  const overCanvasRef = useRef(false);
  const stickersRef = useRef(stickers);
  stickersRef.current = stickers;

  const selected = stickers.find((s) => s.uid === selectedUid) ?? null;

  const commitStickers = (next: PlacedSticker[], recordHistory = true) => {
    if (recordHistory) {
      setHistory((prev) => [...prev.slice(-19), stickersRef.current]);
    }
    onChangeStickers(next);
  };

  // Keyboard delete support for selected sticker
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!selectedUid) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        commitStickers(stickersRef.current.filter((s) => s.uid !== selectedUid));
        setSelectedUid(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedUid]);

  // Smooth 60fps freeform drag listeners registered once per drag
  const isDragging = activeDrag !== null;
  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;

      if (ghostRef.current) {
        ghostRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(${current.source === 'tray' ? 1.15 : 1.05}) rotate(${current.rotation}deg)`;
        ghostRef.current.style.opacity = '1';
      }

      if (!current.moved && Math.hypot(e.clientX - current.startX, e.clientY - current.startY) > 5) {
        current.moved = true;
      }

      const rect = canvasRef.current?.getBoundingClientRect();
      const inside = Boolean(
        rect &&
          e.clientX >= rect.left - 8 &&
          e.clientX <= rect.right + 8 &&
          e.clientY >= rect.top - 8 &&
          e.clientY <= rect.bottom + 8
      );
      if (inside !== overCanvasRef.current) {
        overCanvasRef.current = inside;
        setOverCanvas(inside);
      }
    };

    const handleUp = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;

      const rect = canvasRef.current?.getBoundingClientRect();
      const inside = Boolean(
        rect &&
          e.clientX >= rect.left - 8 &&
          e.clientX <= rect.right + 8 &&
          e.clientY >= rect.top - 8 &&
          e.clientY <= rect.bottom + 8
      );

      if (current.source === 'tray') {
        if (inside && rect) {
          const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
          const y = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
          const newUid = `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          const newItem: PlacedSticker = {
            uid: newUid,
            stickerId: current.stickerId,
            x,
            y,
            size: current.size,
            rotation: current.rotation,
          };
          commitStickers([...stickersRef.current, newItem]);
          setSelectedUid(newUid);
        } else if (!current.moved) {
          // Gentle tap fallback: place near a cute open cheek/forehead spot
          const spotIdx = stickersRef.current.length;
          const presets = [
            { x: 52, y: 58 },
            { x: 40, y: 31 },
            { x: 66, y: 56 },
            { x: 58, y: 32 },
            { x: 26, y: 54 },
            { x: 45, y: 66 },
          ];
          const p = presets[spotIdx % presets.length];
          const jitterX = ((spotIdx * 7) % 10) - 5;
          const jitterY = ((spotIdx * 5) % 8) - 4;
          const newUid = `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          const newItem: PlacedSticker = {
            uid: newUid,
            stickerId: current.stickerId,
            x: Math.max(8, Math.min(92, p.x + jitterX)),
            y: Math.max(8, Math.min(92, p.y + jitterY)),
            size: current.size,
            rotation: Math.round(((spotIdx * 13) % 30) - 15),
          };
          commitStickers([...stickersRef.current, newItem]);
          setSelectedUid(newUid);
        }
      } else if (current.uid) {
        if (!current.moved) {
          setSelectedUid(current.uid);
        } else if (inside && rect) {
          const x = Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100));
          const y = Math.max(4, Math.min(96, ((e.clientY - rect.top) / rect.height) * 100));
          commitStickers(
            stickersRef.current.map((s) => (s.uid === current.uid ? { ...s, x, y } : s))
          );
          setSelectedUid(current.uid);
        } else {
          // Dragged off canvas -> peel sticker right off!
          commitStickers(stickersRef.current.filter((s) => s.uid !== current.uid));
          setSelectedUid(null);
        }
      }

      dragRef.current = null;
      overCanvasRef.current = false;
      setOverCanvas(false);
      setActiveDrag(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [isDragging]);

  const startTrayDrag = (e: ReactPointerEvent<HTMLButtonElement>, def: StickerDef) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    const randomTilt = Math.round(Math.random() * 20 - 10);
    const next: ActiveStickerDrag = {
      source: 'tray',
      stickerId: def.id,
      label: def.label,
      size: def.category === 'emoji' ? 46 : 48,
      rotation: randomTilt,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
    dragRef.current = next;
    setActiveDrag(next);
  };

  const startPlacedDrag = (e: ReactPointerEvent<HTMLDivElement>, placed: PlacedSticker) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    e.preventDefault();
    setSelectedUid(placed.uid);
    const def = STICKER_MAP.get(placed.stickerId);
    const next: ActiveStickerDrag = {
      source: 'placed',
      stickerId: placed.stickerId,
      label: def?.label ?? 'Sticker',
      uid: placed.uid,
      size: placed.size,
      rotation: placed.rotation,
      flipX: placed.flipX,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
    dragRef.current = next;
    setActiveDrag(next);
  };

  const updateSelected = (patch: Partial<PlacedSticker>) => {
    if (!selectedUid) return;
    commitStickers(
      stickers.map((s) => (s.uid === selectedUid ? { ...s, ...patch } : s)),
      false
    );
  };

  const handleBringToFront = () => {
    if (!selectedUid) return;
    const item = stickers.find((s) => s.uid === selectedUid);
    if (!item) return;
    commitStickers([...stickers.filter((s) => s.uid !== selectedUid), item]);
  };

  const handleDuplicate = () => {
    if (!selected) return;
    const copyUid = `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const copy: PlacedSticker = {
      ...selected,
      uid: copyUid,
      x: Math.min(92, selected.x + 6),
      y: Math.min(92, selected.y + 5),
      rotation: selected.rotation + 8,
    };
    commitStickers([...stickers, copy]);
    setSelectedUid(copyUid);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    onChangeStickers(prev);
    setSelectedUid(null);
  };

  const visiblePack = STICKER_DEFS.filter((s) => s.category === pack);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Freeform Snoopy Face Sticker Canvas */}
      <section className="lg:col-span-7 comic-panel bg-[#FFFDF7] p-4 sm:p-5 flex flex-col gap-3.5">
        <div
          ref={canvasRef}
          onPointerDown={() => setSelectedUid(null)}
          className={`aspect-[10/9] w-full border-2 overflow-hidden relative touch-none select-none transition-all ${
            activeDrag && overCanvas
              ? 'border-[#D93829] ring-4 ring-[#F4C430]/75'
              : activeDrag && activeDrag.source === 'placed' && !overCanvas
                ? 'border-[#D93829] border-dashed'
                : 'border-[#1A1917]'
          }`}
        >
          <SnoopyCloseUpFaceSvg backdropId={backdropId} />

          {/* Placed Stickers Layer — exact freeform positioning anywhere on Snoopy's face */}
          {stickers.map((item) => {
            const isBeingDragged = activeDrag?.source === 'placed' && activeDrag.uid === item.uid && activeDrag.moved;
            const isSelected = selectedUid === item.uid;
            return (
              <div
                key={item.uid}
                role="button"
                tabIndex={0}
                aria-label={`Move ${STICKER_MAP.get(item.stickerId)?.label ?? 'sticker'}`}
                onPointerDown={(e) => startPlacedDrag(e, item)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedUid(item.uid);
                }}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  width: `${(item.size / 400) * 100}%`,
                  aspectRatio: '1 / 1',
                  transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scaleX(${item.flipX ? -1 : 1})`,
                  opacity: isBeingDragged ? 0.25 : 1,
                }}
                className={`absolute flex items-center justify-center cursor-grab active:cursor-grabbing touch-none select-none rounded-xl ${
                  isSelected
                    ? 'ring-2 ring-dashed ring-[#D93829] bg-white/25'
                    : 'hover:ring-2 hover:ring-[#1A1917]/35'
                }`}
              >
                <div className="w-full h-full flex items-center justify-center" style={{ fontSize: `${Math.max(10, item.size * 0.36)}px` }}>
                  <StickerArtwork id={item.stickerId} />
                </div>
              </div>
            );
          })}

          {activeDrag && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#FFFDF7]/95 border-2 border-[#1A1917] px-3 py-1 text-xs font-mono font-bold shadow-[2px_2px_0px_#1A1917] pointer-events-none whitespace-nowrap">
              {activeDrag.source === 'placed'
                ? overCanvas
                  ? 'Drop to stick right here!'
                  : 'Release outside to peel off'
                : overCanvas
                  ? 'Drop right on Snoopy’s face!'
                  : 'Drag onto Snoopy’s face'}
            </div>
          )}
        </div>

        {/* Selected Sticker Mini Toolbar */}
        {selected ? (
          <div className="bg-[#FAF7F0] border-[1.5px] border-[#1A1917] p-3 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-hand text-lg text-[#1A1917] leading-none">
                Editing: {STICKER_MAP.get(selected.stickerId)?.label}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateSelected({ rotation: selected.rotation - 15 })}
                  aria-label="Tilt left"
                  className="p-1.5 bg-white border border-[#1A1917] hover:bg-[#FFF8DF] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ rotation: selected.rotation + 15 })}
                  aria-label="Tilt right"
                  className="p-1.5 bg-white border border-[#1A1917] hover:bg-[#FFF8DF] cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ flipX: !selected.flipX })}
                  aria-label="Flip sticker"
                  className="p-1.5 bg-white border border-[#1A1917] hover:bg-[#FFF8DF] cursor-pointer"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleDuplicate}
                  aria-label="Duplicate sticker"
                  className="p-1.5 bg-white border border-[#1A1917] hover:bg-[#FFF8DF] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleBringToFront}
                  aria-label="Bring sticker to front"
                  className="p-1.5 bg-white border border-[#1A1917] hover:bg-[#FFF8DF] cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    commitStickers(stickers.filter((s) => s.uid !== selected.uid));
                    setSelectedUid(null);
                  }}
                  aria-label="Remove sticker"
                  className="p-1.5 bg-white border border-[#D93829] text-[#D93829] hover:bg-[#D93829] hover:text-white cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono text-[#5C5852]">
              <label className="flex items-center gap-2">
                <span className="w-10 shrink-0">Size</span>
                <input
                  type="range"
                  min={22}
                  max={96}
                  value={selected.size}
                  onChange={(e) => updateSelected({ size: Number(e.target.value) })}
                  className="flex-1 accent-[#D93829] cursor-pointer"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-10 shrink-0">Tilt</span>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={selected.rotation}
                  onChange={(e) => updateSelected({ rotation: Number(e.target.value) })}
                  className="flex-1 accent-[#D93829] cursor-pointer"
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="bg-[#FAF7F0] border-[1.5px] border-[#1A1917] px-4 py-2.5 min-h-[48px] flex items-center">
            <p className="font-hand text-lg text-[#1A1917] leading-snug">
              Drag any sticker onto Snoopy&apos;s face! Drag a placed sticker to move it anywhere, or drag it off the edge to peel it off.
            </p>
          </div>
        )}

        {/* Action Row */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSnapPolaroid}
            className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Snap Polaroid</span>
          </button>
          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            className="comic-btn-secondary px-3.5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            disabled={stickers.length === 0}
            onClick={() => {
              commitStickers([]);
              setSelectedUid(null);
            }}
            className="comic-btn-secondary px-3.5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Stickers</span>
          </button>
          <span className="ml-auto text-xs font-mono text-[#5C5852] tabular-nums">
            {stickers.length} stuck on
          </span>
        </div>
      </section>

      {/* Right: Sticker Book Tray */}
      <aside className="lg:col-span-5 flex flex-col gap-5">
        <section className="comic-panel bg-[#FAF7F0] p-4 sm:p-5 flex flex-col gap-4">
          <p className="text-xs font-mono text-[#5C5852]">
            Pick a sticker sheet and drag straight onto Snoopy&apos;s cheeks, ears, forehead, or nose.
          </p>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'puffy', label: 'Puffy' },
                { id: 'emoji', label: 'Emoji' },
                { id: 'shapes', label: 'Stars & Shapes' },
              ] as Array<{ id: StickerCategory; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPack(tab.id)}
                className={`px-2 py-2 text-xs font-semibold border-[1.5px] border-[#1A1917] cursor-pointer transition-colors ${
                  pack === tab.id
                    ? 'bg-[#D93829] text-white shadow-[2px_2px_0px_#1A1917]'
                    : 'bg-white text-[#1A1917] hover:bg-[#FFF8DF]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
            {visiblePack.map((def) => (
              <button
                key={def.id}
                type="button"
                onPointerDown={(e) => startTrayDrag(e, def)}
                className="touch-none aspect-square bg-white border-2 border-[#1A1917] shadow-[2px_2px_0px_#1A1917] p-2 flex flex-col items-center justify-center gap-1 cursor-grab active:cursor-grabbing select-none hover:-translate-y-0.5 hover:bg-[#FFFDF5] transition-transform"
              >
                <div className="w-12 h-12 flex items-center justify-center text-[13px]">
                  <StickerArtwork id={def.id} />
                </div>
                <span className="font-hand text-xs text-[#1A1917] leading-none text-center">
                  {def.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Backdrop Color Sheet */}
        <section className="comic-panel bg-[#FFFDF7] p-4 flex flex-col gap-2.5">
          <p className="text-xs font-mono uppercase tracking-wider text-[#D93829] font-semibold">
            Sticker Sheet Paper
          </p>
          <div className="grid grid-cols-3 gap-2">
            {FACE_BACKDROPS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onChangeBackdrop(b.id)}
                className={`px-2 py-2 text-xs font-semibold border-[1.5px] border-[#1A1917] cursor-pointer inline-flex items-center gap-1.5 ${
                  backdropId === b.id
                    ? 'bg-[#1A1917] text-white'
                    : 'bg-white text-[#1A1917] hover:bg-[#FFF8DF]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-[#1A1917] shrink-0"
                  style={{ backgroundColor: b.bg }}
                />
                <span className="truncate">{b.label}</span>
              </button>
            ))}
          </div>
        </section>
      </aside>

      {/* GPU-accelerated Floating Sticker Ghost */}
      {activeDrag &&
        createPortal(
          <div
            ref={ghostRef}
            style={{
              left: 0,
              top: 0,
              opacity: 0,
              width: `${activeDrag.size + 14}px`,
              height: `${activeDrag.size + 14}px`,
              transform: `translate3d(${activeDrag.startX}px, ${activeDrag.startY}px, 0) translate(-50%, -50%)`,
              willChange: 'transform',
            }}
            className="fixed z-[80] pointer-events-none flex items-center justify-center"
          >
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                fontSize: `${Math.max(12, activeDrag.size * 0.36)}px`,
                transform: `scaleX(${activeDrag.flipX ? -1 : 1})`,
              }}
            >
              <StickerArtwork id={activeDrag.stickerId} />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
