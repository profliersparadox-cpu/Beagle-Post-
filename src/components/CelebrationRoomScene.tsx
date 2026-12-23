import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { COMIC_ASSETS } from '../types';
import {
  playCandleBlow,
  playPaperRustle,
  playPartyPop,
} from '../utils/soundFx';
import { SnoopySketchSmall, WoodstockFlutter } from './PeanutsDrawings';

interface CelebrationRoomSceneProps {
  honoreeName: string;
  onBack: () => void;
  onCelebrate: () => void;
  onDiscoverSecret: (id: string) => void;
}

type HatStyle = 'cone' | 'crown' | 'beanie' | 'aviator';
type CakeFlavor = 'vanilla' | 'chocolate' | 'strawberry';

interface SavedWish {
  id: string;
  text: string;
  dateLabel: string;
}

const WISHES_KEY = 'beagle_post_birthday_wishes_v1';

const HAT_OPTIONS: Array<{
  id: HatStyle;
  label: string;
  accent: string;
  quip: string;
}> = [
  {
    id: 'cone',
    label: 'Party Cone',
    accent: '#D93829',
    quip: 'Classic red-and-yellow stripes—officially certified for December 25th shenanigans!',
  },
  {
    id: 'crown',
    label: 'Birthday Crown',
    accent: '#C98A1C',
    quip: 'Make way! Royalty has entered the living room (and demands the corner slice).',
  },
  {
    id: 'beanie',
    label: 'Winter Beanie',
    accent: '#2F6B3B',
    quip: 'Warm ears, cold cocoa weather, and peak blanket-burrito vibes.',
  },
  {
    id: 'aviator',
    label: 'Flying Ace Cap',
    accent: '#6B4A2F',
    quip: 'Contact! Off to deliver a whole cargo plane of forehead kisses and giggles.',
  },
];

const FLAVOR_STYLES: Record<
  CakeFlavor,
  {
    label: string;
    frosting: string;
    filling: string;
    sponge: string;
    chip: string;
  }
> = {
  vanilla: {
    label: 'Vanilla Confetti',
    frosting: '#FFFDF7',
    filling: '#F4C430',
    sponge: '#F0D59E',
    chip: '#FAF7F0',
  },
  chocolate: {
    label: 'Chocolate Fudge',
    frosting: '#5C3A28',
    filling: '#D93829',
    sponge: '#8D5B3E',
    chip: '#5C3A28',
  },
  strawberry: {
    label: 'Strawberry Cream',
    frosting: '#F5C6CE',
    filling: '#D93829',
    sponge: '#F4D8AE',
    chip: '#F5C6CE',
  },
};

const PARTY_BALLOONS = [
  { id: 'b1', left: '12%', top: '26%', color: '#D93829', note: 'Certified cutest smile in town!' },
  { id: 'b2', left: '24%', top: '18%', color: '#F4C430', note: 'December 25th hall-of-famer!' },
  { id: 'b3', left: '84%', top: '22%', color: '#2F6B3B', note: 'Best living-room dance partner!' },
  { id: 'b4', left: '72%', top: '32%', color: '#E58A3C', note: 'Forever my favourite human!' },
];

const BIRTHDAY_GIFTS = [
  {
    id: 'gift_1',
    ribbon: '#D93829',
    box: '#FFF8DF',
    label: 'Open First',
    from: 'From Penguin',
    title: 'The Official Birthday Decree',
    body: "By order of the Beagle Post, December 25th officially entitles you to:\n\n• Cake before breakfast (or straight after dinner—both are encouraged)\n• Zero boring chores for the entire day\n• Unlimited extra babying, hugs, and proud cheering in your corner.",
  },
  {
    id: 'gift_2',
    ribbon: '#C98A1C',
    box: '#E6EFE4',
    label: 'Save-For-Later Coupon',
    from: 'From Yoda',
    title: 'One Very Serious Voucher Book',
    body: "Good for whenever you want to cash it in:\n\n• One cali b comfort-food run with zero debate\n• One slow dance right in the middle of the living room\n• Movie-night veto power (no sighing allowed) + unlimited forehead kisses.",
  },
  {
    id: 'gift_3',
    ribbon: '#2F6B3B',
    box: '#FAF0EC',
    label: 'With All My Heart',
    from: 'From Your baby',
    title: 'Why I Celebrate You',
    body: "You make ordinary Tuesdays feel bright, loud laughs feel effortless, and hard days feel softer just by being beside me. I'm ridiculously grateful that December 25th brought you into the world—and somehow right into my arms.\n\nP.S. I love you more than extra frosting.",
  },
];

