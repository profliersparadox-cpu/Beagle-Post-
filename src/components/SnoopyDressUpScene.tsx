import {
  ArrowLeft,
  BookmarkPlus,
  Camera,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import snowStageUrl from '../assets/images/dressup_snow_stage_1798126366856.jpg';
import doghouseStageUrl from '../assets/images/dressup_doghouse_stage_1798126902155.jpg';
import sunsetStageUrl from '../assets/images/dressup_sunset_stage_1798126903385.jpg';
import partyStageUrl from '../assets/images/dressup_party_stage_1798126900935.jpg';
import meadowStageUrl from '../assets/images/dressup_meadow_stage_1798126902895.jpg';
import snoopyBaseUrl from '../assets/images/snoopy_body_classic_1798126720938.jpg';
import { useTransparentCutout } from '../utils/cutoutImage';
import { playPaperRustle, playPartyPop, playWardrobeSnap } from '../utils/soundFx';
import {
  loadPlacedStickers,
  type PlacedSticker,
  savePlacedStickers,
  SnoopyCloseUpFaceSvg,
  SnoopyStickerStudio,
  StickerArtwork,
} from './SnoopyStickerStudio';

interface SnoopyDressUpSceneProps {
  honoreeName: string;
  onBack: () => void;
  onCelebrate: () => void;
}

type HatId = 'none' | 'cone' | 'cap' | 'aviator' | 'santa' | 'crown' | 'beanie' | 'detective';
type EyewearId = 'none' | 'shades' | 'round' | 'hearts';
type ScarfId = 'none' | 'ace-scarf' | 'plaid' | 'bowtie' | 'bandana';
type OutfitId = 'none' | 'sweater' | 'vest' | 'cape' | 'varsity' | 'jersey';
type PropId = 'none' | 'soccer' | 'cupcake' | 'flowers' | 'cocoa' | 'woodstock';
type BackdropId = 'meadow' | 'snow' | 'doghouse' | 'party' | 'sunset';
type PoseId = 'normal' | 'dance' | 'cool' | 'hero';
type TabId = 'hat' | 'eyewear' | 'scarf' | 'outfit' | 'prop' | 'backdrop';
type SlotKey = 'hat' | 'eyewear' | 'scarf' | 'outfit' | 'prop';

interface OutfitState {
  hat: HatId;
  eyewear: EyewearId;
  scarf: ScarfId;
  outfit: OutfitId;
  prop: PropId;
  backdrop: BackdropId;
}

interface SavedLook {
  id: string;
  name: string;
  outfit: OutfitState;
}

interface ActiveDrag {
  slot: SlotKey;
  value: string;
  label: string;
  quip: string;
  startX: number;
  startY: number;
  moved: boolean;
}

const WARDROBE_KEY = 'beagle_post_snoopy_wardrobe_v1';

const DEFAULT_OUTFIT: OutfitState = {
  hat: 'santa',
  eyewear: 'none',
  scarf: 'plaid',
  outfit: 'sweater',
  prop: 'cocoa',
  backdrop: 'snow',
};

const HATS: Array<{ id: HatId; label: string; quip: string }> = [
  { id: 'cone', label: 'Party Cone', quip: 'Striped paper cone secured for December 25th cake duty!' },
  { id: 'cap', label: 'Ball Cap', quip: 'Classic red cap—always cheering loudest in your corner.' },
  { id: 'aviator', label: 'Flying Ace', quip: 'Contact! Goggles down and ready to fly.' },
  { id: 'santa', label: 'Santa Hat', quip: 'Ho ho woof! Special delivery for December 25th.' },
  { id: 'crown', label: 'Gold Crown', quip: 'All rise for the birthday royalty!' },
  { id: 'beanie', label: 'Knit Beanie', quip: 'Cozy ribbed knit for snowy walks.' },
  { id: 'detective', label: 'Deerstalker', quip: 'On the case of the missing frosted cupcake.' },
  { id: 'none', label: 'No Hat', quip: 'Sometimes the ears steal the show by themselves.' },
];

const EYEWEAR: Array<{ id: EyewearId; label: string; quip: string }> = [
  { id: 'shades', label: 'Joe Cool', quip: 'The coolest beagle on the entire block.' },
  { id: 'round', label: 'Gold Glasses', quip: 'Ready to write a dark and stormy masterpiece.' },
  { id: 'hearts', label: 'Heart Shades', quip: 'Everything looks twice as sweet through these!' },
  { id: 'none', label: 'No Glasses', quip: 'Clear eyes, happy nose.' },
];

const SCARVES: Array<{ id: ScarfId; label: string; quip: string }> = [
  { id: 'ace-scarf', label: 'Ace Scarf', quip: 'Billowing dramatically in the invisible wind!' },
  { id: 'plaid', label: 'Plaid Scarf', quip: 'Warm tartan knit for December mornings.' },
  { id: 'bowtie', label: 'Bow Tie', quip: 'Dapper enough for the fancy supper dish.' },
  { id: 'bandana', label: 'Bandana', quip: 'Ready for a sunny picnic adventure.' },
  { id: 'none', label: 'Red Collar', quip: 'Timeless everyday beagle style.' },
];

const OUTFITS: Array<{ id: OutfitId; label: string; quip: string }> = [
  { id: 'sweater', label: 'Holiday Knit', quip: 'Soft knit sweater with festive stitches!' },
  { id: 'vest', label: 'Puffer Vest', quip: 'Maximum puff, maximum warmth.' },
  { id: 'varsity', label: 'Varsity Jacket', quip: 'Captain of the neighbourhood team!' },
  { id: 'jersey', label: 'Soccer Kit', quip: 'Number 10—ready for the shootout!' },
  { id: 'cape', label: 'Hero Cape', quip: 'Faster than a speeding supper bowl!' },
  { id: 'none', label: 'No Outfit', quip: 'Classic white coat and one lucky spot.' },
];

const PROPS: Array<{ id: PropId; label: string; quip: string }> = [
  { id: 'soccer', label: 'Soccer Ball', quip: 'Curving it straight into the top corner!' },
  { id: 'cupcake', label: 'Cupcake', quip: 'Swirled pink frosting, sprinkles & a birthday flame.' },
  { id: 'flowers', label: 'Daisies', quip: 'Wrapped fresh in brown paper just for you.' },
  { id: 'cocoa', label: 'Hot Cocoa', quip: 'Three marshmallows minimum. Non-negotiable.' },
  { id: 'woodstock', label: 'Woodstock', quip: 'Best co-pilot in comic strip history.' },
  { id: 'none', label: 'Empty Paws', quip: 'Free for maximum jazz-paw happy dances.' },
];

const BACKDROPS: Array<{
  id: BackdropId;
  label: string;
  imageUrl: string;
  swatch: string;
  scale?: number;
}> = [
  {
    id: 'snow',
    label: 'Snowy Dec 25',
    imageUrl: snowStageUrl,
    swatch: '#D4E1E8',
    scale: 1.09,
  },
  {
    id: 'party',
    label: 'Birthday Stage',
    imageUrl: partyStageUrl,
    swatch: '#F3DFC1',
    scale: 1.04,
  },
  {
    id: 'meadow',
    label: 'Sunny Meadow',
    imageUrl: meadowStageUrl,
    swatch: '#C8D8A8',
    scale: 1,
  },
  {
    id: 'doghouse',
    label: 'Doghouse Yard',
    imageUrl: doghouseStageUrl,
    swatch: '#D9C3A3',
    scale: 1.08,
  },
  {
    id: 'sunset',
    label: 'Sunset Path',
    imageUrl: sunsetStageUrl,
    swatch: '#EAB98E',
    scale: 1,
  },
];

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'hat', label: 'Hats' },
  { id: 'eyewear', label: 'Glasses' },
  { id: 'scarf', label: 'Neck' },
  { id: 'outfit', label: 'Clothes' },
  { id: 'prop', label: 'Props' },
  { id: 'backdrop', label: 'Scene' },
];

