import { useEffect, useRef, useState } from 'react';
import { COMIC_ASSETS, type SceneId } from '../types';
import { SECRET_TIDBITS } from '../utils/discoveryStore';
import { playChirp, playPaperRustle } from '../utils/soundFx';
import {
  ComicCloud,
  ComicDaisy,
  SnoopySketchSmall,
  WoodstockFlutter,
} from './PeanutsDrawings';

interface NeighbourhoodMapProps {
  honoreeName: string;
  onSelectScene: (scene: SceneId) => void;
  onOpenOpening: () => void;
  onDiscoverSecret: (id: string) => void;
  discoveredSecrets: string[];
  visitedScenes: SceneId[];
  snowEnabled: boolean;
  onToggleSnow: () => void;
  onOpenRiddles: () => void;
  onCelebrate: () => void;
}

interface LandmarkSpot {
  id: SceneId;
  title: string;
  subtitle: string;
  image: string;
  cropZoom?: string;
  desktopPos: string;
  pinColor: string;
  tilt: string;
  snoopyQuip: string;
}

const LANDMARKS: LandmarkSpot[] = [
  // Organic winding layout across 4 staggered rows — left hills, central bend, eastern ridge
  {
    id: 'doghouse',
    title: "Snoopy's Doghouse",
    subtitle: '7 cozy keepsakes',
    image: COMIC_ASSETS.peanutsDoghouseCozy,
    desktopPos: 'lg:left-[2.5%] lg:top-[2.5%] lg:w-[19%]',
    pinColor: '#D93829',
    tilt: 'lg:-rotate-[2.2deg]',
    snoopyQuip: 'Plenty of room inside—mind the loose floorboard.',
  },
  {
    id: 'celebration',
    title: 'Celebration Room',
    subtitle: 'Cake, candles & gifts',
    image: COMIC_ASSETS.peanutsPartyRoom,
    desktopPos: 'lg:left-[37.5%] lg:top-[5%] lg:w-[19%]',
    pinColor: '#C98A1C',
    tilt: 'lg:rotate-[1.8deg]',
    snoopyQuip: 'Make a wish for December 25th and pop a balloon!',
  },
  {
    id: 'mailbox',
    title: 'The Red Mailbox',
    subtitle: 'Dec 1–25 daily mail',
    image: COMIC_ASSETS.peanutsMailbox,
    desktopPos: 'lg:left-[74.5%] lg:top-[3%] lg:w-[19%]',
    pinColor: '#D93829',
    tilt: 'lg:rotate-[2.1deg]',
    snoopyQuip: 'Twenty-five days of envelopes leading right to your birthday!',
  },
  {
    id: 'dressup',
    title: 'Snoopy Dress-Up',
    subtitle: 'Outfits & face stickers',
    image: COMIC_ASSETS.suppertime,
    desktopPos: 'lg:left-[8%] lg:top-[26.5%] lg:w-[19%]',
    pinColor: '#2F6B3B',
    tilt: 'lg:rotate-[1.5deg]',
    snoopyQuip: 'Dress up Snoopy or stick puffy stickers right on his face!',
  },
  {
    id: 'stairwell',
    title: 'The Stairwell',
    subtitle: 'Fire-exit hangout spot',
    image: COMIC_ASSETS.peanutsStairwell,
    desktopPos: 'lg:left-[41%] lg:top-[29%] lg:w-[19.5%]',
    pinColor: '#D93829',
    tilt: 'lg:-rotate-[1.4deg]',
    snoopyQuip: 'Huge apartment, endless rooms—yet we still pick the fire-exit stairs!',
  },
  {
    id: 'story',
    title: 'Our Story',
    subtitle: 'All the love between us',
    image: COMIC_ASSETS.holdingFlowers,
    desktopPos: 'lg:left-[71%] lg:top-[27%] lg:w-[19%]',
    pinColor: '#2F6B3B',
    tilt: 'lg:-rotate-[1.8deg]',
    snoopyQuip: 'Simple, honest little notes about how much I love you.',
  },
  {
    id: 'football',
    title: 'Snoopy Soccer',
    subtitle: 'Penalty shootout',
    image: COMIC_ASSETS['flying-ace'],
    desktopPos: 'lg:left-[3%] lg:top-[51.5%] lg:w-[19%]',
    pinColor: '#C98A1C',
    tilt: 'lg:-rotate-[2deg]',
    snoopyQuip: 'Step up to the spot and curl one past the goalie!',
  },
  {
    id: 'comic',
    title: 'Photo Noticeboard',
    subtitle: 'Sunday comic strip',
    image: COMIC_ASSETS.holdingCamera,
    desktopPos: 'lg:left-[38.5%] lg:top-[53.5%] lg:w-[19%]',
    pinColor: '#D93829',
    tilt: 'lg:rotate-[1.3deg]',
    snoopyQuip: 'Our favourite snapshots, framed like the Sunday paper.',
  },
  {
    id: 'picnic',
    title: 'The Picnic Meadow',
    subtitle: 'Inside jokes & cocoa',
    image: COMIC_ASSETS.peanutsPicnic,
    cropZoom: 'scale-[2.08] origin-top-left',
    desktopPos: 'lg:left-[76%] lg:top-[52%] lg:w-[19%]',
    pinColor: '#2F6B3B',
    tilt: 'lg:rotate-[2deg]',
    snoopyQuip: 'Sandwiches, daisies, and warm December cocoa!',
  },
  {
    id: 'typewriter',
    title: 'Typewriter Corner',
    subtitle: '7 typed pages',
    image: COMIC_ASSETS.typewriter,
    desktopPos: 'lg:left-[12%] lg:top-[76%] lg:w-[19%]',
    pinColor: '#C98A1C',
    tilt: 'lg:rotate-[1.7deg]',
    snoopyQuip: 'Seven typed little notes waiting just for you.',
  },
  {
    id: 'music',
    title: 'The Music Corner',
    subtitle: 'Vinyl tracks & dance',
    image: COMIC_ASSETS.peanutsMusic,
    desktopPos: 'lg:left-[44%] lg:top-[77%] lg:w-[19%]',
    pinColor: '#D93829',
    tilt: 'lg:-rotate-[1.6deg]',
    snoopyQuip: 'Spin the record and watch Snoopy dance (or link your own song!).',
  },
  {
    id: 'final-letter',
    title: 'Sunset Path',
    subtitle: 'The final letter',
    image: COMIC_ASSETS.peanutsSunset,
    cropZoom: 'scale-[2.08] origin-top-left',
    desktopPos: 'lg:left-[74.5%] lg:top-[76%] lg:w-[19%]',
    pinColor: '#C98A1C',
    tilt: 'lg:rotate-[1.9deg]',
    snoopyQuip: 'Save this quiet corner for whenever you are ready.',
  },
];