function loadSavedWishes(): SavedWish[] {
  try {
    const raw = window.localStorage.getItem(WISHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWishes(list: SavedWish[]): void {
  try {
    window.localStorage.setItem(WISHES_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

function SnoopyHatArt({ hat }: { hat: HatStyle }) {
  return (
    <svg viewBox="0 0 180 180" fill="none" className="w-40 h-40 sm:w-44 sm:h-44 mx-auto">
      {/* Hat sits directly on top of Snoopy's head */}
      {hat === 'cone' && (
        <g>
          <path
            d="M58 64 L88 12 L118 64 Z"
            fill="#F4C430"
            stroke="#1A1917"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M68 48 L108 48" stroke="#D93829" strokeWidth="7" />
          <path d="M77 32 L99 32" stroke="#D93829" strokeWidth="6" />
          <path
            d="M58 64 L88 12 L118 64 Z"
            fill="none"
            stroke="#1A1917"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="88" cy="11" r="7" fill="#D93829" stroke="#1A1917" strokeWidth="2.4" />
        </g>
      )}
      {hat === 'crown' && (
        <g>
          <path
            d="M54 62 L52 28 L72 44 L88 20 L104 44 L124 28 L122 62 Z"
            fill="#F4C430"
            stroke="#1A1917"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="88" cy="49" r="4" fill="#D93829" stroke="#1A1917" strokeWidth="1.6" />
          <circle cx="68" cy="51" r="3" fill="#2F6B3B" stroke="#1A1917" strokeWidth="1.4" />
          <circle cx="108" cy="51" r="3" fill="#2F6B3B" stroke="#1A1917" strokeWidth="1.4" />
        </g>
      )}
      {hat === 'beanie' && (
        <g>
          <path
            d="M54 60 C54 28 70 18 88 18 C106 18 122 28 122 60 Z"
            fill="#2F6B3B"
            stroke="#1A1917"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <rect
            x="50"
            y="50"
            width="76"
            height="16"
            rx="7"
            fill="#FAF7F0"
            stroke="#1A1917"
            strokeWidth="2.6"
          />
          <path d="M64 52 V64 M80 52 V64 M96 52 V64 M112 52 V64" stroke="#1A1917" strokeWidth="1.4" opacity="0.4" />
          <circle cx="88" cy="14" r="8" fill="#FAF7F0" stroke="#1A1917" strokeWidth="2.5" />
        </g>
      )}
      {hat === 'aviator' && (
        <g>
          <path
            d="M52 68 C52 34 68 22 88 22 C108 22 124 34 124 68 L112 72 L64 72 Z"
            fill="#8D6442"
            stroke="#1A1917"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <rect x="60" y="38" width="22" height="14" rx="6" fill="#E8F1F5" stroke="#1A1917" strokeWidth="2.4" />
          <rect x="94" y="38" width="22" height="14" rx="6" fill="#E8F1F5" stroke="#1A1917" strokeWidth="2.4" />
          <path d="M82 45 H94" stroke="#1A1917" strokeWidth="2.6" />
          <path d="M52 54 L60 45 M124 54 L116 45" stroke="#1A1917" strokeWidth="2" />
        </g>
      )}

      {/* Classic Snoopy Head */}
      <path
        d="M48 92 C48 64 70 52 94 55 C118 58 138 72 140 90 C142 104 132 114 114 118 C102 121 98 132 90 140 C78 150 56 144 48 128 C42 116 48 104 48 92 Z"
        fill="#FFFFFF"
        stroke="#1A1917"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Black floppy ear */}
      <path
        d="M56 84 C40 92 34 116 42 132 C48 140 60 138 64 126 C68 112 64 90 56 84 Z"
        fill="#1A1917"
      />
      {/* Nose */}
      <ellipse cx="140" cy="86" rx="9" ry="6.8" fill="#1A1917" />
      {/* Joyful smiling eyes */}
      <path
        d="M84 79 C88 74 94 74 98 79"
        stroke="#1A1917"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Big warm grin */}
      <path
        d="M90 105 C102 110 116 106 124 98"
        stroke="#1A1917"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Doghouse red collar */}
      <path
        d="M60 141 C72 148 84 148 95 140"
        stroke="#D93829"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M60 141 C72 148 84 148 95 140"
        stroke="#1A1917"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.3"
      />
    </svg>
  );
}

export function CelebrationRoomScene({
  honoreeName,
  onBack,
  onCelebrate,
  onDiscoverSecret,
}: CelebrationRoomSceneProps) {
  const [litCandles, setLitCandles] = useState<boolean[]>(() =>
    Array.from({ length: 8 }, () => true)
  );
  const [cakeFlavor, setCakeFlavor] = useState<CakeFlavor>('vanilla');
  const [selectedHat, setSelectedHat] = useState<HatStyle>('cone');
  const [poppedBalloons, setPoppedBalloons] = useState<string[]>([]);
  const [balloonNote, setBalloonNote] = useState<string | null>(null);
  const [unwrappedIds, setUnwrappedIds] = useState<string[]>([]);
  const [wishDraft, setWishDraft] = useState('');
  const [savedWishes, setSavedWishes] = useState<SavedWish[]>(() => loadSavedWishes());
  const [wishSavedMsg, setWishSavedMsg] = useState(false);
  const [frameTaps, setFrameTaps] = useState(0);
  const [smokeTick, setSmokeTick] = useState(0);

  const allBlownOut = litCandles.every((c) => !c);
  const activeFlavor = FLAVOR_STYLES[cakeFlavor];
  const activeHat = HAT_OPTIONS.find((h) => h.id === selectedHat) ?? HAT_OPTIONS[0];
  const cleanName = honoreeName.trim();
  const hasName = cleanName.length > 0 && cleanName.toLowerCase() !== 'you';

  useEffect(() => {
    if (allBlownOut) {
      setSmokeTick((t) => t + 1);
    }
  }, [allBlownOut]);

  const handleToggleCandle = (idx: number) => {
    setLitCandles((prev) => {
      if (!prev[idx]) return prev;
      const next = [...prev];
      next[idx] = false;
      playCandleBlow();
      if (next.every((c) => !c)) {
        window.setTimeout(() => onCelebrate(), 180);
      }
      return next;
    });
  };

  const handleBlowAll = () => {
    if (allBlownOut) return;
    playCandleBlow();
    setLitCandles(Array.from({ length: 8 }, () => false));
    window.setTimeout(() => onCelebrate(), 220);
  };

  const handleRelightAll = () => {
    playPaperRustle();
    setLitCandles(Array.from({ length: 8 }, () => true));
    setWishSavedMsg(false);
  };

  const handlePopBalloon = (id: string, note: string) => {
    playPartyPop();
    setPoppedBalloons((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setBalloonNote(note);
  };

  const handleUnwrapGift = (id: string) => {
    if (unwrappedIds.includes(id)) return;
    playPartyPop();
    setUnwrappedIds((prev) => [...prev, id]);
    onCelebrate();
  };

  const handleFrameSecretTap = () => {
    playPaperRustle();
    const next = frameTaps + 1;
    setFrameTaps(next);
    if (next >= 3) {
      setFrameTaps(0);
      onDiscoverSecret('secret_party_hat');
    }
  };

  const handleSaveWish = (e: FormEvent) => {
    e.preventDefault();
    const clean = wishDraft.trim().slice(0, 280);
    if (!clean) return;
    const newWish: SavedWish = {
      id: `wish_${Date.now()}`,
      text: clean,
      dateLabel: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    const next = [newWish, ...savedWishes].slice(0, 12);
    setSavedWishes(next);
    saveWishes(next);
    setWishDraft('');
    setWishSavedMsg(true);
    playPartyPop();
    onCelebrate();
  };

  const litCount = litCandles.filter(Boolean).length;

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1A1917] pb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-hand text-xl text-[#1A1917] hover:text-[#D93829] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Neighbourhood</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
              The Celebration Room
            </h1>
            <button
              type="button"
              onClick={() => {
                onCelebrate();
              }}
              className="comic-btn-secondary px-3.5 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Throw Confetti!</span>
            </button>
          </div>
        </div>

        {/* Illustrated Party Room Hero Banner with Poppable Balloons + Hidden Fireplace Portrait */}
        <section className="comic-panel bg-[#FAF7F0] p-3 sm:p-4 flex flex-col gap-3">
          <div className="relative w-full aspect-[16/9] max-h-[420px] border-2 border-[#1A1917] overflow-hidden bg-[#F7F1E2]">
            <img
              src={COMIC_ASSETS.peanutsPartyRoom}
              alt="Snoopy and Woodstock wearing party hats dancing in a decorated birthday living room with bunting, balloons, cake, and gifts"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />

            {/* Subtle concealed bonus secret on the framed portrait above the fireplace */}
            <button
              type="button"
              onClick={handleFrameSecretTap}
              aria-label="Framed portrait above the fireplace"
              className="absolute left-[5%] top-[8%] w-[11%] h-[19%] cursor-pointer hover:ring-2 hover:ring-[#F4C430]/70 transition-all z-20"
            />

            {/* Poppable Floating Balloons */}
            {PARTY_BALLOONS.map((balloon) => {
              const popped = poppedBalloons.includes(balloon.id);
              if (popped) return null;
              return (
                <button
                  key={balloon.id}
                  type="button"
                  onClick={() => handlePopBalloon(balloon.id, balloon.note)}
                  aria-label="Pop birthday balloon"
                  style={{ left: balloon.left, top: balloon.top }}
                  className="-translate-x-1/2 -translate-y-1/2 absolute animate-gentle-bob cursor-pointer hover:scale-115 transition-transform z-20"
                >
                  <svg viewBox="0 0 36 52" className="w-8 h-11 sm:w-10 sm:h-14 drop-shadow-[2px_2px_0px_rgba(26,25,23,0.45)]">
                    <ellipse
                      cx="18"
                      cy="17"
                      rx="13"
                      ry="15"
                      fill={balloon.color}
                      stroke="#1A1917"
                      strokeWidth="2.2"
                    />
                    <ellipse cx="13" cy="11" rx="3" ry="5" fill="#FFFFFF" opacity="0.45" />
                    <path d="M16 32 L20 32 L18 35 Z" fill={balloon.color} stroke="#1A1917" strokeWidth="1.6" />
                    <path d="M18 35 Q14 42 19 49" fill="none" stroke="#1A1917" strokeWidth="1.6" />
                  </svg>
                </button>
              );
            })}

            {balloonNote && (
              <div
                key={balloonNote}
                className="absolute bottom-3 left-3 max-w-xs bg-[#FFFDF7]/95 border-2 border-[#1A1917] px-3.5 py-2 shadow-[3px_3px_0px_#1A1917] animate-bubble-pop z-30"
              >
                <p className="font-hand text-lg text-[#1A1917] leading-snug">
                  Pop! “{balloonNote}”
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="font-hand text-lg sm:text-xl text-[#1A1917]">
              {hasName ? `Happy December 25th Birthday, ${cleanName}!` : 'Happy December 25th Birthday!'} Pop a balloon, pick Snoopy’s hat, and make a wish.
            </p>
            {poppedBalloons.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  playPaperRustle();
                  setPoppedBalloons([]);
                  setBalloonNote(null);
                }}
                className="text-xs font-mono text-[#5C5852] hover:text-[#D93829] underline underline-offset-4 cursor-pointer"
              >
                Refill balloons ({PARTY_BALLOONS.length - poppedBalloons.length} left)
              </button>
            )}
          </div>
        </section>

        {/* Main Celebration Grid: Interactive Birthday Cake + Party Hat Dress-Up */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive 8-Candle Birthday Cake & Wish Jar */}
          <section className="lg:col-span-7 comic-panel bg-[#FFFDF7] p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1A1917]/20 pb-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
                  Birthday Candles for December 25th
                </p>
                <h2 className="font-display text-2xl font-bold text-[#1A1917] mt-0.5">
                  Blow Out the Birthday Cake
                </h2>
              </div>
              <span className="text-xs font-mono text-[#5C5852] tabular-nums">
                {allBlownOut ? 'Wish time!' : `${litCount} of 8 lit`}
              </span>
            </div>

            {/* Hand-Inked Interactive Birthday Cake SVG */}
            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative w-full max-w-md">
                <svg viewBox="0 0 360 220" className="w-full h-auto" fill="none">
                  {/* Soft ambient golden glow behind lit candles */}
                  {litCount > 0 && (
                    <ellipse
                      cx="180"
                      cy="72"
                      rx={85 + litCount * 6}
                      ry={36}
                      fill="#F4C430"
                      opacity={0.14 + litCount * 0.015}
                    />
                  )}

                  {/* Cake Plate */}
                  <ellipse
                    cx="180"
                    cy="192"
                    rx="132"
                    ry="18"
                    fill="#FAF7F0"
                    stroke="#1A1917"
                    strokeWidth="2.6"
                  />
                  <ellipse
                    cx="180"
                    cy="187"
                    rx="118"
                    ry="12"
                    fill="#FFFFFF"
                    stroke="#1A1917"
                    strokeWidth="1.5"
                    opacity="0.6"
                  />

                  {/* Bottom Cake Layer */}
                  <path
                    d="M78 136 H282 V180 C282 190 236 196 180 196 C124 196 78 190 78 180 Z"
                    fill={activeFlavor.sponge}
                    stroke="#1A1917"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  {/* Middle Filling Stripe */}
                  <path
                    d="M78 158 Q130 166 180 162 T282 158 V168 Q230 176 180 172 T78 168 Z"
                    fill={activeFlavor.filling}
                    stroke="#1A1917"
                    strokeWidth="1.6"
                  />
                  {/* Top Cake Frosting Cap + Scalloped Drips */}
                  <path
                    d="M74 128 C74 114 122 108 180 108 C238 108 286 114 286 128 V142 C276 150 264 148 256 140 C248 154 234 152 224 140 C212 152 198 154 188 140 C176 154 162 152 152 140 C140 152 126 152 116 140 C104 150 90 150 74 142 Z"
                    fill={activeFlavor.frosting}
                    stroke="#1A1917"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  {/* Hand-drawn Sprinkles */}
                  {[
                    [112, 126, '#D93829'],
                    [138, 120, '#F4C430'],
                    [165, 130, '#2F6B3B'],
                    [196, 122, '#D93829'],
                    [224, 128, '#F4C430'],
                    [248, 122, '#2F6B3B'],
                    [150, 134, '#E58A3C'],
                    [210, 133, '#E58A3C'],
                  ].map(([cx, cy, color], i) => (
                    <rect
                      key={i}
                      x={Number(cx) - 4}
                      y={Number(cy) - 2}
                      width="8"
                      height="3.5"
                      rx="1.5"
                      fill={String(color)}
                      stroke="#1A1917"
                      strokeWidth="0.9"
                      transform={`rotate(${i % 2 === 0 ? -18 : 22} ${cx} ${cy})`}
                    />
                  ))}

                  {/* 8 Clickable Striped Birthday Candles */}
                  {litCandles.map((isLit, i) => {
                    const cx = 104 + i * 21.5;
                    const cy = 114 - (i === 0 || i === 7 ? 0 : i === 3 || i === 4 ? 4 : 2);
                    const candleColor =
                      i % 3 === 0 ? '#D93829' : i % 3 === 1 ? '#F4C430' : '#2F6B3B';
                    return (
                      <g
                        key={i}
                        onClick={() => handleToggleCandle(i)}
                        style={{ cursor: isLit ? 'pointer' : 'default' }}
                      >
                        {/* Hit target */}
                        <rect x={cx - 9} y={cy - 54} width="18" height="58" fill="transparent" />
                        {/* Candle body */}
                        <rect
                          x={cx - 4.5}
                          y={cy - 34}
                          width="9"
                          height="34"
                          rx="2"
                          fill="#FAF7F0"
                          stroke="#1A1917"
                          strokeWidth="2"
                        />
                        <path
                          d={`M${cx - 4} ${cy - 24} L${cx + 4} ${cy - 19} M${cx - 4} ${cy - 12} L${cx + 4} ${cy - 7}`}
                          stroke={candleColor}
                          strokeWidth="3"
                        />
                        {/* Wick */}
                        <line
                          x1={cx}
                          y1={cy - 34}
                          x2={cx}
                          y2={cy - 40}
                          stroke="#1A1917"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        {/* Flickering Flame OR Rising Smoke Curl */}
                        {isLit ? (
                          <g className="animate-pulse">
                            <path
                              d={`M${cx} ${cy - 58} C${cx + 7} ${cy - 48} ${cx + 6} ${cy - 39} ${cx} ${cy - 39} C${cx - 6} ${cy - 39} ${cx - 7} ${cy - 48} ${cx} ${cy - 58} Z`}
                              fill="#F4C430"
                              stroke="#1A1917"
                              strokeWidth="1.5"
                            />
                            <ellipse cx={cx} cy={cy - 44} rx="2.2" ry="4" fill="#FFFDF7" />
                          </g>
                        ) : (
                          <path
                            key={smokeTick}
                            d={`M${cx} ${cy - 42} Q${cx - 5} ${cy - 52} ${cx + 2} ${cy - 62} T${cx - 1} ${cy - 76}`}
                            stroke="#5C5852"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            opacity="0.45"
                            className="animate-zzz-rise"
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>
                <p className="text-center text-xs font-mono text-[#5C5852] mt-1">
                  {allBlownOut
                    ? 'Every candle is out—make your birthday wish below!'
                    : 'Tap individual flames or press “Blow Out Candles”'}
                </p>
              </div>
            </div>

            {/* Flavor Picker & Candle Actions */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {(Object.keys(FLAVOR_STYLES) as CakeFlavor[]).map((key) => {
                  const info = FLAVOR_STYLES[key];
                  const active = key === cakeFlavor;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        playPaperRustle();
                        setCakeFlavor(key);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold border border-[#1A1917] inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#1A1917] text-white'
                          : 'bg-[#FAF7F0] text-[#1A1917] hover:bg-[#F2ECE1]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[#1A1917]"
                        style={{ backgroundColor: info.chip }}
                      />
                      <span>{info.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {!allBlownOut ? (
                  <button
                    type="button"
                    onClick={handleBlowAll}
                    className="comic-btn-primary px-6 py-2.5 rounded text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Blow Out Candles</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRelightAll}
                    className="comic-btn-secondary px-5 py-2.5 rounded text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Relight Candles</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onCelebrate}
                  className="comic-btn-secondary px-4 py-2.5 rounded text-sm font-semibold cursor-pointer"
                >
                  Toss Confetti
                </button>
              </div>
            </div>

            {/* Birthday Wish Jar */}
            <div className="border-t-2 border-dashed border-[#1A1917]/25 pt-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-hand text-2xl text-[#D93829]">
                  The Birthday Wish Jar
                </h3>
                <span className="text-[11px] font-mono text-[#5C5852]">
                  Saved privately here
                </span>
              </div>

              <form onSubmit={handleSaveWish} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  maxLength={280}
                  value={wishDraft}
                  onChange={(e) => {
                    setWishDraft(e.target.value);
                    setWishSavedMsg(false);
                  }}
                  placeholder={
                    allBlownOut
                      ? 'Quick—write your birthday wish before the smoke fades!'
                      : 'Tuck a wish for your new year inside the jar...'
                  }
                  className="flex-1 px-3.5 py-2 text-sm bg-[#FAF7F0] border border-[#1A1917]"
                />
                <button
                  type="submit"
                  className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold cursor-pointer shrink-0"
                >
                  Seal Wish
                </button>
              </form>

              {wishSavedMsg && (
                <p className="font-hand text-lg text-[#2F6B3B]">
                  Folded up and tucked safely inside Snoopy’s jar!
                </p>
              )}

              {savedWishes.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {savedWishes.map((w) => (
                    <div
                      key={w.id}
                      className="bg-[#FAF7F0] border border-[#1A1917] px-3 py-1.5 max-w-full"
                    >
                      <p className="font-hand text-base text-[#1A1917] leading-snug">
                        “{w.text}”
                      </p>
                      <p className="font-mono text-[10px] text-[#5C5852]">
                        {w.dateLabel}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Party Hat Dress-Up Corner */}
          <section className="lg:col-span-5 comic-panel bg-[#FAF7F0] p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="border-b border-[#1A1917]/20 pb-3">
              <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
                Pick a Look
              </p>
              <h2 className="font-display text-2xl font-bold text-[#1A1917] mt-0.5">
                Party Hat Corner
              </h2>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div
                key={selectedHat}
                className={`bg-white border-2 border-[#1A1917] shadow-[4px_4px_0px_#1A1917] p-4 w-full flex flex-col items-center animate-bubble-pop ${
                  allBlownOut ? 'animate-snoopy-dance' : ''
                }`}
              >
                <SnoopyHatArt hat={selectedHat} />
              </div>

              <div
                key={`quip-${selectedHat}`}
                className="w-full bg-white border-[1.5px] border-[#1A1917] rounded-2xl px-4 py-3 animate-bubble-pop flex items-center gap-3"
              >
                <WoodstockFlutter className="w-9 h-8 shrink-0" />
                <p className="font-hand text-lg text-[#1A1917] leading-snug">
                  {activeHat.quip}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {HAT_OPTIONS.map((hat) => {
                const active = hat.id === selectedHat;
                return (
                  <button
                    key={hat.id}
                    type="button"
                    onClick={() => {
                      playPartyPop();
                      setSelectedHat(hat.id);
                    }}
                    className={`px-3 py-2.5 text-xs font-semibold border-2 border-[#1A1917] cursor-pointer transition-all flex items-center gap-2 ${
                      active
                        ? 'bg-[#1A1917] text-white shadow-[2px_2px_0px_#D93829]'
                        : 'bg-white text-[#1A1917] hover:bg-[#FFF8DF]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-[#1A1917] shrink-0"
                      style={{ backgroundColor: hat.accent }}
                    />
                    <span className="truncate">{hat.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Unwrappable Birthday Gift Table */}
        <section className="comic-panel bg-[#FAF7F0] p-5 sm:p-7 flex flex-col gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#1A1917] pb-2">
            <h2 className="font-display text-2xl font-bold text-[#1A1917]">
              Three Gifts on the Table
            </h2>
            <span className="font-mono text-xs text-[#5C5852] tabular-nums">
              {unwrappedIds.length} of {BIRTHDAY_GIFTS.length} unwrapped
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {BIRTHDAY_GIFTS.map((gift) => {
              const unwrapped = unwrappedIds.includes(gift.id);
              if (!unwrapped) {
                return (
                  <button
                    key={gift.id}
                    type="button"
                    onClick={() => handleUnwrapGift(gift.id)}
                    style={{ backgroundColor: gift.box }}
                    className="group relative border-2 border-[#1A1917] shadow-[4px_4px_0px_#1A1917] hover:shadow-[6px_6px_0px_#D93829] hover:-translate-y-1.5 transition-all p-6 min-h-[210px] flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden"
                  >
                    {/* Crossed Gift Ribbon */}
                    <div
                      aria-hidden="true"
                      style={{ backgroundColor: gift.ribbon }}
                      className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 border-x border-[#1A1917]"
                    />
                    <div
                      aria-hidden="true"
                      style={{ backgroundColor: gift.ribbon }}
                      className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-5 border-y border-[#1A1917]"
                    />
                    {/* Ribbon Bow Badge */}
                    <span
                      style={{ backgroundColor: gift.ribbon }}
                      className="relative z-10 w-12 h-12 rounded-full border-2 border-[#1A1917] text-white font-hand text-xl flex items-center justify-center shadow-[2px_2px_0px_#1A1917] group-hover:scale-110 transition-transform"
                    >
                      ★
                    </span>
                    <div className="relative z-10 bg-white border-[1.5px] border-[#1A1917] px-3 py-1 shadow-[2px_2px_0px_#1A1917]">
                      <p className="font-hand text-lg text-[#1A1917] leading-none">
                        Tap to unwrap
                      </p>
                      <p className="font-mono text-[10px] text-[#5C5852] text-center mt-0.5">
                        {gift.label}
                      </p>
                    </div>
                  </button>
                );
              }

              return (
                <article
                  key={gift.id}
                  className="bg-white border-2 border-[#1A1917] shadow-[4px_4px_0px_#1A1917] p-5 flex flex-col justify-between gap-4 animate-paper-unfold"
                >
                  <div className="flex flex-col gap-2">
                    <p
                      style={{ color: gift.ribbon }}
                      className="text-xs font-mono uppercase tracking-wider"
                    >
                      {gift.from}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#1A1917]">
                      {gift.title}
                    </h3>
                    <p className="font-hand text-lg leading-relaxed text-[#1A1917] whitespace-pre-wrap mt-1">
                      {gift.body}
                    </p>
                  </div>
                  <div className="flex justify-end pt-2 border-t border-[#1A1917]/15">
                    <SnoopySketchSmall className="w-10 h-10" />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