function loadSavedLooks(): SavedLook[] {
  try {
    const raw = window.localStorage.getItem(WARDROBE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((look) => ({
      ...look,
      outfit: {
        ...look.outfit,
        prop: look?.outfit?.prop === 'football' ? 'soccer' : look?.outfit?.prop,
      },
    }));
  } catch {
    return [];
  }
}

/** Shared SVG painterly ink + watercolor fabric gradients */
function WardrobeDefs({ prefix }: { prefix: string }) {
  return (
    <defs>
      <filter id={`${prefix}-ink`} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="2" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.25" />
      </filter>

      <linearGradient id={`${prefix}-red`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E65242" />
        <stop offset="58%" stopColor="#C83022" />
        <stop offset="100%" stopColor="#8E1C13" />
      </linearGradient>

      <linearGradient id={`${prefix}-forest`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#468553" />
        <stop offset="60%" stopColor="#2D6238" />
        <stop offset="100%" stopColor="#1B3E22" />
      </linearGradient>

      <linearGradient id={`${prefix}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFE98A" />
        <stop offset="55%" stopColor="#E8B229" />
        <stop offset="100%" stopColor="#A97510" />
      </linearGradient>

      <linearGradient id={`${prefix}-leather`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#A16E48" />
        <stop offset="58%" stopColor="#754A2B" />
        <stop offset="100%" stopColor="#4D2E19" />
      </linearGradient>

      <linearGradient id={`${prefix}-navy`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#355880" />
        <stop offset="62%" stopColor="#213A5A" />
        <stop offset="100%" stopColor="#132338" />
      </linearGradient>

      <linearGradient id={`${prefix}-cream`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFDF7" />
        <stop offset="100%" stopColor="#E8DFCE" />
      </linearGradient>

      <linearGradient id={`${prefix}-tweed`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#D6BE99" />
        <stop offset="100%" stopColor="#A68860" />
      </linearGradient>

      <radialGradient id={`${prefix}-fur`} cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="72%" stopColor="#F5EFE3" />
        <stop offset="100%" stopColor="#D8CEBE" />
      </radialGradient>

      <radialGradient id={`${prefix}-shadow`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#231D15" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#231D15" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** Hand-inked & watercolor-shaded clothing artwork */
function HatArtwork({ id, p }: { id: HatId; p: string }) {
  if (id === 'cone') {
    return (
      <g>
        <path d="M-24 8 L0 -54 L24 8 Q0 14 -24 8 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2.3" strokeLinejoin="round" />
        <path d="M-19 -6 Q0 -1 19 -6 L16 -14 Q0 -10 -16 -14 Z" fill={`url(#${p}-gold)`} />
        <path d="M-12 -24 Q0 -21 12 -24 L9 -32 Q0 -29 -9 -32 Z" fill={`url(#${p}-cream)`} />
        <path d="M-14 -4 L-6 -44 M6 -4 L2 -46" stroke="#6E140D" strokeWidth="1.2" opacity="0.28" />
        <path d="M-24 8 Q0 14 24 8" fill="none" stroke="#E8B229" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M-24 8 Q0 14 24 8" fill="none" stroke="#231D16" strokeWidth="2" />
        <circle cx="0" cy="-56" r="8.5" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="2.1" />
        <path d="M-4 -59 Q-1 -62 2 -59" fill="none" stroke="#FFF9D6" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }
  if (id === 'cap') {
    return (
      <g>
        <path d="M-36 10 C-36 -22 -14 -28 6 -28 C26 -28 36 -16 38 10 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2.4" />
        <path d="M-14 -25 C-8 -12 -6 0 -6 10 M18 -25 C14 -12 12 0 12 10" fill="none" stroke="#7A1811" strokeWidth="1.5" opacity="0.7" />
        <path d="M-24 -6 C-18 -17 -6 -21 4 -21" fill="none" stroke="#F69B92" strokeWidth="2.2" strokeLinecap="round" opacity="0.58" />
        <path d="M16 7 C40 6 62 11 72 17 C60 22 36 20 14 14 Z" fill="#A92418" stroke="#231D16" strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="4" cy="-28" r="4.5" fill={`url(#${p}-cream)`} stroke="#231D16" strokeWidth="1.8" />
        <text x="16" y="-2" fontSize="14" fontWeight="bold" fontFamily="serif" fill="#FFFDF7" textAnchor="middle">
          B
        </text>
      </g>
    );
  }
  if (id === 'aviator') {
    return (
      <g>
        <path d="M-40 16 C-42 -20 -18 -29 8 -29 C28 -29 40 -14 40 8 L32 10 C28 -4 14 -6 -6 -2 C-24 2 -32 18 -38 28 Z" fill={`url(#${p}-leather)`} stroke="#231D16" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M-26 -14 C-10 -22 10 -22 24 -14" fill="none" stroke="#C7946E" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        <path d="M-38 0 L38 -2" stroke="#362113" strokeWidth="5.2" />
        <ellipse cx="4" cy="-3" rx="14" ry="10.5" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="2.1" />
        <ellipse cx="4" cy="-3" rx="10" ry="7" fill="#B5DAE8" stroke="#231D16" strokeWidth="1.6" />
        <path d="M-2 -6 L4 -1" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        <ellipse cx="29" cy="-3" rx="11.5" ry="9.5" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="2.1" />
        <ellipse cx="29" cy="-3" rx="8" ry="6.2" fill="#B5DAE8" stroke="#231D16" strokeWidth="1.6" />
        <path d="M24 -6 L29 -1" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      </g>
    );
  }
  if (id === 'santa') {
    return (
      <g>
        <path d="M-32 4 C-28 -30 4 -44 26 -24 C34 -16 32 -4 30 4 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2.4" />
        <path d="M12 -32 C-16 -46 -40 -34 -48 -6 C-34 -12 -20 -16 -6 -8" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M-18 -24 C-6 -32 8 -32 16 -24" fill="none" stroke="#F8A39B" strokeWidth="2.2" strokeLinecap="round" opacity="0.52" />
        <path d="M-38 4 C-42 -4 -30 -8 -24 -4 C-16 -9 -6 -9 0 -4 C8 -9 20 -9 26 -4 C34 -8 42 -2 38 6 C40 14 28 18 20 14 C12 18 0 18 -6 14 C-14 18 -24 18 -30 14 C-38 18 -42 10 -38 4 Z" fill={`url(#${p}-fur)`} stroke="#231D16" strokeWidth="2.1" />
        <circle cx="-48" cy="-4" r="9.5" fill={`url(#${p}-fur)`} stroke="#231D16" strokeWidth="2.1" />
      </g>
    );
  }
  if (id === 'crown') {
    return (
      <g>
        <path d="M-24 6 L-18 -14 L0 -6 L18 -14 L24 6 Z" fill="#8C1D14" stroke="#231D16" strokeWidth="1.6" />
        <path d="M-28 8 L-31 -22 L-13 -8 L0 -32 L13 -8 L31 -22 L28 8 Q0 14 -28 8 Z" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="2.3" strokeLinejoin="round" />
        <path d="M-26 6 Q0 12 26 6" fill="none" stroke="#FFF6C9" strokeWidth="2.4" />
        <circle cx="-31" cy="-24" r="3.5" fill={`url(#${p}-cream)`} stroke="#231D16" strokeWidth="1.5" />
        <circle cx="0" cy="-34" r="4" fill={`url(#${p}-cream)`} stroke="#231D16" strokeWidth="1.5" />
        <circle cx="31" cy="-24" r="3.5" fill={`url(#${p}-cream)`} stroke="#231D16" strokeWidth="1.5" />
        <circle cx="-15" cy="-1" r="3.6" fill="#C83022" stroke="#231D16" strokeWidth="1.4" />
        <circle cx="0" cy="0" r="4.2" fill="#2D6238" stroke="#231D16" strokeWidth="1.4" />
        <circle cx="15" cy="-1" r="3.6" fill="#355880" stroke="#231D16" strokeWidth="1.4" />
      </g>
    );
  }
  if (id === 'beanie') {
    return (
      <g>
        <path d="M-36 4 C-36 -26 -16 -34 0 -34 C16 -34 36 -26 36 4 Z" fill={`url(#${p}-forest)`} stroke="#231D16" strokeWidth="2.4" />
        {[-18, -6, 6, 18].map((x) => (
          <path key={x} d={`M${x} -29 Q${x * 1.1} -12 ${x} -2`} fill="none" stroke="#18381E" strokeWidth="1.6" />
        ))}
        <rect x="-39" y="-3" width="78" height="16" rx="7" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2.3" />
        {[-26, -13, 0, 13, 26].map((x) => (
          <line key={x} x1={x} y1="-2" x2={x} y2="12" stroke="#7A1811" strokeWidth="1.5" />
        ))}
        <circle cx="0" cy="-38" r="10" fill={`url(#${p}-fur)`} stroke="#231D16" strokeWidth="2.1" />
      </g>
    );
  }
  if (id === 'detective') {
    return (
      <g>
        <path d="M-40 4 C-32 -26 32 -26 40 4 Z" fill={`url(#${p}-tweed)`} stroke="#231D16" strokeWidth="2.3" />
        <path d="M-18 -14 L-12 4 M0 -19 L0 4 M18 -14 L12 4" stroke="#6E5232" strokeWidth="1.6" />
        <path d="M-32 -6 H32" stroke="#6E5232" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M-48 8 Q-36 0 -22 4 L-26 12 Q-40 12 -48 8 Z" fill="#9E7E57" stroke="#231D16" strokeWidth="2.1" />
        <path d="M22 4 Q36 0 48 8 Q40 12 26 12 Z" fill="#9E7E57" stroke="#231D16" strokeWidth="2.1" />
        <path d="M-6 -19 Q0 -26 6 -19" fill="none" stroke="#231D16" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    );
  }
  return null;
}

function EyewearArtwork({ id, p }: { id: EyewearId; p: string }) {
  if (id === 'shades') {
    return (
      <g>
        <line x1="-54" y1="-2" x2="-16" y2="-2" stroke="#231D16" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M-18 -8 H14 V5 C14 11 5 13 -2 13 C-9 13 -18 11 -18 5 Z" fill="#231D16" stroke="#18130F" strokeWidth="2" />
        <path d="M14 -6 C24 -8 32 -6 36 -2 V5 C36 10 29 12 22 12 C16 12 14 9 14 4 Z" fill="#231D16" stroke="#18130F" strokeWidth="2" />
        <line x1="-12" y1="-4" x2="-5" y2="8" stroke="#F8F4EC" strokeWidth="2.2" opacity="0.65" strokeLinecap="round" />
        <line x1="20" y1="-3" x2="25" y2="7" stroke="#F8F4EC" strokeWidth="1.9" opacity="0.55" strokeLinecap="round" />
      </g>
    );
  }
  if (id === 'round') {
    return (
      <g>
        <line x1="-48" y1="-1" x2="-18" y2="-1" stroke="#A97510" strokeWidth="2.4" />
        <circle cx="-7" cy="0" r="10.5" fill="#DCECF2" fillOpacity="0.35" stroke={`url(#${p}-gold)`} strokeWidth="2.8" />
        <circle cx="16" cy="-2" r="9.5" fill="#DCECF2" fillOpacity="0.35" stroke={`url(#${p}-gold)`} strokeWidth="2.8" />
        <path d="M3 -2 Q5 -6 7 -3" fill="none" stroke="#A97510" strokeWidth="2.2" />
        <path d="M-12 -4 L-8 0" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      </g>
    );
  }
  if (id === 'hearts') {
    return (
      <g>
        <line x1="-48" y1="-2" x2="-18" y2="-2" stroke="#231D16" strokeWidth="2.5" />
        <path d="M-7 11 C-21 2 -21 -12 -7 -5 C7 -12 7 2 -7 11 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2" />
        <path d="M16 9 C4 1 4 -11 16 -5 C28 -11 28 1 16 9 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2" />
        <circle cx="-11" cy="-3" r="2" fill="#FFFDF7" opacity="0.78" />
        <circle cx="12" cy="-3" r="1.8" fill="#FFFDF7" opacity="0.78" />
      </g>
    );
  }
  return null;
}

function PropArtwork({ id, p }: { id: PropId; p: string }) {
  if (id === 'soccer') {
    return (
      <g>
        <circle cx="0" cy="0" r="17.5" fill={`url(#${p}-cream)`} stroke="#231D16" strokeWidth="2.3" />
        <polygon points="0,-7 7,-2 4,6 -4,6 -7,-2" fill="#2A241E" />
        <path d="M0 -7 L0 -16 M7 -2 L15 -6 M-7 -2 L-15 -6 M4 6 L10 14 M-4 6 L-10 14" stroke="#231D16" strokeWidth="1.9" />
        <path d="M-7 -10 C-3 -13 4 -13 7 -10" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
      </g>
    );
  }
  if (id === 'cupcake') {
    return (
      <g>
        <path d="M-14 2 L-10 19 H10 L14 2 Z" fill="#CFA06F" stroke="#231D16" strokeWidth="2" strokeLinejoin="round" />
        <line x1="-6" y1="3" x2="-4" y2="18" stroke="#966538" strokeWidth="1.4" />
        <line x1="0" y1="3" x2="0" y2="18" stroke="#966538" strokeWidth="1.4" />
        <line x1="6" y1="3" x2="4" y2="18" stroke="#966538" strokeWidth="1.4" />
        <path d="M-16 3 C-18 -8 -8 -16 0 -16 C8 -16 18 -8 16 3 C10 7 -10 7 -16 3 Z" fill="#F2B3C2" stroke="#231D16" strokeWidth="2" />
        <path d="M-10 -6 C-6 -10 6 -10 10 -6" fill="none" stroke="#FFF2F5" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="-7" cy="-1" r="1.6" fill="#C83022" />
        <circle cx="4" cy="-3" r="1.6" fill="#2D6238" />
        <circle cx="0" cy="2" r="1.6" fill="#E8B229" />
        <rect x="-2" y="-26" width="4" height="12" rx="1" fill={`url(#${p}-cream)`} stroke="#231D16" strokeWidth="1.4" />
        <ellipse cx="0" cy="-30" rx="3.4" ry="5" fill={`url(#${p}-gold)`} stroke="#C83022" strokeWidth="1.1" />
      </g>
    );
  }
  if (id === 'flowers') {
    return (
      <g>
        <path d="M0 18 L-12 -14 M0 18 L2 -20 M0 18 L14 -12" stroke="#2D6238" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M-11 -2 L12 -2 L4 22 L-4 22 Z" fill={`url(#${p}-tweed)`} stroke="#231D16" strokeWidth="2" />
        <path d="M-6 8 H6" stroke={`url(#${p}-red)`} strokeWidth="2.8" strokeLinecap="round" />
        {[[-12, -14], [2, -20], [14, -12]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x}, ${y})`}>
            <circle cx="0" cy="-5" r="3.6" fill="#FFFDF7" stroke="#231D16" strokeWidth="1.2" />
            <circle cx="5" cy="0" r="3.6" fill="#FFFDF7" stroke="#231D16" strokeWidth="1.2" />
            <circle cx="0" cy="5" r="3.6" fill="#FFFDF7" stroke="#231D16" strokeWidth="1.2" />
            <circle cx="-5" cy="0" r="3.6" fill="#FFFDF7" stroke="#231D16" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="3.4" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="1.1" />
          </g>
        ))}
      </g>
    );
  }
  if (id === 'cocoa') {
    return (
      <g>
        <path d="M-4 -16 Q-8 -22 -3 -28 M5 -16 Q9 -22 4 -29" fill="none" stroke="#FFFDF7" strokeWidth="2.2" strokeLinecap="round" opacity="0.82" />
        <path d="M12 -3 C23 -3 23 11 12 11" fill="none" stroke="#231D16" strokeWidth="2.6" />
        <rect x="-13" y="-9" width="26" height="26" rx="4" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2.2" />
        <path d="M-12 3 H12" stroke="#E8B229" strokeWidth="2.4" />
        <ellipse cx="0" cy="-9" rx="12" ry="4" fill="#5B3624" stroke="#231D16" strokeWidth="1.6" />
        <rect x="-7" y="-13" width="6" height="5" rx="1.5" fill={`url(#${p}-cream)`} stroke="#231D16" strokeWidth="1" />
        <rect x="2" y="-13" width="6" height="5" rx="1.5" fill={`url(#${p}-cream)`} stroke="#231D16" strokeWidth="1" />
      </g>
    );
  }
  if (id === 'woodstock') {
    return (
      <g>
        <path d="M-6 2 C-12 -14 2 -18 10 -8 C14 -2 10 10 -2 11 C-8 11 -10 8 -6 2 Z" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="2.1" />
        <path d="M10 -8 L20 -6 L11 -1" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="4" cy="-8" r="1.6" fill="#231D16" />
        <path d="M-2 -14 L-6 -22 M2 -15 L2 -23 M6 -13 L10 -20" stroke="#231D16" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="-2" y1="11" x2="-4" y2="17" stroke="#231D16" strokeWidth="1.8" />
        <line x1="4" y1="11" x2="6" y2="17" stroke="#231D16" strokeWidth="1.8" />
      </g>
    );
  }
  return null;
}

/** Crisp illustrated preview icon inside each wardrobe card & drag ghost */
function WardrobeItemIcon({ slot, value }: { slot: SlotKey; value: string }) {
  const p = useId().replace(/:/g, '');
  if (value === 'none') {
    return (
      <svg viewBox="0 0 64 48" className="w-14 h-10 shrink-0">
        <circle cx="32" cy="24" r="15" fill="none" stroke="#5C5852" strokeWidth="2" strokeDasharray="4 4" />
        <line x1="21" y1="35" x2="43" y2="13" stroke="#C83022" strokeWidth="2.5" />
      </svg>
    );
  }
  if (slot === 'hat') {
    return (
      <svg viewBox="-60 -68 120 96" className="w-14 h-11 shrink-0">
        <WardrobeDefs prefix={p} />
        <g filter={`url(#${p}-ink)`}>
          <HatArtwork id={value as HatId} p={p} />
        </g>
      </svg>
    );
  }
  if (slot === 'eyewear') {
    return (
      <svg viewBox="-56 -22 98 44" className="w-14 h-10 shrink-0">
        <WardrobeDefs prefix={p} />
        <g filter={`url(#${p}-ink)`}>
          <EyewearArtwork id={value as EyewearId} p={p} />
        </g>
      </svg>
    );
  }
  if (slot === 'prop') {
    return (
      <svg viewBox="-32 -36 64 64" className="w-14 h-11 shrink-0">
        <WardrobeDefs prefix={p} />
        <g filter={`url(#${p}-ink)`}>
          <PropArtwork id={value as PropId} p={p} />
        </g>
      </svg>
    );
  }
  if (slot === 'scarf') {
    return (
      <svg viewBox="0 0 68 48" className="w-14 h-10 shrink-0">
        <WardrobeDefs prefix={p} />
        <g filter={`url(#${p}-ink)`}>
          {value === 'ace-scarf' && (
            <g>
              <path d="M8 20 Q28 28 54 14 L56 26 Q28 38 10 30 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2" />
              <path d="M30 22 L46 38 L34 41 L22 25 Z" fill="#9E2216" stroke="#231D16" strokeWidth="1.8" />
            </g>
          )}
          {value === 'plaid' && (
            <g>
              <path d="M10 14 Q34 26 58 14 L58 26 Q34 38 10 26 Z" fill={`url(#${p}-forest)`} stroke="#231D16" strokeWidth="2" />
              <path d="M40 24 L46 42 L34 44 L30 26 Z" fill={`url(#${p}-forest)`} stroke="#231D16" strokeWidth="1.8" />
              <line x1="22" y1="18" x2="22" y2="29" stroke="#C83022" strokeWidth="2.4" />
              <line x1="38" y1="21" x2="38" y2="41" stroke="#C83022" strokeWidth="2.4" />
              <line x1="50" y1="16" x2="50" y2="27" stroke="#E8B229" strokeWidth="2" />
            </g>
          )}
          {value === 'bowtie' && (
            <g transform="translate(34, 24)">
              <path d="M0 0 C-14 -12 -24 -12 -24 0 C-24 12 -14 12 0 0 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2" />
              <path d="M0 0 C14 -12 24 -12 24 0 C24 12 14 12 0 0 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2" />
              <rect x="-5" y="-6" width="10" height="12" rx="3" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="1.8" />
            </g>
          )}
          {value === 'bandana' && (
            <g>
              <path d="M12 12 Q34 18 56 12 L34 40 Z" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="28" cy="21" r="2.2" fill="#FFFDF7" />
              <circle cx="40" cy="21" r="2.2" fill="#FFFDF7" />
              <circle cx="34" cy="30" r="2.2" fill="#FFFDF7" />
            </g>
          )}
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 68 52" className="w-14 h-11 shrink-0">
      <WardrobeDefs prefix={p} />
      <g filter={`url(#${p}-ink)`}>
        {value === 'sweater' && (
          <g>
            <path d="M16 14 Q34 6 52 14 L58 26 L49 30 L47 44 H21 L19 30 L10 26 Z" fill={`url(#${p}-forest)`} stroke="#231D16" strokeWidth="2" strokeLinejoin="round" />
            <path d="M20 26 L27 20 L34 26 L41 20 L48 26" stroke="#E8B229" strokeWidth="2.4" fill="none" />
            <path d="M21 36 H47" stroke="#C83022" strokeWidth="3.5" />
          </g>
        )}
        {value === 'vest' && (
          <g>
            <path d="M20 10 Q34 4 48 10 L51 44 H17 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2" />
            <line x1="18" y1="22" x2="50" y2="22" stroke="#7A1811" strokeWidth="1.8" />
            <line x1="18" y1="33" x2="50" y2="33" stroke="#7A1811" strokeWidth="1.8" />
            <line x1="34" y1="8" x2="34" y2="44" stroke="#231D16" strokeWidth="2" />
          </g>
        )}
        {value === 'varsity' && (
          <g>
            <path d="M16 14 Q34 8 52 14 L58 28 L49 30 L48 44 H20 L19 30 L10 28 Z" fill={`url(#${p}-cream)`} stroke="#231D16" strokeWidth="2" strokeLinejoin="round" />
            <rect x="20" y="12" width="28" height="32" rx="4" fill={`url(#${p}-navy)`} stroke="#231D16" strokeWidth="1.8" />
            <text x="34" y="33" fontSize="14" fontWeight="bold" fill="#E8B229" textAnchor="middle">
              S
            </text>
          </g>
        )}
        {value === 'jersey' && (
          <g>
            <path d="M16 14 Q34 6 52 14 L58 26 L49 30 L47 44 H21 L19 30 L10 26 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2" strokeLinejoin="round" />
            <rect x="26" y="11" width="6" height="33" fill="#FFFDF7" />
            <rect x="38" y="11" width="6" height="33" fill="#FFFDF7" />
            <text x="34" y="34" fontSize="13" fontWeight="bold" fill="#231D16" textAnchor="middle">
              10
            </text>
          </g>
        )}
        {value === 'cape' && (
          <g>
            <path d="M22 10 Q34 16 46 10 L56 44 Q34 48 12 44 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2" />
            <circle cx="34" cy="12" r="4" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="1.5" />
          </g>
        )}
      </g>
    </svg>
  );
}

/** Real painted watercolor backdrop + transparent cutout watercolor Snoopy + tailored hand-inked wardrobe */
function SnoopyStageSvg({
  outfit,
  pose,
  bounceKey,
  activeDropSlot,
  snoopyCutout,
}: {
  outfit: OutfitState;
  pose: PoseId;
  bounceKey: number;
  activeDropSlot: SlotKey | null;
  snoopyCutout: string;
}) {
  const p = useId().replace(/:/g, '');
  const bg = BACKDROPS.find((b) => b.id === outfit.backdrop) ?? BACKDROPS[0];
  const poseClass =
    pose === 'dance'
      ? 'animate-snoopy-dance'
      : pose === 'hero'
        ? 'animate-gentle-bob'
        : pose === 'cool'
          ? '-rotate-[2.5deg]'
          : '';

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-[#EFE9DC]">
      {/* Real Hand-Painted Watercolor Scene Backdrop (clean & untouched) */}
      <img
        src={bg.imageUrl}
        alt={bg.label}
        referrerPolicy="no-referrer"
        style={{ transform: `scale(${bg.scale ?? 1})` }}
        className="w-full h-full object-cover object-center pointer-events-none select-none"
      />

      {/* Live Solid Opaque Classic Snoopy Cutout + Fitted Painterly Clothing Layer */}
      <svg
        viewBox="0 0 400 300"
        className="absolute inset-0 w-full h-full select-none"
        role="img"
        aria-label="Snoopy dressed up in your chosen outfit"
      >
        <WardrobeDefs prefix={p} />

        {/* Ground contact shadow right beneath Snoopy's paws */}
        <ellipse cx="204" cy="276" rx="56" ry="8.5" fill={`url(#${p}-shadow)`} />

        <g
          key={bounceKey}
          className={`origin-[204px_264px] transition-transform duration-300 ${poseClass}`}
        >
          {/* Flowing garments BEHIND Snoopy's body */}
          <g filter={`url(#${p}-ink)`}>
            {outfit.outfit === 'cape' && (
              <path
                d="M184 150 C142 162 106 200 94 252 C136 262 178 250 202 232 L212 152 Z"
                fill={`url(#${p}-red)`}
                stroke="#231D16"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            )}
            {outfit.scarf === 'ace-scarf' && (
              <path
                d="M188 148 C148 134 108 142 82 168 C112 180 148 176 184 162 Z"
                fill={`url(#${p}-red)`}
                stroke="#231D16"
                strokeWidth="2.2"
              />
            )}
          </g>

          {/* Solid Opaque Classic Watercolor Snoopy Cutout */}
          <image
            href={snoopyCutout}
            x="0"
            y="2"
            width="400"
            height="300"
            preserveAspectRatio="xMidYMid meet"
          />

          {/* Tailored Hand-Inked Outfits Fitted to Classic Snoopy's Silhouette */}
          <g filter={`url(#${p}-ink)`}>
            {outfit.outfit === 'sweater' && (
              <g>
                <path
                  d="M184 154 C166 176 158 206 168 230 C190 242 222 240 238 224 C244 202 238 172 220 154 Z"
                  fill={`url(#${p}-forest)`}
                  stroke="#231D16"
                  strokeWidth="2.3"
                  strokeLinejoin="round"
                />
                {/* Sleeve reaching onto raised front paw */}
                <path
                  d="M224 164 C236 165 246 166 252 169 L248 182 C238 180 232 176 226 173"
                  fill={`url(#${p}-forest)`}
                  stroke="#231D16"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M170 184 L180 174 L190 184 L200 174 L210 184 L220 174 L232 184"
                  stroke="#E8B229"
                  strokeWidth="3.2"
                  fill="none"
                  strokeLinejoin="round"
                />
                <path d="M165 204 C190 211 218 209 238 202" stroke="#C83022" strokeWidth="7.5" fill="none" />
                <circle cx="182" cy="205" r="2.2" fill="#FFFDF7" />
                <circle cx="202" cy="206" r="2.2" fill="#FFFDF7" />
                <circle cx="222" cy="204" r="2.2" fill="#FFFDF7" />
                <path
                  d="M166 222 C190 232 220 230 237 218 L236 228 C220 240 190 242 168 231 Z"
                  fill="#193A20"
                  stroke="#231D16"
                  strokeWidth="2"
                />
              </g>
            )}

            {outfit.outfit === 'vest' && (
              <g>
                <path
                  d="M182 153 C165 175 159 206 168 230 C190 240 222 238 238 222 C244 200 237 171 220 153 Z"
                  fill={`url(#${p}-red)`}
                  stroke="#231D16"
                  strokeWidth="2.3"
                />
                <path d="M171 180 Q204 188 234 179" fill="none" stroke="#7A1811" strokeWidth="2.2" />
                <path d="M165 201 Q204 209 239 200" fill="none" stroke="#7A1811" strokeWidth="2.2" />
                <path d="M167 220 Q204 228 237 218" fill="none" stroke="#7A1811" strokeWidth="2.2" />
                <line x1="204" y1="156" x2="204" y2="236" stroke="#231D16" strokeWidth="2.3" />
                <rect x="200.5" y="167" width="7" height="8" rx="1.5" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="1.2" />
              </g>
            )}

            {outfit.outfit === 'varsity' && (
              <g>
                <path
                  d="M182 154 C164 176 158 206 168 230 C190 242 222 240 238 224 C244 202 238 172 220 154 Z"
                  fill={`url(#${p}-navy)`}
                  stroke="#231D16"
                  strokeWidth="2.3"
                />
                <path
                  d="M224 164 C236 165 246 166 252 169 L248 182 C238 180 232 176 226 173"
                  fill={`url(#${p}-cream)`}
                  stroke="#231D16"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle cx="204" cy="174" r="2.4" fill="#FFFDF7" stroke="#231D16" strokeWidth="1.1" />
                <circle cx="204" cy="192" r="2.4" fill="#FFFDF7" stroke="#231D16" strokeWidth="1.1" />
                <circle cx="204" cy="210" r="2.4" fill="#FFFDF7" stroke="#231D16" strokeWidth="1.1" />
                <text x="184" y="199" fontSize="16" fontWeight="bold" fontFamily="serif" fill="#E8B229" stroke="#231D16" strokeWidth="0.6">
                  S
                </text>
                <path
                  d="M166 222 C190 232 220 230 237 218 L236 228 C220 240 190 242 168 231 Z"
                  fill={`url(#${p}-cream)`}
                  stroke="#231D16"
                  strokeWidth="2"
                />
                <path d="M168 226 C190 236 220 234 236 222" stroke="#C83022" strokeWidth="2.3" fill="none" />
              </g>
            )}

            {outfit.outfit === 'jersey' && (
              <g>
                <path
                  d="M184 154 C166 176 158 206 168 230 C190 242 222 240 238 224 C244 202 238 172 220 154 Z"
                  fill={`url(#${p}-red)`}
                  stroke="#231D16"
                  strokeWidth="2.3"
                />
                <path d="M182 158 L178 233" stroke="#FFFDF7" strokeWidth="7" opacity="0.92" />
                <path d="M216 158 L220 232" stroke="#FFFDF7" strokeWidth="7" opacity="0.92" />
                <rect x="188" y="182" width="28" height="24" rx="4" fill="#FFFDF7" stroke="#231D16" strokeWidth="1.5" />
                <text x="202" y="200" fontSize="16" fontWeight="bold" fontFamily="monospace" fill="#231D16" textAnchor="middle">
                  10
                </text>
              </g>
            )}

            {/* Fitted Neckwear Right Along Snoopy's Red Collar */}
            {outfit.scarf === 'ace-scarf' && (
              <path
                d="M182 146 C196 160 212 160 225 147 L226 159 C212 172 195 172 181 158 Z"
                fill={`url(#${p}-red)`}
                stroke="#231D16"
                strokeWidth="2.2"
              />
            )}
            {outfit.scarf === 'plaid' && (
              <g>
                <path
                  d="M181 146 C196 159 212 159 226 146 L227 159 C212 172 195 172 180 159 Z"
                  fill={`url(#${p}-forest)`}
                  stroke="#231D16"
                  strokeWidth="2.2"
                />
                <path
                  d="M208 158 L218 200 L203 203 L195 161 Z"
                  fill={`url(#${p}-forest)`}
                  stroke="#231D16"
                  strokeWidth="2"
                />
                <line x1="191" y1="150" x2="191" y2="162" stroke="#C83022" strokeWidth="2.4" />
                <line x1="206" y1="156" x2="209" y2="201" stroke="#C83022" strokeWidth="2.4" />
                <line x1="219" y1="150" x2="219" y2="162" stroke="#E8B229" strokeWidth="2" />
                <path d="M204 202 L203 209 M211 202 L211 209 M216 200 L217 207" stroke="#FFFDF7" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}
            {outfit.scarf === 'bowtie' && (
              <g transform="translate(204, 155)">
                <path d="M0 0 C-14 -12 -22 -12 -22 0 C-22 12 -14 12 0 0 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2.1" />
                <path d="M0 0 C14 -12 22 -12 22 0 C22 12 14 12 0 0 Z" fill={`url(#${p}-red)`} stroke="#231D16" strokeWidth="2.1" />
                <rect x="-5" y="-6" width="10" height="12" rx="3" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="1.9" />
              </g>
            )}
            {outfit.scarf === 'bandana' && (
              <g>
                <path
                  d="M180 148 C196 158 212 158 226 148 L204 190 Z"
                  fill={`url(#${p}-gold)`}
                  stroke="#231D16"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <circle cx="195" cy="162" r="2.2" fill="#FFFDF7" />
                <circle cx="211" cy="162" r="2.2" fill="#FFFDF7" />
                <circle cx="203" cy="175" r="2.2" fill="#FFFDF7" />
              </g>
            )}
            {outfit.outfit === 'cape' && (
              <circle cx="204" cy="153" r="6" fill={`url(#${p}-gold)`} stroke="#231D16" strokeWidth="2" />
            )}

            {/* Eyewear Fitted Directly Over Classic Snoopy's Eye */}
            {outfit.eyewear !== 'none' && (
              <g transform="translate(206, 70) rotate(-3) scale(0.95)">
                <EyewearArtwork id={outfit.eyewear} p={p} />
              </g>
            )}

            {/* Hat Fitted Right onto Classic Snoopy's Crown */}
            {outfit.hat !== 'none' && (
              <g
                transform={
                  outfit.hat === 'cone'
                    ? 'translate(178, 36) rotate(-12) scale(0.92)'
                    : outfit.hat === 'crown'
                      ? 'translate(178, 32) rotate(-8) scale(0.94)'
                      : outfit.hat === 'cap'
                        ? 'translate(184, 42) rotate(-6) scale(1.02)'
                        : 'translate(180, 42) rotate(-5) scale(1.04)'
                }
              >
                <HatArtwork id={outfit.hat} p={p} />
              </g>
            )}

            {/* Held Prop Sitting Right in Classic Snoopy's Raised Front Paw */}
            {outfit.prop !== 'none' && (
              <g transform="translate(260, 166)">
                <PropArtwork id={outfit.prop} p={p} />
              </g>
            )}
          </g>
        </g>

        {/* Subtle Drop Ring When Dragging an Item */}
        {activeDropSlot === 'hat' && (
          <ellipse cx="182" cy="40" rx="58" ry="30" fill="#F4C430" fillOpacity="0.2" stroke="#D93829" strokeWidth="2.5" strokeDasharray="6 5" />
        )}
        {activeDropSlot === 'eyewear' && (
          <ellipse cx="206" cy="70" rx="44" ry="20" fill="#F4C430" fillOpacity="0.2" stroke="#D93829" strokeWidth="2.5" strokeDasharray="6 5" />
        )}
        {activeDropSlot === 'scarf' && (
          <ellipse cx="202" cy="152" rx="48" ry="22" fill="#F4C430" fillOpacity="0.2" stroke="#D93829" strokeWidth="2.5" strokeDasharray="6 5" />
        )}
        {activeDropSlot === 'outfit' && (
          <ellipse cx="202" cy="196" rx="52" ry="48" fill="#F4C430" fillOpacity="0.2" stroke="#D93829" strokeWidth="2.5" strokeDasharray="6 5" />
        )}
        {activeDropSlot === 'prop' && (
          <circle cx="260" cy="166" r="34" fill="#F4C430" fillOpacity="0.2" stroke="#D93829" strokeWidth="2.5" strokeDasharray="6 5" />
        )}
      </svg>
    </div>
  );
}

export function SnoopyDressUpScene({
  honoreeName,
  onBack,
  onCelebrate,
}: SnoopyDressUpSceneProps) {
  const snoopyCutout = useTransparentCutout(snoopyBaseUrl);

  const [studioMode, setStudioMode] = useState<'outfits' | 'stickers'>('outfits');
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>(() =>
    loadPlacedStickers()
  );
  const [faceBackdropId, setFaceBackdropId] = useState('blush');
  const [outfit, setOutfit] = useState<OutfitState>(DEFAULT_OUTFIT);
  const [activeTab, setActiveTab] = useState<TabId>('hat');
  const [pose, setPose] = useState<PoseId>('normal');
  const [bounceKey, setBounceKey] = useState(0);
  const [quip, setQuip] = useState('Drag any piece right onto Snoopy — or tap to try it on!');
  const [savedLooks, setSavedLooks] = useState<SavedLook[]>(() => loadSavedLooks());
  const [lookName, setLookName] = useState('');
  const [polaroidOpen, setPolaroidOpen] = useState(false);

  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
  const [overStage, setOverStage] = useState(false);

  const handleChangeStickers = (next: PlacedSticker[]) => {
    setPlacedStickers(next);
    savePlacedStickers(next);
  };

  const stageRef = useRef<HTMLDivElement | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<ActiveDrag | null>(null);
  const overStageRef = useRef(false);

  useEffect(() => {
    if (!polaroidOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPolaroidOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [polaroidOpen]);

  const applyChange = <K extends keyof OutfitState>(
    key: K,
    value: OutfitState[K],
    nextQuip: string
  ) => {
    playWardrobeSnap();
    setOutfit((prev) => ({ ...prev, [key]: value }));
    setBounceKey((k) => k + 1);
    setQuip(nextQuip);
  };

  const isDragging = activeDrag !== null;
  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;

      if (ghostRef.current) {
        ghostRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(1.18) rotate(-5deg)`;
        ghostRef.current.style.opacity = '1';
      }

      if (!current.moved && Math.hypot(e.clientX - current.startX, e.clientY - current.startY) > 6) {
        current.moved = true;
      }

      const rect = stageRef.current?.getBoundingClientRect();
      const inside = Boolean(
        rect &&
          e.clientX >= rect.left - 32 &&
          e.clientX <= rect.right + 32 &&
          e.clientY >= rect.top - 32 &&
          e.clientY <= rect.bottom + 32
      );
      if (inside !== overStageRef.current) {
        overStageRef.current = inside;
        setOverStage(inside);
      }
    };

    const handleUp = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;

      const rect = stageRef.current?.getBoundingClientRect();
      const droppedOnStage = Boolean(
        rect &&
          e.clientX >= rect.left - 32 &&
          e.clientX <= rect.right + 32 &&
          e.clientY >= rect.top - 32 &&
          e.clientY <= rect.bottom + 32
      );

      if (droppedOnStage || !current.moved) {
        applyChange(
          current.slot,
          current.value as OutfitState[typeof current.slot],
          current.quip
        );
      }

      dragRef.current = null;
      overStageRef.current = false;
      setOverStage(false);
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

  const startDrag = (
    e: ReactPointerEvent<HTMLButtonElement>,
    slot: SlotKey,
    value: string,
    label: string,
    quipText: string
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    const next: ActiveDrag = {
      slot,
      value,
      label,
      quip: quipText,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
    dragRef.current = next;
    setActiveDrag(next);
  };

  const handleRandomize = () => {
    playPartyPop();
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setOutfit({
      hat: pick(HATS).id,
      eyewear: pick(EYEWEAR).id,
      scarf: pick(SCARVES).id,
      outfit: pick(OUTFITS).id,
      prop: pick(PROPS).id,
      backdrop: pick(BACKDROPS).id,
    });
    setBounceKey((k) => k + 1);
    setPose('dance');
    setQuip('Surprise combo! Honestly, Snoopy pulls it off effortlessly.');
  };

  const handleReset = () => {
    playPaperRustle();
    setOutfit({
      hat: 'none',
      eyewear: 'none',
      scarf: 'none',
      outfit: 'none',
      prop: 'none',
      backdrop: 'snow',
    });
    setPose('normal');
    setBounceKey((k) => k + 1);
    setQuip('Back to classic everyday Snoopy.');
  };

  const handleCyclePose = () => {
    playWardrobeSnap();
    const order: PoseId[] = ['normal', 'dance', 'cool', 'hero'];
    const next = order[(order.indexOf(pose) + 1) % order.length];
    setPose(next);
    setQuip(
      next === 'dance'
        ? 'Happy dance activated!'
        : next === 'cool'
          ? 'Too cool for the doghouse.'
          : next === 'hero'
            ? 'Ready for takeoff!'
            : 'Standing proud.'
    );
    if (next === 'dance') onCelebrate();
  };

  const handleSaveLook = () => {
    const clean = lookName.trim().slice(0, 28) || `Look #${savedLooks.length + 1}`;
    const entry: SavedLook = {
      id: `look_${Date.now()}`,
      name: clean,
      outfit: { ...outfit },
    };
    const next = [entry, ...savedLooks].slice(0, 8);
    setSavedLooks(next);
    setLookName('');
    try {
      window.localStorage.setItem(WARDROBE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    playPartyPop();
    setQuip(`Saved "${clean}" to Snoopy's closet!`);
  };

  const handleDeleteLook = (id: string) => {
    const next = savedLooks.filter((l) => l.id !== id);
    setSavedLooks(next);
    try {
      window.localStorage.setItem(WARDROBE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const cleanName = honoreeName.trim();
  const labelFor = cleanName && cleanName.toLowerCase() !== 'you' ? cleanName : 'You';

  const currentItems: Array<{ id: string; label: string; quip: string }> =
    activeTab === 'hat'
      ? HATS
      : activeTab === 'eyewear'
        ? EYEWEAR
        : activeTab === 'scarf'
          ? SCARVES
          : activeTab === 'outfit'
            ? OUTFITS
            : activeTab === 'prop'
              ? PROPS
              : [];

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-6xl mx-auto flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1A1917] pb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-hand text-xl text-[#1A1917] hover:text-[#D93829] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Neighbourhood</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex border-2 border-[#1A1917] bg-white shadow-[2px_2px_0px_#1A1917] overflow-hidden">
              <button
                type="button"
                onClick={() => setStudioMode('outfits')}
                className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  studioMode === 'outfits'
                    ? 'bg-[#D93829] text-white'
                    : 'bg-white text-[#1A1917] hover:bg-[#FFF8DF]'
                }`}
              >
                Outfits
              </button>
              <button
                type="button"
                onClick={() => setStudioMode('stickers')}
                className={`px-3.5 py-1.5 text-xs font-semibold border-l-2 border-[#1A1917] cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  studioMode === 'stickers'
                    ? 'bg-[#D93829] text-white'
                    : 'bg-white text-[#1A1917] hover:bg-[#FFF8DF]'
                }`}
              >
                Face Stickers
              </button>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
              {studioMode === 'stickers' ? 'Snoopy Face Stickers' : 'Snoopy Dress-Up Studio'}
            </h1>
          </div>
        </header>

        {studioMode === 'stickers' ? (
          <SnoopyStickerStudio
            stickers={placedStickers}
            onChangeStickers={handleChangeStickers}
            backdropId={faceBackdropId}
            onChangeBackdrop={setFaceBackdropId}
            onSnapPolaroid={() => {
              onCelebrate();
              setPolaroidOpen(true);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Painted Dressing Stage Drop Zone */}
            <section className="lg:col-span-7 comic-panel bg-[#FFFDF7] p-4 sm:p-5 flex flex-col gap-4">
              <div
                ref={stageRef}
                className={`aspect-[4/3] w-full border-2 overflow-hidden bg-[#EFE9DC] relative transition-all ${
                  activeDrag && overStage
                    ? 'border-[#D93829] ring-4 ring-[#F4C430]/75'
                    : activeDrag
                      ? 'border-[#2F6B3B] border-dashed'
                      : 'border-[#1A1917]'
                }`}
              >
                <SnoopyStageSvg
                  outfit={outfit}
                  pose={pose}
                  bounceKey={bounceKey}
                  activeDropSlot={activeDrag ? activeDrag.slot : null}
                  snoopyCutout={snoopyCutout}
                />
                {activeDrag && (
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#FFFDF7]/95 border-2 border-[#1A1917] px-3 py-1 text-xs font-mono font-bold shadow-[2px_2px_0px_#1A1917] pointer-events-none whitespace-nowrap">
                    {overStage ? `Release to wear ${activeDrag.label}!` : 'Drag over Snoopy!'}
                  </div>
                )}
              </div>

              <div className="bg-[#FAF7F0] border-[1.5px] border-[#1A1917] px-4 py-2.5 min-h-[52px] flex items-center">
                <p className="font-hand text-lg text-[#1A1917] leading-snug">{quip}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCyclePose}
                  className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    Pose:{' '}
                    {pose === 'dance' ? 'Dance!' : pose === 'cool' ? 'Cool' : pose === 'hero' ? 'Hero' : 'Normal'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleRandomize}
                  className="comic-btn-secondary px-3.5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Randomize</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPartyPop();
                    onCelebrate();
                    setPolaroidOpen(true);
                  }}
                  className="comic-btn-secondary px-3.5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Snap Polaroid</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="comic-btn-secondary px-3 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </section>

            {/* Right: Illustrated Wardrobe Closet */}
            <aside className="lg:col-span-5 flex flex-col gap-5">
              <section className="comic-panel bg-[#FAF7F0] p-4 sm:p-5 flex flex-col gap-4">
                <p className="text-xs font-mono text-[#5C5852]">
                  Drag any piece onto Snoopy — or tap it to wear right away.
                </p>

                <div className="grid grid-cols-3 gap-1.5">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-2 py-2 text-xs font-semibold border-[1.5px] border-[#1A1917] cursor-pointer transition-colors whitespace-nowrap ${
                        activeTab === tab.id
                          ? 'bg-[#D93829] text-white shadow-[2px_2px_0px_#1A1917]'
                          : 'bg-white text-[#1A1917] hover:bg-[#FFF8DF]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeTab !== 'backdrop' ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    {currentItems.map((item) => {
                      const selected = outfit[activeTab] === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onPointerDown={(e) =>
                            startDrag(e, activeTab, item.id, item.label, item.quip)
                          }
                          className={`touch-none flex flex-col items-center justify-center gap-1 p-2.5 border-2 cursor-grab active:cursor-grabbing select-none transition-all ${
                            selected
                              ? 'bg-[#FFF5D6] border-[#D93829] shadow-[3px_3px_0px_#D93829]'
                              : 'bg-[#FFFDF7] border-[#1A1917] shadow-[2px_2px_0px_#1A1917] hover:-translate-y-0.5'
                          }`}
                        >
                          <WardrobeItemIcon slot={activeTab} value={item.id} />
                          <span className="font-hand text-base text-[#1A1917] leading-tight">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    {BACKDROPS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          applyChange('backdrop', item.id, `Moved the stage to ${item.label}!`)
                        }
                        className={`p-1.5 text-left text-xs font-semibold border-2 cursor-pointer flex flex-col gap-1.5 transition-all ${
                          outfit.backdrop === item.id
                            ? 'bg-[#1A1917] text-white border-[#1A1917] shadow-[2px_2px_0px_#D93829]'
                            : 'bg-[#FFFDF7] text-[#1A1917] border-[#1A1917] hover:bg-[#FFF8DF]'
                        }`}
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden border border-[#1A1917]/40">
                          <img
                            src={item.imageUrl}
                            alt={item.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            style={{ transform: `scale(${item.scale ?? 1})` }}
                          />
                        </div>
                        <span className="px-1 pb-0.5 whitespace-nowrap truncate">{item.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Saved Wardrobe */}
              <section className="comic-panel bg-[#FFFDF7] p-4 sm:p-5 flex flex-col gap-3">
                <p className="text-xs font-mono text-[#D93829] font-semibold">
                  Saved Wardrobe · {savedLooks.length}/8
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={28}
                    value={lookName}
                    onChange={(e) => setLookName(e.target.value)}
                    placeholder="Name this outfit..."
                    className="flex-1 px-3 py-2 text-sm bg-white border border-[#1A1917]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveLook}
                    className="comic-btn-primary px-3 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>

                {savedLooks.length > 0 && (
                  <div className="flex flex-col gap-1.5 pt-1">
                    {savedLooks.map((look) => (
                      <div
                        key={look.id}
                        className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#FAF7F0] border border-[#1A1917]"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            playWardrobeSnap();
                            setOutfit({ ...look.outfit });
                            setBounceKey((k) => k + 1);
                            setQuip(`Put on "${look.name}"!`);
                          }}
                          className="font-hand text-lg text-[#1A1917] hover:text-[#D93829] text-left flex-1 cursor-pointer truncate"
                        >
                          {look.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLook(look.id)}
                          aria-label={`Delete ${look.name}`}
                          className="p-1 text-[#5C5852] hover:text-[#D93829] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </aside>
          </div>
        )}

        {/* GPU-accelerated floating drag preview */}
        {activeDrag &&
          createPortal(
            <div
              ref={ghostRef}
              style={{
                left: 0,
                top: 0,
                opacity: 0,
                transform: `translate3d(${activeDrag.startX}px, ${activeDrag.startY}px, 0) translate(-50%, -50%)`,
                willChange: 'transform',
              }}
              className="fixed z-[80] pointer-events-none bg-[#FFFDF7]/95 border-2 border-[#D93829] shadow-[4px_4px_0px_#1A1917] px-3 py-2 flex flex-col items-center gap-0.5"
            >
              <WardrobeItemIcon slot={activeDrag.slot} value={activeDrag.value} />
              <span className="font-hand text-sm text-[#1A1917] leading-none">
                {activeDrag.label}
              </span>
            </div>,
            document.body
          )}

        {/* Polaroid Snapshot Modal */}
        {polaroidOpen &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Snoopy Polaroid Snapshot"
              onClick={() => setPolaroidOpen(false)}
              className="fixed inset-0 z-[60] bg-[#1A1917]/75 flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-[#FFFDF7] border-2 border-[#1A1917] shadow-[8px_8px_0px_#1A1917] p-4 pb-6 max-w-sm w-full relative animate-letter-unfold"
              >
                <button
                  type="button"
                  onClick={() => setPolaroidOpen(false)}
                  aria-label="Close snapshot"
                  className="absolute -top-3 -right-3 w-9 h-9 bg-white border-2 border-[#1A1917] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                {studioMode === 'stickers' ? (
                  <div className="border-2 border-[#1A1917] overflow-hidden aspect-[4/3] relative">
                    <SnoopyCloseUpFaceSvg backdropId={faceBackdropId} />
                    {placedStickers.map((item) => (
                      <div
                        key={item.uid}
                        style={{
                          left: `${item.x}%`,
                          top: `${item.y}%`,
                          width: `${(item.size / 400) * 100}%`,
                          aspectRatio: '1 / 1',
                          transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scaleX(${item.flipX ? -1 : 1})`,
                        }}
                        className="absolute flex items-center justify-center pointer-events-none"
                      >
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{ fontSize: `${Math.max(8, item.size * 0.27)}px` }}
                        >
                          <StickerArtwork id={item.stickerId} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="border-2 border-[#1A1917] overflow-hidden aspect-[4/3]">
                    <SnoopyStageSvg
                      outfit={outfit}
                      pose={pose}
                      bounceKey={bounceKey}
                      activeDropSlot={null}
                      snoopyCutout={snoopyCutout}
                    />
                  </div>
                )}
                <p className="font-hand text-2xl text-[#1A1917] text-center mt-4">
                  {studioMode === 'stickers'
                    ? `Decorated by ${labelFor}`
                    : `Styled for ${labelFor}`}
                </p>
                <p className="text-xs font-mono text-[#5C5852] text-center mt-0.5">
                  The Beagle Post Studio · Dec 25 Edition
                </p>
              </div>
            </div>,
            document.body
          )}
      </div>
    </main>
  );
}