const AMBIENT_LINES = [
  'Happy December 25th Birthday! Wander along the footpath and explore town.',
  'Try dragging outfits onto Snoopy or stepping up for a penalty kick!',
  'Check the Red Mailbox—all 25 daily letters leading right up to Dec 25!',
  'Not everything tucked in this neighbourhood announces itself.',
];

export function NeighbourhoodMap({
  honoreeName,
  onSelectScene,
  onOpenOpening,
  onDiscoverSecret,
  discoveredSecrets,
  visitedScenes,
  snowEnabled,
  onToggleSnow,
  onOpenRiddles,
  onCelebrate,
}: NeighbourhoodMapProps) {
  const [ambientIdx, setAmbientIdx] = useState(0);
  const [hoveredQuip, setHoveredQuip] = useState<string | null>(null);
  const [fenceQuip, setFenceQuip] = useState<string | null>(null);
  const [snoopyTaps, setSnoopyTaps] = useState(0);
  const [daisyTaps, setDaisyTaps] = useState(0);
  const [daisyShake, setDaisyShake] = useState(0);

  const hoverClearTimer = useRef<number | null>(null);
  const fenceClearTimer = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAmbientIdx((i) => (i + 1) % AMBIENT_LINES.length);
    }, 7500);
    return () => {
      window.clearInterval(timer);
      if (hoverClearTimer.current) window.clearTimeout(hoverClearTimer.current);
      if (fenceClearTimer.current) window.clearTimeout(fenceClearTimer.current);
    };
  }, []);

  const showTemporaryQuip = (text: string, durationMs = 4500) => {
    setFenceQuip(text);
    if (fenceClearTimer.current) window.clearTimeout(fenceClearTimer.current);
    fenceClearTimer.current = window.setTimeout(() => {
      setFenceQuip(null);
    }, durationMs);
  };

  const handleCardEnter = (quip: string) => {
    if (hoverClearTimer.current) {
      window.clearTimeout(hoverClearTimer.current);
      hoverClearTimer.current = null;
    }
    setHoveredQuip(quip);
  };

  const handleCardLeave = () => {
    if (hoverClearTimer.current) window.clearTimeout(hoverClearTimer.current);
    hoverClearTimer.current = window.setTimeout(() => {
      setHoveredQuip(null);
    }, 180);
  };

  const cleanName = honoreeName.trim();
  const hasName = cleanName.length > 0 && cleanName.toLowerCase() !== 'you';
  const totalSecrets = SECRET_TIDBITS.length;
  const foundCount = discoveredSecrets.filter((id) =>
    SECRET_TIDBITS.some((t) => t.id === id)
  ).length;

  const daysUntilDec25 = (() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(now.getFullYear(), 11, 25);
    const diff = Math.round((target.getTime() - today.getTime()) / 86400000);
    if (diff > 0) return `${diff} day${diff === 1 ? '' : 's'} until Dec 25`;
    if (diff === 0) return 'Happy Birthday & Merry Christmas!';
    return 'Birthday Keepsake Edition';
  })();

  const handleSnoopyTap = () => {
    const next = snoopyTaps + 1;
    setSnoopyTaps(next);
    if (next % 4 === 0) {
      onCelebrate();
      showTemporaryQuip('Happy dance!! Snoopy tossed confetti across town square.', 5000);
      return;
    }
    showTemporaryQuip(
      next % 4 === 1
        ? 'Snoopy wags his tail! Pick any pinned stop on the map.'
        : next % 4 === 2
          ? 'Snoopy perks his ears up!'
          : 'One more tap for a happy dance...'
    );
  };

  const handleDaisyTap = () => {
    playPaperRustle();
    setDaisyShake((s) => s + 1);
    const next = daisyTaps + 1;
    setDaisyTaps(next);
    if (next >= 3) {
      setDaisyTaps(0);
      showTemporaryQuip('Something fluttered loose from under the petals!', 5000);
      onDiscoverSecret('secret_map_daisy');
      return;
    }
    showTemporaryQuip(
      next === 1
        ? 'The daisy rustles... something papery sits beneath it.'
        : 'Give it one more gentle shake...'
    );
  };

  const activeLine = hoveredQuip ?? fenceQuip ?? AMBIENT_LINES[ambientIdx];

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-7xl mx-auto flex flex-col gap-4">
        {/* Clean Newspaper-Style Masthead Strip */}
        <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1A1917] pb-3">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#5C5852]">
              Dec 25 Birthday Edition {hasName ? `· For ${cleanName}` : ''} · {daysUntilDec25}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A1917] leading-tight mt-0.5">
              Take a Walk Around Town
            </h1>
          </div>

          <button
            type="button"
            onClick={onOpenOpening}
            className="font-hand text-lg text-[#1A1917] hover:text-[#D93829] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Back to front door
          </button>
        </header>

        {/* Stable Dialogue Strip (no re-mounting or layout jump on hover) */}
        <div
          aria-live="polite"
          className="comic-panel bg-[#FFFDF7] px-4 py-2.5 flex items-center gap-3 min-h-[60px]"
        >
          <button
            type="button"
            onClick={handleSnoopyTap}
            aria-label="Say hello to Snoopy"
            className="bg-white border-2 border-[#1A1917] rounded-full p-1 shadow-[2px_2px_0px_#1A1917] hover:scale-105 transition-transform cursor-pointer shrink-0"
          >
            <SnoopySketchSmall className="w-10 h-10" />
          </button>
          <p className="font-hand text-lg sm:text-xl text-[#1A1917] leading-snug flex-1">
            {activeLine}
          </p>
        </div>

        {/* Storybook Hand-Drawn Town Map Canvas */}
        <section
          aria-label="Snoopy's Interactive Neighbourhood Map"
          className="relative comic-panel bg-[#F6EFDE] overflow-hidden p-4 sm:p-6 lg:p-0 lg:h-[1060px]"
        >
          {/* Illustrated Hills, Pond, Wooden Bridge, Groves, Fence, Compass Rose & Meandering S-Trail */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0 pointer-events-none"
          >
            {/* Soft Sky Band */}
            <div className="absolute inset-x-0 top-0 h-[18%] bg-[#EAE1CB]/95 border-b border-[#1A1917]/10" />
            <ComicCloud className="absolute top-3 left-[24%] w-24 opacity-80 animate-cloud-drift" />
            <ComicCloud className="absolute top-2 left-[58%] w-28 opacity-85 animate-cloud-drift" />

            <svg
              viewBox="0 0 1200 980"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              fill="none"
            >
              {/* Layered Rolling Meadow Hills */}
              <path
                d="M0 165 Q240 105 520 155 T1200 135 L1200 980 L0 980 Z"
                fill="#E8E3C6"
                stroke="#1A1917"
                strokeWidth="1.8"
              />
              <path
                d="M0 415 Q310 340 640 405 T1200 365 L1200 980 L0 980 Z"
                fill="#DCE0BA"
                stroke="#1A1917"
                strokeWidth="1.4"
                opacity="0.78"
              />
              <path
                d="M0 700 Q390 640 760 715 T1200 660 L1200 980 L0 980 Z"
                fill="#D4D9AE"
                stroke="#1A1917"
                strokeWidth="1.4"
                opacity="0.65"
              />

              {/* Subtle Topographic Map Contour Loops */}
              <ellipse cx="160" cy="240" rx="135" ry="62" stroke="#1A1917" strokeWidth="1" strokeDasharray="4 8" opacity="0.14" />
              <ellipse cx="1010" cy="255" rx="125" ry="56" stroke="#1A1917" strokeWidth="1" strokeDasharray="4 8" opacity="0.14" />
              <ellipse cx="595" cy="700" rx="165" ry="70" stroke="#1A1917" strokeWidth="1" strokeDasharray="4 8" opacity="0.12" />

              {/* Winding Sparkling Brook & Duck Pond */}
              <path
                d="M1200 450 C1060 470 960 515 880 565 C790 622 695 570 610 620 C510 678 425 655 340 695"
                stroke="#BDD6DC"
                strokeWidth="26"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d="M1200 450 C1060 470 960 515 880 565 C790 622 695 570 610 620 C510 678 425 655 340 695"
                stroke="#6F95A0"
                strokeWidth="1.6"
                strokeDasharray="10 14"
                opacity="0.55"
              />
              <ellipse cx="830" cy="595" rx="52" ry="26" fill="#C4DCE2" stroke="#5D7D88" strokeWidth="1.6" />

              {/* Main Meandering Cream Footpath Connecting Every Stop Like a Treasure Map */}
              <path
                d="M140 130 C235 190 420 120 560 175 C700 230 850 135 995 155 C1025 260 950 345 920 400 C850 490 715 470 595 520 C465 575 385 450 250 390 C150 350 95 480 140 630 C180 750 245 815 315 845 C445 900 545 810 655 855 C775 900 905 875 1005 865"
                stroke="#FAF5E6"
                strokeWidth="42"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M140 130 C235 190 420 120 560 175 C700 230 850 135 995 155 C1025 260 950 345 920 400 C850 490 715 470 595 520 C465 575 385 450 250 390 C150 350 95 480 140 630 C180 750 245 815 315 845 C445 900 545 810 655 855 C775 900 905 875 1005 865"
                stroke="#8D6E48"
                strokeWidth="2.2"
                strokeDasharray="7 10"
                opacity="0.55"
                className="animate-dash-march"
              />

              {/* Secondary shortcut trail across town square bridge */}
              <path
                d="M565 180 C620 315 625 405 600 520 C590 610 620 730 650 850"
                stroke="#FAF5E6"
                strokeWidth="30"
                strokeLinecap="round"
                opacity="0.9"
              />
              <path
                d="M565 180 C620 315 625 405 600 520 C590 610 620 730 650 850"
                stroke="#8D6E48"
                strokeWidth="1.8"
                strokeDasharray="5 9"
                opacity="0.42"
              />

              {/* Tiny Wooden Footbridge Crossing the Brook */}
              <g transform="translate(598, 626) rotate(-14)">
                <rect x="-28" y="-12" width="56" height="24" rx="2" fill="#C9A276" stroke="#1A1917" strokeWidth="1.8" />
                <line x1="-18" y1="-12" x2="-18" y2="12" stroke="#1A1917" strokeWidth="1.2" />
                <line x1="-6" y1="-12" x2="-6" y2="12" stroke="#1A1917" strokeWidth="1.2" />
                <line x1="6" y1="-12" x2="6" y2="12" stroke="#1A1917" strokeWidth="1.2" />
                <line x1="18" y1="-12" x2="18" y2="12" stroke="#1A1917" strokeWidth="1.2" />
              </g>

              {/* Short Picket Fence Along the North-West Ridge */}
              <g stroke="#1A1917" strokeWidth="1.4" fill="#FAF7F0" opacity="0.88">
                <rect x="285" y="138" width="128" height="4" />
                <rect x="285" y="148" width="128" height="4" />
                {Array.from({ length: 7 }).map((_, i) => (
                  <path
                    key={i}
                    d={`M${292 + i * 20} 159 V133 L${297 + i * 20} 127 L${302 + i * 20} 133 V159 Z`}
                  />
                ))}
              </g>

              {/* Hand-Drawn Tree Clusters & Pines Across Open Pockets */}
              {[
                { x: 40, y: 395, s: 1.0 },
                { x: 64, y: 420, s: 0.8 },
                { x: 382, y: 325, s: 0.9 },
                { x: 408, y: 342, s: 0.75 },
                { x: 1120, y: 380, s: 1.05 },
                { x: 1148, y: 406, s: 0.8 },
                { x: 74, y: 865, s: 1.0 },
                { x: 108, y: 882, s: 0.85 },
                { x: 392, y: 740, s: 0.85 },
                { x: 790, y: 720, s: 0.85 },
                { x: 1110, y: 735, s: 0.95 },
              ].map((tree, idx) => (
                <g key={idx} transform={`translate(${tree.x}, ${tree.y}) scale(${tree.s})`}>
                  <path d="M0 16 V-6" stroke="#5C402B" strokeWidth="4" strokeLinecap="round" />
                  <path d="M0 -28 L-15 -2 H15 Z" fill="#6D945F" stroke="#1A1917" strokeWidth="1.5" />
                  <path d="M0 -18 L-18 8 H18 Z" fill="#597E4D" stroke="#1A1917" strokeWidth="1.5" />
                </g>
              ))}

              {/* Subtle Wildflowers & Stepping Dots */}
              {[
                [295, 495], [312, 505], [705, 250], [720, 240],
                [885, 760], [902, 748], [210, 610], [490, 380],
              ].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r={i % 2 === 0 ? 3.5 : 2.8} fill={i % 3 === 0 ? '#D93829' : '#F4C430'} opacity="0.82" />
              ))}

              {/* Vintage Compass Rose on North-West Pocket */}
              <g transform="translate(808, 178)">
                <circle cx="0" cy="0" r="24" fill="#FAF7F0" stroke="#1A1917" strokeWidth="1.8" opacity="0.92" />
                <path d="M0 -18 L5 0 L0 18 L-5 0 Z" fill="#D93829" stroke="#1A1917" strokeWidth="1.2" />
                <path d="M-18 0 L0 -5 L18 0 L0 5 Z" fill="#FAF7F0" stroke="#1A1917" strokeWidth="1.2" />
                <text x="0" y="-27" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="bold" fill="#1A1917">
                  N
                </text>
              </g>
            </svg>
          </div>

          {/* Clickable Town Landmarks pinned organically along the meandering trail */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:block gap-4 lg:h-full">
            {LANDMARKS.map((spot) => {
              const visited = visitedScenes.includes(spot.id);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => onSelectScene(spot.id)}
                  onMouseEnter={() => handleCardEnter(spot.snoopyQuip)}
                  onMouseLeave={handleCardLeave}
                  onFocus={() => handleCardEnter(spot.snoopyQuip)}
                  onBlur={handleCardLeave}
                  className={`group text-left bg-[#FAF7F0] border-2 border-[#1A1917] shadow-[4px_4px_0px_#1A1917] hover:shadow-[6px_6px_0px_#D93829] hover:-translate-y-1.5 hover:rotate-0 hover:z-30 transition-all duration-200 p-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D93829] lg:absolute ${spot.desktopPos} ${spot.tilt}`}
                >
                  {/* Little map pushpin dot on top center */}
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: spot.pinColor }}
                    className="hidden lg:block w-3.5 h-3.5 rounded-full border-2 border-[#1A1917] shadow-[1px_1px_0px_#1A1917] absolute -top-2 left-1/2 -translate-x-1/2 z-10"
                  />

                  <div className="aspect-[16/10] w-full border border-[#1A1917] bg-white overflow-hidden relative">
                    <img
                      src={spot.image}
                      alt={spot.title}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300 ${
                        spot.cropZoom || ''
                      }`}
                    />
                    {visited && (
                      <span
                        title="Visited"
                        aria-label="Visited"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#FAF7F0]/95 border-[1.5px] border-[#2F6B3B] text-[#2F6B3B] text-xs font-hand flex items-center justify-center shadow-[1px_1px_0px_#1A1917]"
                      >
                        ✓
                      </span>
                    )}
                  </div>

                  {/* Two clean unwrapped lines — titles never cut off into ellipsis */}
                  <div className="pt-2 px-0.5 flex flex-col">
                    <span className="font-hand text-[19px] sm:text-xl text-[#1A1917] group-hover:text-[#D93829] leading-tight">
                      {spot.title}
                    </span>
                    <span className="text-[11px] font-mono text-[#5C5852] leading-snug">
                      {spot.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Town Square Meadow Pocket (Desktop): Hidden Daisy & Woodstock by the bend */}
            <div className="flex lg:flex-row items-center justify-center gap-4 pt-2 lg:pt-0 lg:absolute lg:left-[26%] lg:top-[58%] z-20">
              {/* Quietly hidden interactive meadow daisy (shake 3 times!) */}
              <button
                type="button"
                onClick={handleDaisyTap}
                aria-label="Meadow daisy beside the path"
                className="animate-flower-sway cursor-pointer"
              >
                <div
                  key={daisyShake}
                  className={`hover:scale-110 transition-transform ${
                    daisyShake > 0 ? 'animate-shake-wobble' : ''
                  }`}
                >
                  <ComicDaisy className="w-10 h-12" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  playChirp();
                  showTemporaryQuip('Woodstock chirps a happy birthday tune for Dec 25!');
                }}
                aria-label="Wave to Woodstock"
                className="animate-woodstock-flutter cursor-pointer hover:scale-110 transition-transform"
              >
                <WoodstockFlutter className="w-12 h-11" />
              </button>
            </div>

            {/* Subtle Vintage Map Legend Ribbon in bottom-left open space */}
            <div className="hidden lg:block absolute left-[2.5%] bottom-[3.5%] bg-[#FAF7F0]/90 border-[1.5px] border-[#1A1917] px-3 py-1.5 shadow-[2px_2px_0px_#1A1917] z-10 pointer-events-none">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D93829] font-bold">
                Beagle Post Map
              </p>
              <p className="font-hand text-sm text-[#1A1917] leading-tight">
                Follow the dashed path
              </p>
            </div>
          </div>
        </section>

        {/* Quiet Editorial Footer — Clicking secret count opens poetic riddle ledger */}
        <footer className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs font-mono text-[#5C5852]">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenRiddles}
              className="tabular-nums underline underline-offset-4 hover:text-[#1A1917] cursor-pointer"
            >
              {foundCount === totalSecrets
                ? `All ${totalSecrets} hidden notes found`
                : `Secrets found: ${foundCount} of ${totalSecrets}`}
            </button>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Spots visited: {visitedScenes.length} of {LANDMARKS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSnow}
            className="text-xs font-mono text-[#5C5852] hover:text-[#1A1917] underline underline-offset-4 cursor-pointer"
          >
            {snowEnabled ? 'Pause gentle snowfall' : 'Turn on gentle snowfall'}
          </button>
        </footer>
      </div>
    </main>
  );
}
