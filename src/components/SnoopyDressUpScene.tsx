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
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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

const BACKDROPS: Array<{ id: BackdropId; label: string; sky: string; ground: string }> = [
  { id: 'snow', label: 'Snowy Dec 25', sky: '#D9E6EE', ground: '#F6FAFC' },
  { id: 'party', label: 'Birthday Stage', sky: '#FBF2DC', ground: '#EBDAB6' },
  { id: 'meadow', label: 'Sunny Meadow', sky: '#E4EFE2', ground: '#B3C98C' },
  { id: 'doghouse', label: 'Doghouse Roof', sky: '#ECE4CE', ground: '#D44234' },
  { id: 'sunset', label: 'Sunset Path', sky: '#F4C69B', ground: '#869E6B' },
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

/** Shared richly illustrated clothing artwork — rendered crisply BOTH in the closet AND fitted onto Snoopy! */
function HatArtwork({ id }: { id: HatId }) {
  if (id === 'cone') {
    return (
      <g>
        <path d="M-24 8 L0 -54 L24 8 Q0 14 -24 8 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M-19 -6 Q0 -1 19 -6 L16 -14 Q0 -10 -16 -14 Z" fill="#F4C430" />
        <path d="M-12 -24 Q0 -21 12 -24 L9 -32 Q0 -29 -9 -32 Z" fill="#FFFDF7" />
        <path d="M-24 8 Q0 14 24 8" fill="none" stroke="#F4C430" strokeWidth="4" strokeLinecap="round" />
        <path d="M-24 8 Q0 14 24 8" fill="none" stroke="#1A1917" strokeWidth="2" />
        {/* Fluffy pom-pom */}
        <circle cx="0" cy="-56" r="8" fill="#F4C430" stroke="#1A1917" strokeWidth="2.2" />
        <circle cx="-2.5" cy="-58.5" r="2.2" fill="#FFF6C9" />
      </g>
    );
  }
  if (id === 'cap') {
    return (
      <g>
        {/* Red 6-panel crown */}
        <path d="M-36 10 C-36 -22 -14 -28 6 -28 C26 -28 36 -16 38 10 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2.5" />
        <path d="M-14 -25 C-8 -12 -6 0 -6 10" fill="none" stroke="#A62419" strokeWidth="1.5" />
        <path d="M18 -25 C14 -12 12 0 12 10" fill="none" stroke="#A62419" strokeWidth="1.5" />
        {/* Curved highlight */}
        <path d="M-24 -6 C-18 -17 -6 -21 4 -21" fill="none" stroke="#F2796E" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        {/* Curved glossy visor bill */}
        <path d="M16 7 C40 6 62 11 72 17 C60 22 36 20 14 14 Z" fill="#C22B1E" stroke="#1A1917" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Top button + B emblem */}
        <circle cx="4" cy="-28" r="4.5" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1.8" />
        <text x="16" y="-2" fontSize="14" fontWeight="bold" fontFamily="serif" fill="#FFFDF7" textAnchor="middle">
          B
        </text>
      </g>
    );
  }
  if (id === 'aviator') {
    return (
      <g>
        {/* Vintage brown leather helmet dome */}
        <path d="M-40 16 C-42 -20 -18 -29 8 -29 C28 -29 40 -14 40 8 L32 10 C28 -4 14 -6 -6 -2 C-24 2 -32 18 -38 28 Z" fill="#7D5233" stroke="#1A1917" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M-26 -14 C-10 -22 10 -22 24 -14" fill="none" stroke="#A8744E" strokeWidth="2.2" strokeLinecap="round" />
        {/* Goggle strap */}
        <path d="M-38 0 L38 -2" stroke="#3D2615" strokeWidth="5" />
        {/* Left brass goggle */}
        <ellipse cx="4" cy="-3" rx="14" ry="10.5" fill="#C98A1C" stroke="#1A1917" strokeWidth="2.2" />
        <ellipse cx="4" cy="-3" rx="10" ry="7" fill="#B9DFEE" stroke="#1A1917" strokeWidth="1.6" />
        <path d="M-2 -6 L4 -1" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        {/* Right brass goggle */}
        <ellipse cx="29" cy="-3" rx="11.5" ry="9.5" fill="#C98A1C" stroke="#1A1917" strokeWidth="2.2" />
        <ellipse cx="29" cy="-3" rx="8" ry="6.2" fill="#B9DFEE" stroke="#1A1917" strokeWidth="1.6" />
        <path d="M24 -6 L29 -1" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }
  if (id === 'santa') {
    return (
      <g>
        {/* Drooping red velvet cone */}
        <path d="M-32 4 C-28 -30 4 -44 26 -24 C34 -16 32 -4 30 4 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2.5" />
        <path d="M12 -32 C-16 -46 -40 -34 -48 -6 C-34 -12 -20 -16 -6 -8" fill="#D93829" stroke="#1A1917" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M-18 -24 C-6 -32 8 -32 16 -24" fill="none" stroke="#F4796E" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
        {/* Fluffy scalloped white fur brim */}
        <path
          d="M-38 4 C-42 -4 -30 -8 -24 -4 C-16 -9 -6 -9 0 -4 C8 -9 20 -9 26 -4 C34 -8 42 -2 38 6 C40 14 28 18 20 14 C12 18 0 18 -6 14 C-14 18 -24 18 -30 14 C-38 18 -42 10 -38 4 Z"
          fill="#FFFDF7"
          stroke="#1A1917"
          strokeWidth="2.2"
        />
        {/* Plush tail pom-pom */}
        <circle cx="-48" cy="-4" r="9.5" fill="#FFFDF7" stroke="#1A1917" strokeWidth="2.2" />
      </g>
    );
  }
  if (id === 'crown') {
    return (
      <g>
        {/* Velvet inner cap */}
        <path d="M-24 6 L-18 -14 L0 -6 L18 -14 L24 6 Z" fill="#A32318" stroke="#1A1917" strokeWidth="1.6" />
        {/* Sculpted gold crown body */}
        <path d="M-28 8 L-31 -22 L-13 -8 L0 -32 L13 -8 L31 -22 L28 8 Q0 14 -28 8 Z" fill="#F4C430" stroke="#1A1917" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M-26 6 Q0 12 26 6" fill="none" stroke="#FFF4BE" strokeWidth="2.5" />
        {/* Tip pearls */}
        <circle cx="-31" cy="-24" r="3.5" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1.6" />
        <circle cx="0" cy="-34" r="4" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1.6" />
        <circle cx="31" cy="-24" r="3.5" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1.6" />
        {/* Faceted jewels */}
        <circle cx="-15" cy="-1" r="3.6" fill="#D93829" stroke="#1A1917" strokeWidth="1.4" />
        <circle cx="0" cy="0" r="4.2" fill="#2F6B3B" stroke="#1A1917" strokeWidth="1.4" />
        <circle cx="15" cy="-1" r="3.6" fill="#3B6FA0" stroke="#1A1917" strokeWidth="1.4" />
      </g>
    );
  }
  if (id === 'beanie') {
    return (
      <g>
        <path d="M-36 4 C-36 -26 -16 -34 0 -34 C16 -34 36 -26 36 4 Z" fill="#2F6B3B" stroke="#1A1917" strokeWidth="2.5" />
        {/* Vertical rib stitches */}
        {[-18, -6, 6, 18].map((x) => (
          <path key={x} d={`M${x} -29 Q${x * 1.1} -12 ${x} -2`} fill="none" stroke="#1E4B28" strokeWidth="1.6" />
        ))}
        {/* Folded red ribbed cuff */}
        <rect x="-39" y="-3" width="78" height="16" rx="7" fill="#D93829" stroke="#1A1917" strokeWidth="2.4" />
        {[-26, -13, 0, 13, 26].map((x) => (
          <line key={x} x1={x} y1="-2" x2={x} y2="12" stroke="#9D2217" strokeWidth="1.5" />
        ))}
        {/* Fluffy pom-pom */}
        <circle cx="0" cy="-38" r="10" fill="#FFFDF7" stroke="#1A1917" strokeWidth="2.2" />
      </g>
    );
  }
  if (id === 'detective') {
    return (
      <g>
        <path d="M-40 4 C-32 -26 32 -26 40 4 Z" fill="#C4A882" stroke="#1A1917" strokeWidth="2.4" />
        {/* Tweed plaid lines */}
        <path d="M-18 -14 L-12 4 M0 -19 L0 4 M18 -14 L12 4" stroke="#7A5F3E" strokeWidth="1.6" />
        <path d="M-32 -6 H32" stroke="#7A5F3E" strokeWidth="1.6" strokeDasharray="4 4" />
        {/* Front & back curved visors */}
        <path d="M-48 8 Q-36 0 -22 4 L-26 12 Q-40 12 -48 8 Z" fill="#A68860" stroke="#1A1917" strokeWidth="2.2" />
        <path d="M22 4 Q36 0 48 8 Q40 12 26 12 Z" fill="#A68860" stroke="#1A1917" strokeWidth="2.2" />
        {/* Top bow knot */}
        <path d="M-6 -19 Q0 -26 6 -19" fill="none" stroke="#1A1917" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    );
  }
  return null;
}

function EyewearArtwork({ id }: { id: EyewearId }) {
  if (id === 'shades') {
    return (
      <g>
        <line x1="-54" y1="-2" x2="-18" y2="-2" stroke="#1A1917" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M-20 -9 H16 V4 C16 11 6 13 -2 13 C-10 13 -20 11 -20 4 Z" fill="#1A1917" stroke="#1A1917" strokeWidth="2" />
        <line x1="-13" y1="-5" x2="-6" y2="7" stroke="#FFFFFF" strokeWidth="2.2" opacity="0.7" strokeLinecap="round" />
        <line x1="-7" y1="-5" x2="-3" y2="2" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.55" strokeLinecap="round" />
      </g>
    );
  }
  if (id === 'round') {
    return (
      <g>
        <line x1="-50" y1="-1" x2="-22" y2="-1" stroke="#B37D1A" strokeWidth="2.4" />
        <circle cx="-11" cy="0" r="10.5" fill="#E3F2F8" fillOpacity="0.35" stroke="#B37D1A" strokeWidth="2.6" />
        <circle cx="11" cy="0" r="9.5" fill="#E3F2F8" fillOpacity="0.35" stroke="#B37D1A" strokeWidth="2.6" />
        <path d="M-1 -2 Q1 -6 3 -2" fill="none" stroke="#B37D1A" strokeWidth="2.2" />
        <path d="M-16 -4 L-12 0" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      </g>
    );
  }
  if (id === 'hearts') {
    return (
      <g>
        <line x1="-50" y1="-2" x2="-20" y2="-2" stroke="#1A1917" strokeWidth="2.6" />
        <path d="M-10 11 C-24 2 -24 -12 -10 -5 C4 -12 4 2 -10 11 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2" />
        <path d="M10 10 C-2 2 -2 -10 10 -4 C22 -10 22 2 10 10 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2" />
        <circle cx="-14" cy="-3" r="2" fill="#FFFFFF" opacity="0.8" />
        <circle cx="6" cy="-2" r="1.8" fill="#FFFFFF" opacity="0.8" />
      </g>
    );
  }
  return null;
}

function PropArtwork({ id }: { id: PropId }) {
  if (id === 'soccer') {
    return (
      <g>
        <circle cx="0" cy="0" r="17" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2.4" />
        <polygon points="0,-7 7,-2 4,6 -4,6 -7,-2" fill="#1A1917" />
        <line x1="0" y1="-7" x2="0" y2="-16" stroke="#1A1917" strokeWidth="1.8" />
        <line x1="7" y1="-2" x2="15" y2="-6" stroke="#1A1917" strokeWidth="1.8" />
        <line x1="-7" y1="-2" x2="-15" y2="-6" stroke="#1A1917" strokeWidth="1.8" />
        <line x1="4" y1="6" x2="10" y2="14" stroke="#1A1917" strokeWidth="1.8" />
        <line x1="-4" y1="6" x2="-10" y2="14" stroke="#1A1917" strokeWidth="1.8" />
      </g>
    );
  }
  if (id === 'cupcake') {
    return (
      <g>
        {/* Fluted paper liner */}
        <path d="M-14 2 L-10 19 H10 L14 2 Z" fill="#D9A773" stroke="#1A1917" strokeWidth="2" strokeLinejoin="round" />
        <line x1="-6" y1="3" x2="-4" y2="18" stroke="#A67443" strokeWidth="1.4" />
        <line x1="0" y1="3" x2="0" y2="18" stroke="#A67443" strokeWidth="1.4" />
        <line x1="6" y1="3" x2="4" y2="18" stroke="#A67443" strokeWidth="1.4" />
        {/* Swirled frosting */}
        <path d="M-16 3 C-18 -8 -8 -16 0 -16 C8 -16 18 -8 16 3 C10 7 -10 7 -16 3 Z" fill="#F6C1CC" stroke="#1A1917" strokeWidth="2" />
        <path d="M-10 -6 C-6 -10 6 -10 10 -6" fill="none" stroke="#FFF0F3" strokeWidth="2.2" strokeLinecap="round" />
        {/* Sprinkles */}
        <circle cx="-7" cy="-1" r="1.6" fill="#D93829" />
        <circle cx="4" cy="-3" r="1.6" fill="#2F6B3B" />
        <circle cx="0" cy="2" r="1.6" fill="#F4C430" />
        {/* Candle & flame */}
        <rect x="-2" y="-26" width="4" height="12" rx="1" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1.4" />
        <ellipse cx="0" cy="-30" rx="3.4" ry="5" fill="#F4C430" stroke="#D93829" strokeWidth="1.1" />
      </g>
    );
  }
  if (id === 'flowers') {
    return (
      <g>
        {/* Stems */}
        <path d="M0 18 L-12 -14 M0 18 L2 -20 M0 18 L14 -12" stroke="#2F6B3B" strokeWidth="2.6" strokeLinecap="round" />
        {/* Kraft paper wrap cone */}
        <path d="M-11 -2 L12 -2 L4 22 L-4 22 Z" fill="#DFBE92" stroke="#1A1917" strokeWidth="2" />
        <path d="M-6 8 H6" stroke="#D93829" strokeWidth="2.8" strokeLinecap="round" />
        {/* Daisies */}
        {[[-12, -14], [2, -20], [14, -12]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x}, ${y})`}>
            <circle cx="0" cy="-5" r="3.6" fill="#FFFFFF" stroke="#1A1917" strokeWidth="1.2" />
            <circle cx="5" cy="0" r="3.6" fill="#FFFFFF" stroke="#1A1917" strokeWidth="1.2" />
            <circle cx="0" cy="5" r="3.6" fill="#FFFFFF" stroke="#1A1917" strokeWidth="1.2" />
            <circle cx="-5" cy="0" r="3.6" fill="#FFFFFF" stroke="#1A1917" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="3.4" fill="#F4C430" stroke="#1A1917" strokeWidth="1.1" />
          </g>
        ))}
      </g>
    );
  }
  if (id === 'cocoa') {
    return (
      <g>
        {/* Warm curling steam */}
        <path d="M-4 -16 Q-8 -22 -3 -28" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        <path d="M5 -16 Q9 -22 4 -29" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        {/* Handle */}
        <path d="M12 -3 C23 -3 23 11 12 11" fill="none" stroke="#1A1917" strokeWidth="2.6" />
        {/* Mug body */}
        <rect x="-13" y="-9" width="26" height="26" rx="4" fill="#D93829" stroke="#1A1917" strokeWidth="2.2" />
        <path d="M-12 3 H12" stroke="#F4C430" strokeWidth="2.4" />
        {/* Hot cocoa surface & marshmallows */}
        <ellipse cx="0" cy="-9" rx="12" ry="4" fill="#5B3624" stroke="#1A1917" strokeWidth="1.6" />
        <rect x="-7" y="-13" width="6" height="5" rx="1.5" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1" />
        <rect x="2" y="-13" width="6" height="5" rx="1.5" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1" />
      </g>
    );
  }
  if (id === 'woodstock') {
    return (
      <g>
        <path d="M-6 2 C-12 -14 2 -18 10 -8 C14 -2 10 10 -2 11 C-8 11 -10 8 -6 2 Z" fill="#F4C430" stroke="#1A1917" strokeWidth="2.1" />
        <path d="M10 -8 L20 -6 L11 -1" fill="#F4C430" stroke="#1A1917" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="4" cy="-8" r="1.6" fill="#1A1917" />
        <path d="M-2 -14 L-6 -22 M2 -15 L2 -23 M6 -13 L10 -20" stroke="#1A1917" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="-2" y1="11" x2="-4" y2="17" stroke="#1A1917" strokeWidth="1.8" />
        <line x1="4" y1="11" x2="6" y2="17" stroke="#1A1917" strokeWidth="1.8" />
      </g>
    );
  }
  return null;
}

/** Crisp preview icon for each draggable wardrobe card & floating ghost */
function WardrobeItemIcon({ slot, value }: { slot: SlotKey; value: string }) {
  if (value === 'none') {
    return (
      <svg viewBox="0 0 64 48" className="w-14 h-10 shrink-0">
        <circle cx="32" cy="24" r="15" fill="none" stroke="#5C5852" strokeWidth="2" strokeDasharray="4 4" />
        <line x1="21" y1="35" x2="43" y2="13" stroke="#D93829" strokeWidth="2.5" />
      </svg>
    );
  }
  if (slot === 'hat') {
    return (
      <svg viewBox="-60 -68 120 96" className="w-14 h-11 shrink-0">
        <HatArtwork id={value as HatId} />
      </svg>
    );
  }
  if (slot === 'eyewear') {
    return (
      <svg viewBox="-56 -22 92 44" className="w-14 h-10 shrink-0">
        <EyewearArtwork id={value as EyewearId} />
      </svg>
    );
  }
  if (slot === 'prop') {
    return (
      <svg viewBox="-32 -36 64 64" className="w-14 h-11 shrink-0">
        <PropArtwork id={value as PropId} />
      </svg>
    );
  }
  if (slot === 'scarf') {
    return (
      <svg viewBox="0 0 68 48" className="w-14 h-10 shrink-0">
        {value === 'ace-scarf' && (
          <g>
            <path d="M8 20 Q28 28 54 14 L56 26 Q28 38 10 30 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2" />
            <path d="M30 22 L46 38 L34 41 L22 25 Z" fill="#B62619" stroke="#1A1917" strokeWidth="1.8" />
          </g>
        )}
        {value === 'plaid' && (
          <g>
            <path d="M10 14 Q34 26 58 14 L58 26 Q34 38 10 26 Z" fill="#2F6B3B" stroke="#1A1917" strokeWidth="2" />
            <path d="M40 24 L46 42 L34 44 L30 26 Z" fill="#2F6B3B" stroke="#1A1917" strokeWidth="1.8" />
            <line x1="22" y1="18" x2="22" y2="29" stroke="#D93829" strokeWidth="2.4" />
            <line x1="38" y1="21" x2="38" y2="41" stroke="#D93829" strokeWidth="2.4" />
            <line x1="50" y1="16" x2="50" y2="27" stroke="#F4C430" strokeWidth="2" />
          </g>
        )}
        {value === 'bowtie' && (
          <g transform="translate(34, 24)">
            <path d="M0 0 C-14 -12 -24 -12 -24 0 C-24 12 -14 12 0 0 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2" />
            <path d="M0 0 C14 -12 24 -12 24 0 C24 12 14 12 0 0 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2" />
            <rect x="-5" y="-6" width="10" height="12" rx="3" fill="#B62619" stroke="#1A1917" strokeWidth="1.8" />
          </g>
        )}
        {value === 'bandana' && (
          <g>
            <path d="M12 12 Q34 18 56 12 L34 40 Z" fill="#C98A1C" stroke="#1A1917" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="28" cy="21" r="2.2" fill="#FFFDF7" />
            <circle cx="40" cy="21" r="2.2" fill="#FFFDF7" />
            <circle cx="34" cy="30" r="2.2" fill="#FFFDF7" />
          </g>
        )}
      </svg>
    );
  }
  // outfit mini icon
  return (
    <svg viewBox="0 0 68 52" className="w-14 h-11 shrink-0">
      {value === 'sweater' && (
        <g>
          <path d="M16 14 Q34 6 52 14 L58 26 L49 30 L47 44 H21 L19 30 L10 26 Z" fill="#2F6B3B" stroke="#1A1917" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 26 L27 20 L34 26 L41 20 L48 26" stroke="#F4C430" strokeWidth="2.4" fill="none" />
          <path d="M21 36 H47" stroke="#D93829" strokeWidth="3.5" />
        </g>
      )}
      {value === 'vest' && (
        <g>
          <path d="M20 10 Q34 4 48 10 L51 44 H17 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2" />
          <line x1="18" y1="22" x2="50" y2="22" stroke="#9B2117" strokeWidth="1.8" />
          <line x1="18" y1="33" x2="50" y2="33" stroke="#9B2117" strokeWidth="1.8" />
          <line x1="34" y1="8" x2="34" y2="44" stroke="#1A1917" strokeWidth="2" />
        </g>
      )}
      {value === 'varsity' && (
        <g>
          <path d="M16 14 Q34 8 52 14 L58 28 L49 30 L48 44 H20 L19 30 L10 28 Z" fill="#FFFDF7" stroke="#1A1917" strokeWidth="2" strokeLinejoin="round" />
          <rect x="20" y="12" width="28" height="32" rx="4" fill="#1F3B63" stroke="#1A1917" strokeWidth="1.8" />
          <text x="34" y="33" fontSize="14" fontWeight="bold" fill="#F4C430" textAnchor="middle">S</text>
        </g>
      )}
      {value === 'jersey' && (
        <g>
          <path d="M16 14 Q34 6 52 14 L58 26 L49 30 L47 44 H21 L19 30 L10 26 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2" strokeLinejoin="round" />
          <rect x="26" y="11" width="6" height="33" fill="#FFFDF7" />
          <rect x="38" y="11" width="6" height="33" fill="#FFFDF7" />
          <text x="34" y="34" fontSize="13" fontWeight="bold" fill="#1A1917" textAnchor="middle">10</text>
        </g>
      )}
      {value === 'cape' && (
        <g>
          <path d="M22 10 Q34 16 46 10 L56 44 Q34 48 12 44 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2" />
          <circle cx="34" cy="12" r="4" fill="#F4C430" stroke="#1A1917" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

function SnoopyStageSvg({
  outfit,
  pose,
  bounceKey,
  activeDropSlot,
}: {
  outfit: OutfitState;
  pose: PoseId;
  bounceKey: number;
  activeDropSlot: SlotKey | null;
}) {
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
    <svg
      viewBox="0 0 380 340"
      className="w-full h-full select-none"
      role="img"
      aria-label="Snoopy dressed up in your chosen outfit"
    >
      {/* Sky */}
      <rect x="0" y="0" width="380" height="340" fill={bg.sky} />

      {/* Backdrop Scenery */}
      {outfit.backdrop === 'party' && (
        <g>
          <path d="M0 24 Q190 72 380 24" stroke="#1A1917" strokeWidth="2" fill="none" />
          {[
            { x: 42, y: 31, c: '#D93829' },
            { x: 96, y: 40, c: '#F4C430' },
            { x: 156, y: 47, c: '#2F6B3B' },
            { x: 224, y: 47, c: '#D93829' },
            { x: 284, y: 40, c: '#F4C430' },
            { x: 338, y: 31, c: '#2F6B3B' },
          ].map((f, i) => (
            <path key={i} d={`M${f.x - 16} ${f.y} L${f.x + 16} ${f.y} L${f.x} ${f.y + 24} Z`} fill={f.c} stroke="#1A1917" strokeWidth="1.8" />
          ))}
          <circle cx="52" cy="112" r="19" fill="#D93829" stroke="#1A1917" strokeWidth="2" />
          <path d="M52 131 Q47 162 56 188" stroke="#1A1917" strokeWidth="1.4" fill="none" />
          <circle cx="330" cy="102" r="17" fill="#F4C430" stroke="#1A1917" strokeWidth="2" />
          <path d="M330 119 Q334 150 326 178" stroke="#1A1917" strokeWidth="1.4" fill="none" />
        </g>
      )}
      {outfit.backdrop === 'snow' && (
        <g>
          <path d="M56 184 L26 254 H86 Z" fill="#4E734A" stroke="#1A1917" strokeWidth="2" />
          <path d="M56 152 L30 212 H82 Z" fill="#5D8458" stroke="#1A1917" strokeWidth="2" />
          <circle cx="56" cy="148" r="5" fill="#F4C430" stroke="#1A1917" strokeWidth="1.5" />
          {[[42, 46], [112, 32], [258, 42], [322, 68], [298, 134], [90, 96], [344, 152]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={i % 2 === 0 ? 4.2 : 3} fill="#FFFFFF" stroke="#9EB2BF" strokeWidth="0.8" />
          ))}
        </g>
      )}
      {outfit.backdrop === 'meadow' && (
        <g>
          <circle cx="316" cy="64" r="28" fill="#F4C430" stroke="#1A1917" strokeWidth="2" />
          <ellipse cx="90" cy="62" rx="34" ry="15" fill="#FFFFFF" stroke="#1A1917" strokeWidth="1.6" />
          <ellipse cx="115" cy="54" rx="22" ry="12" fill="#FFFFFF" stroke="#1A1917" strokeWidth="1.6" />
        </g>
      )}
      {outfit.backdrop === 'sunset' && (
        <g>
          <circle cx="190" cy="196" r="80" fill="#F9DF9B" opacity="0.88" />
          <circle cx="72" cy="52" r="2.6" fill="#FFFDF7" />
          <circle cx="306" cy="48" r="3" fill="#FFFDF7" />
          <circle cx="268" cy="86" r="2.2" fill="#FFFDF7" />
        </g>
      )}

      {/* Ground */}
      <rect x="0" y="256" width="380" height="84" fill={bg.ground} />
      <line x1="0" y1="256" x2="380" y2="256" stroke="#1A1917" strokeWidth="2.4" />
      {outfit.backdrop === 'doghouse' && (
        <g stroke="#1A1917" strokeWidth="1.5" opacity="0.32">
          <line x1="0" y1="278" x2="380" y2="278" />
          <line x1="0" y1="300" x2="380" y2="300" />
          <line x1="0" y1="322" x2="380" y2="322" />
        </g>
      )}

      <ellipse cx="190" cy="285" rx="60" ry="10" fill="#1A1917" opacity="0.16" />

      {/* Snoopy + Tailored Fitted Wardrobe */}
      <g
        key={bounceKey}
        className={`origin-[190px_250px] transition-transform duration-300 ${poseClass}`}
      >
        {/* Hero Cape (flowing behind Snoopy) */}
        {outfit.outfit === 'cape' && (
          <path
            d="M168 172 C142 182 108 216 96 258 C134 268 176 264 206 250 L214 176 Z"
            fill="#D93829"
            stroke="#1A1917"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}

        {/* Flying Ace trailing scarf tail */}
        {outfit.scarf === 'ace-scarf' && (
          <path
            d="M168 170 C138 158 106 164 82 186 C108 198 138 196 164 186 Z"
            fill="#D93829"
            stroke="#1A1917"
            strokeWidth="2.2"
          />
        )}

        {/* Tail */}
        <path
          d="M158 232 C132 222 132 204 140 198 C148 206 154 218 164 226 Z"
          fill="#FFFDF7"
          stroke="#1A1917"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Paws / Feet */}
        <ellipse cx="174" cy="276" rx="21" ry="10.5" fill="#FFFDF7" stroke="#1A1917" strokeWidth="2.6" />
        <path d="M160 278 V272 M167 280 V273" stroke="#1A1917" strokeWidth="1.7" strokeLinecap="round" />
        <ellipse cx="209" cy="276" rx="23" ry="10.5" fill="#FFFDF7" stroke="#1A1917" strokeWidth="2.6" />
        <path d="M217 280 V273 M225 278 V272" stroke="#1A1917" strokeWidth="1.7" strokeLinecap="round" />

        {/* Back Arm */}
        <path
          d="M168 185 C144 196 142 220 150 226 C158 230 166 220 166 206"
          fill="#FFFDF7"
          stroke="#1A1917"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Sculpted Torso */}
        <path
          d="M165 174 C150 198 150 248 168 264 C180 274 202 274 214 264 C232 248 230 198 214 174 Z"
          fill="#FFFDF7"
          stroke="#1A1917"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Classic back spot */}
        <ellipse cx="163" cy="216" rx="8.5" ry="16" fill="#1A1917" />

        {/* Tailored Fitted Outfits Following Snoopy's Exact Torso Curve */}
        {outfit.outfit === 'sweater' && (
          <g>
            <path
              d="M164 174 C152 196 150 232 158 248 C176 256 204 256 222 248 C230 232 228 196 216 174 Z"
              fill="#2F6B3B"
              stroke="#1A1917"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Fair Isle Holiday Zigzag Bands */}
            <path d="M158 198 L168 188 L178 198 L188 188 L198 198 L208 188 L222 198" stroke="#F4C430" strokeWidth="3.2" fill="none" strokeLinejoin="round" />
            <path d="M155 216 L225 216" stroke="#D93829" strokeWidth="7" />
            <circle cx="170" cy="216" r="2.2" fill="#FFFDF7" />
            <circle cx="190" cy="216" r="2.2" fill="#FFFDF7" />
            <circle cx="210" cy="216" r="2.2" fill="#FFFDF7" />
            {/* Ribbed knit bottom hem */}
            <path d="M157 240 C176 248 204 248 223 240 L222 249 C204 256 176 256 158 249 Z" fill="#1F4A27" stroke="#1A1917" strokeWidth="2" />
          </g>
        )}

        {outfit.outfit === 'vest' && (
          <g>
            <path
              d="M163 173 C152 195 151 228 158 246 C176 254 204 254 222 246 C229 228 228 195 217 173 Z"
              fill="#D93829"
              stroke="#1A1917"
              strokeWidth="2.5"
            />
            {/* Quilted horizontal puffer baffles */}
            <path d="M158 196 Q190 202 222 196" fill="none" stroke="#9B2117" strokeWidth="2.2" />
            <path d="M155 215 Q190 221 225 215" fill="none" stroke="#9B2117" strokeWidth="2.2" />
            <path d="M156 234 Q190 240 224 234" fill="none" stroke="#9B2117" strokeWidth="2.2" />
            {/* Center zipper & pull */}
            <line x1="190" y1="176" x2="190" y2="249" stroke="#1A1917" strokeWidth="2.4" />
            <rect x="187" y="186" width="6" height="8" rx="1.5" fill="#F4C430" stroke="#1A1917" strokeWidth="1.2" />
          </g>
        )}

        {outfit.outfit === 'varsity' && (
          <g>
            <path
              d="M162 174 C150 198 150 232 158 248 C176 256 204 256 222 248 C230 232 228 198 216 174 Z"
              fill="#1E3A5F"
              stroke="#1A1917"
              strokeWidth="2.5"
            />
            {/* Snap buttons */}
            <circle cx="190" cy="192" r="2.6" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1.2" />
            <circle cx="190" cy="208" r="2.6" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1.2" />
            <circle cx="190" cy="224" r="2.6" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1.2" />
            {/* Gold Varsity S crest */}
            <text x="172" y="216" fontSize="16" fontWeight="bold" fontFamily="serif" fill="#F4C430" stroke="#1A1917" strokeWidth="0.6">
              S
            </text>
            {/* Striped varsity bottom band */}
            <path d="M157 240 C176 248 204 248 223 240 L222 249 C204 256 176 256 158 249 Z" fill="#FFFDF7" stroke="#1A1917" strokeWidth="2" />
            <path d="M158 244 C176 252 204 252 222 244" stroke="#D93829" strokeWidth="2.4" fill="none" />
          </g>
        )}

        {outfit.outfit === 'jersey' && (
          <g>
            <path
              d="M164 174 C152 196 150 232 158 248 C176 256 204 256 222 248 C230 232 228 196 216 174 Z"
              fill="#D93829"
              stroke="#1A1917"
              strokeWidth="2.4"
            />
            {/* Vertical white kit stripes */}
            <rect x="173" y="176" width="8" height="75" fill="#FFFDF7" opacity="0.92" />
            <rect x="199" y="176" width="8" height="75" fill="#FFFDF7" opacity="0.92" />
            <rect x="176" y="198" width="28" height="24" rx="4" fill="#FFFDF7" stroke="#1A1917" strokeWidth="1.4" />
            <text x="190" y="216" fontSize="16" fontWeight="bold" fontFamily="monospace" fill="#1A1917" textAnchor="middle">
              10
            </text>
          </g>
        )}

        {/* Front Arm (with matching sleeve cue & paw positioned cleanly to hold props!) */}
        <path
          d={
            pose === 'dance' || outfit.prop !== 'none'
              ? 'M216 186 C236 182 252 188 254 204 C254 214 240 218 220 206'
              : 'M216 186 C240 198 242 222 232 228 C222 232 216 218 218 206'
          }
          fill={outfit.outfit === 'varsity' ? '#FFFDF7' : '#FFFDF7'}
          stroke="#1A1917"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Red Collar */}
        <rect x="163" y="168" width="54" height="11" rx="5.5" fill="#D93829" stroke="#1A1917" strokeWidth="2.4" />
        <circle cx="192" cy="181" r="4.2" fill="#F4C430" stroke="#1A1917" strokeWidth="1.8" />

        {/* Fitted Neckwear */}
        {outfit.scarf === 'ace-scarf' && (
          <path d="M162 167 Q190 182 218 167 L220 182 Q190 196 160 182 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2.2" />
        )}
        {outfit.scarf === 'plaid' && (
          <g>
            <path d="M160 166 Q190 180 220 166 L221 182 Q190 196 159 182 Z" fill="#2F6B3B" stroke="#1A1917" strokeWidth="2.2" />
            <path d="M198 182 L209 224 L193 227 L186 185 Z" fill="#2F6B3B" stroke="#1A1917" strokeWidth="2" />
            <line x1="173" y1="170" x2="173" y2="185" stroke="#D93829" strokeWidth="2.6" />
            <line x1="195" y1="175" x2="195" y2="225" stroke="#D93829" strokeWidth="2.6" />
            <line x1="210" y1="170" x2="210" y2="184" stroke="#F4C430" strokeWidth="2.2" />
            {/* Fringe */}
            <path d="M194 226 L193 233 M201 226 L201 233 M207 224 L208 231" stroke="#FFFDF7" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        {outfit.scarf === 'bowtie' && (
          <g transform="translate(192, 178)">
            <path d="M0 0 C-14 -12 -22 -12 -22 0 C-22 12 -14 12 0 0 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2.2" />
            <path d="M0 0 C14 -12 22 -12 22 0 C22 12 14 12 0 0 Z" fill="#D93829" stroke="#1A1917" strokeWidth="2.2" />
            <rect x="-5" y="-6" width="10" height="12" rx="3" fill="#F4C430" stroke="#1A1917" strokeWidth="2" />
          </g>
        )}
        {outfit.scarf === 'bandana' && (
          <g>
            <path d="M160 170 Q190 180 220 170 L192 210 Z" fill="#C98A1C" stroke="#1A1917" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="182" cy="183" r="2.6" fill="#FFFDF7" />
            <circle cx="201" cy="183" r="2.6" fill="#FFFDF7" />
            <circle cx="192" cy="196" r="2.6" fill="#FFFDF7" />
          </g>
        )}
        {outfit.outfit === 'cape' && (
          <circle cx="192" cy="176" r="6" fill="#F4C430" stroke="#1A1917" strokeWidth="2" />
        )}

        {/* Classic Expressive Snoopy Head */}
        <path
          d="M150 132 C142 96 176 74 206 86 C220 92 232 106 250 110 C272 114 276 138 258 152 C240 166 212 170 184 166 C164 162 154 150 150 132 Z"
          fill="#FFFDF7"
          stroke="#1A1917"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Floppy Black Ear */}
        <path
          d="M158 106 C142 118 134 150 144 166 C152 176 168 170 170 146 C171 128 166 112 158 106 Z"
          fill="#1A1917"
        />
        {/* Glossy Round Nose */}
        <ellipse cx="264" cy="122" rx="10" ry="8" fill="#1A1917" />
        <ellipse cx="261" cy="119" rx="3" ry="2" fill="#FFFFFF" opacity="0.7" />
        {/* Warm Smile */}
        <path d="M214 148 Q232 159 253 146" fill="none" stroke="#1A1917" strokeWidth="2.4" strokeLinecap="round" />

        {/* Eyes & Eyewear */}
        {outfit.eyewear === 'none' ? (
          <g>
            <ellipse cx="206" cy="116" rx="4.2" ry="6.2" fill="#1A1917" />
            <ellipse cx="220" cy="115" rx="3.4" ry="5.4" fill="#1A1917" />
            <path d="M200 105 Q206 100 212 104" fill="none" stroke="#1A1917" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : (
          <g transform="translate(216, 117)">
            <EyewearArtwork id={outfit.eyewear} />
          </g>
        )}

        {/* Fitted Hats Hugging Snoopy's Head */}
        {outfit.hat !== 'none' && (
          <g transform={outfit.hat === 'cone' ? 'translate(188, 88) rotate(-10)' : outfit.hat === 'crown' ? 'translate(190, 84) rotate(-8)' : 'translate(188, 88)'}>
            <HatArtwork id={outfit.hat} />
          </g>
        )}

        {/* Held Prop Positioned Right on Snoopy's Front Paw */}
        {outfit.prop !== 'none' && (
          <g transform="translate(260, 204)">
            <PropArtwork id={outfit.prop} />
          </g>
        )}
      </g>

      {/* Subtle Glowing Drop Ring When Dragging an Item */}
      {activeDropSlot === 'hat' && (
        <ellipse cx="190" cy="82" rx="60" ry="34" fill="#F4C430" fillOpacity="0.18" stroke="#D93829" strokeWidth="2.5" strokeDasharray="6 5" />
      )}
      {activeDropSlot === 'eyewear' && (
        <ellipse cx="215" cy="116" rx="42" ry="20" fill="#F4C430" fillOpacity="0.18" stroke="#D93829" strokeWidth="2.5" strokeDasharray="6 5" />
      )}
      {activeDropSlot === 'scarf' && (
        <ellipse cx="192" cy="176" rx="50" ry="22" fill="#F4C430" fillOpacity="0.18" stroke="#D93829" strokeWidth="2.5" strokeDasharray="6 5" />
      )}
      {activeDropSlot === 'outfit' && (
        <ellipse cx="190" cy="220" rx="52" ry="48" fill="#F4C430" fillOpacity="0.18" stroke="#D93829" strokeWidth="2.5" strokeDasharray="6 5" />
      )}
      {activeDropSlot === 'prop' && (
        <circle cx="260" cy="204" r="34" fill="#F4C430" fillOpacity="0.18" stroke="#D93829" strokeWidth="2.5" strokeDasharray="6 5" />
      )}
    </svg>
  );
}

export function SnoopyDressUpScene({
  honoreeName,
  onBack,
  onCelebrate,
}: SnoopyDressUpSceneProps) {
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

  // Zero-lag 60fps window drag listeners (registered ONCE per drag, NOT on every pixel!)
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
      backdrop: 'meadow',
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
            className="inline-flex items-center gap-2 font-hand text-xl text-[#1A1917] hover:text-[#D93829] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Neighbourhood</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex border-2 border-[#1A1917] bg-white shadow-[2px_2px_0px_#1A1917] overflow-hidden">
              <button
                type="button"
                onClick={() => setStudioMode('outfits')}
                className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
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
                className={`px-3.5 py-1.5 text-xs font-semibold border-l-2 border-[#1A1917] cursor-pointer transition-colors ${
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
          {/* Left: Dressing Stage Drop Zone */}
          <section className="lg:col-span-7 comic-panel bg-[#FFFDF7] p-4 sm:p-5 flex flex-col gap-4">
            <div
              ref={stageRef}
              className={`aspect-[38/34] w-full border-2 overflow-hidden bg-[#D9E6EE] relative transition-all ${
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
              />
              {activeDrag && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#FFFDF7]/95 border-2 border-[#1A1917] px-3 py-1 text-xs font-mono font-bold shadow-[2px_2px_0px_#1A1917] pointer-events-none">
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
                className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pose: {pose === 'dance' ? 'Dance!' : pose === 'cool' ? 'Cool' : pose === 'hero' ? 'Hero' : 'Normal'}</span>
              </button>
              <button
                type="button"
                onClick={handleRandomize}
                className="comic-btn-secondary px-3.5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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
                className="comic-btn-secondary px-3.5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Snap Polaroid</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="comic-btn-secondary px-3 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </section>

          {/* Right: Smooth Drag-and-Wear Wardrobe Closet */}
          <aside className="lg:col-span-5 flex flex-col gap-5">
            <section className="comic-panel bg-[#FAF7F0] p-4 sm:p-5 flex flex-col gap-4">
              <p className="text-xs font-mono text-[#5C5852]">
                Drag any piece directly onto Snoopy — or click it to wear right away.
              </p>

              <div className="grid grid-cols-3 gap-1.5">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-2 py-2 text-xs font-semibold border-[1.5px] border-[#1A1917] cursor-pointer transition-colors ${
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
                            ? 'bg-[#FFF8DF] border-[#D93829] shadow-[3px_3px_0px_#D93829]'
                            : 'bg-white border-[#1A1917] shadow-[2px_2px_0px_#1A1917] hover:-translate-y-0.5'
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
                      className={`px-3 py-3 text-left text-xs font-semibold border-2 cursor-pointer inline-flex items-center gap-2 transition-all ${
                        outfit.backdrop === item.id
                          ? 'bg-[#1A1917] text-white border-[#1A1917] shadow-[2px_2px_0px_#D93829]'
                          : 'bg-white text-[#1A1917] border-[#1A1917] hover:bg-[#FFF8DF]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-[#1A1917] shrink-0"
                        style={{ backgroundColor: item.sky }}
                      />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Saved Wardrobe */}
            <section className="comic-panel bg-[#FFFDF7] p-4 sm:p-5 flex flex-col gap-3">
              <p className="text-xs font-mono uppercase tracking-wider text-[#D93829] font-semibold">
                Saved Wardrobe ({savedLooks.length}/8)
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
                  className="comic-btn-primary px-3 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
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
                        className="font-hand text-lg text-[#1A1917] hover:text-[#D93829] text-left flex-1 cursor-pointer"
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

        {/* GPU-accelerated floating drag preview (zero React re-renders during drag!) */}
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
                  <div className="border-2 border-[#1A1917] overflow-hidden aspect-[10/9] relative">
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
                  <div className="border-2 border-[#1A1917] overflow-hidden aspect-[38/34]">
                    <SnoopyStageSvg
                      outfit={outfit}
                      pose={pose}
                      bounceKey={bounceKey}
                      activeDropSlot={null}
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
