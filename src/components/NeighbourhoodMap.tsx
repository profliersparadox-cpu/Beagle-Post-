import { useEffect, useState } from 'react';
import { COMIC_ASSETS, type SceneId } from '../types';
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
}

interface LandmarkSpot {
  id: SceneId;
  title: string;
  subtitle: string;
  image: string;
  imagePosition?: string;
  cropZoom?: string;
  desktopPos: string;
  snoopyQuip: string;
}

const LANDMARKS: LandmarkSpot[] = [
  {
    id: 'doghouse',
    title: "Snoopy's Doghouse",
    subtitle: 'Personal keepsakes',
    image: COMIC_ASSETS.peanutsDoghouseCozy,
    desktopPos: 'lg:left-[4%] lg:top-[18%] lg:w-[21%]',
    snoopyQuip: 'Plenty of room inside—come see what I collected.',
  },
  {
    id: 'mailbox',
    title: 'The Red Mailbox',
    subtitle: 'Letters & envelopes',
    image: COMIC_ASSETS.peanutsMailbox,
    desktopPos: 'lg:left-[29%] lg:top-[12%] lg:w-[19%]',
    snoopyQuip: 'Woodstock has been guarding the mail all morning!',
  },
  {
    id: 'comic',
    title: 'The Photo Noticeboard',
    subtitle: 'Friendship comic strip',
    image: COMIC_ASSETS.holdingCamera,
    desktopPos: 'lg:left-[52%] lg:top-[11%] lg:w-[20%]',
    snoopyQuip: 'Our favourite memories, drawn up like the Sunday paper.',
  },
  {
    id: 'final-letter',
    title: 'Sunset Path',
    subtitle: 'The final letter',
    image: COMIC_ASSETS.peanutsSunset,
    cropZoom: 'scale-[2.08] origin-top-left',
    desktopPos: 'lg:right-[4%] lg:top-[18%] lg:w-[21%]',
    snoopyQuip: 'Save this quiet corner for whenever you are ready.',
  },
  {
    id: 'picnic',
    title: 'The Picnic Meadow',
    subtitle: 'Favourite things & jokes',
    image: COMIC_ASSETS.peanutsPicnic,
    cropZoom: 'scale-[2.08] origin-top-left',
    desktopPos: 'lg:left-[8%] lg:bottom-[8%] lg:w-[26%]',
    snoopyQuip: 'Someone packed sandwiches and lemonade!',
  },
  {
    id: 'typewriter',
    title: 'Typewriter Corner',
    subtitle: "Snoopy's little notes",
    image: COMIC_ASSETS.typewriter,
    desktopPos: 'lg:left-[38%] lg:bottom-[10%] lg:w-[23%]',
    snoopyQuip: 'Click-clack... writing something thoughtful.',
  },
  {
    id: 'music',
    title: 'The Music Corner',
    subtitle: 'Record player & dance',
    image: COMIC_ASSETS.peanutsMusic,
    desktopPos: 'lg:right-[8%] lg:bottom-[8%] lg:w-[26%]',
    snoopyQuip: 'Drop the needle and watch my happy feet go!',
  },
];

const AMBIENT_LINES = [
  'What a lovely neighbourhood for a birthday.',
  'Woodstock says hello from the fence!',
  'Every corner hides a small surprise.',
  'Good grief, somebody brought birthday cake!',
];

export function NeighbourhoodMap({
  honoreeName,
  onSelectScene,
  onOpenOpening,
}: NeighbourhoodMapProps) {
  const [ambientIdx, setAmbientIdx] = useState(0);
  const [hoveredQuip, setHoveredQuip] = useState<string | null>(null);
  const [fenceQuip, setFenceQuip] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAmbientIdx((i) => (i + 1) % AMBIENT_LINES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const cleanName = honoreeName.trim();
  const hasName = cleanName.length > 0 && cleanName.toLowerCase() !== 'you';

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-7xl mx-auto flex flex-col gap-5">
        {/* Clean Newspaper-Style Masthead Strip */}
        <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1A1917] pb-3">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#5C5852]">
              The Peanuts Neighbourhood {hasName ? `· For ${cleanName}` : ''}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A1917] leading-tight mt-0.5">
              Take a Walk Around Town
            </h1>
          </div>

          <button
            type="button"
            onClick={onOpenOpening}
            className="text-sm font-hand text-lg text-[#1A1917] hover:text-[#D93829] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Back to front door
          </button>
        </header>

        {/* Illustrated Interactive Neighbourhood Map */}
        <section
          aria-label="Snoopy's Interactive Neighbourhood"
          className="relative comic-panel bg-[#F7F1E2] overflow-hidden p-4 sm:p-6 lg:p-0 lg:h-[690px]"
        >
          {/* Illustrated Sky, Hills, Trees, Picket Fence & Winding Footpath */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0 pointer-events-none"
          >
            {/* Warm comic sky */}
            <div className="absolute inset-x-0 top-0 h-[34%] bg-[#EFE9D8]/80 border-b border-[#1A1917]/15" />

            {/* Drifting comic clouds */}
            <ComicCloud className="absolute top-4 left-[15%] w-28 opacity-90 animate-cloud-drift" />
            <ComicCloud className="absolute top-6 left-[45%] w-24 opacity-80 animate-cloud-drift" />
            <ComicCloud className="absolute top-3 right-[18%] w-32 opacity-90 animate-cloud-drift" />

            {/* Flying Woodstock across the upper neighbourhood */}
            <div className="absolute top-11 left-[44%] animate-woodstock-flutter z-20">
              <WoodstockFlutter className="w-12 h-11" />
            </div>

            {/* Illustrated rolling hills, wooden fence & winding footpath SVG */}
            <svg
              viewBox="0 0 1200 680"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              fill="none"
            >
              {/* Soft rolling green meadow hills */}
              <path
                d="M0 245 Q260 195 540 240 T1200 220 L1200 680 L0 680 Z"
                fill="#E8E4CE"
                stroke="#1A1917"
                strokeWidth="2"
              />
              {/* Winding cream comic footpath connecting every landmark */}
              <path
                d="M140 315 C280 340 360 285 520 315 C700 350 860 295 1045 320 C980 410 740 415 580 430 C410 445 240 420 185 510"
                stroke="#F7F1E2"
                strokeWidth="52"
                strokeLinecap="round"
              />
              <path
                d="M140 315 C280 340 360 285 520 315 C700 350 860 295 1045 320"
                stroke="#1A1917"
                strokeWidth="1.6"
                strokeDasharray="6 8"
                opacity="0.35"
              />
              <path
                d="M580 330 C570 400 545 435 530 480"
                stroke="#F7F1E2"
                strokeWidth="44"
                strokeLinecap="round"
              />
              <path
                d="M840 325 C875 390 915 445 940 500"
                stroke="#F7F1E2"
                strokeWidth="42"
                strokeLinecap="round"
              />
              {/* Picket fence across the meadow horizon */}
              <g stroke="#1A1917" strokeWidth="1.8" fill="#FAF7F0">
                <rect x="40" y="218" width="1120" height="5" />
                <rect x="40" y="232" width="1120" height="5" />
                {Array.from({ length: 28 }).map((_, i) => (
                  <path
                    key={i}
                    d={`M${54 + i * 40} 248 V212 L${61 + i * 40} 205 L${68 + i * 40} 212 V248 Z`}
                  />
                ))}
              </g>
              {/* Hand-drawn leafy trees at edges */}
              <g>
                <path d="M52 245 V165" stroke="#1A1917" strokeWidth="6" strokeLinecap="round" />
                <circle cx="52" cy="145" r="34" fill="#9BB47B" stroke="#1A1917" strokeWidth="2.2" />
                <circle cx="28" cy="158" r="22" fill="#A9C18A" stroke="#1A1917" strokeWidth="2" />
                <circle cx="76" cy="158" r="20" fill="#8EA76E" stroke="#1A1917" strokeWidth="2" />
              </g>
              <g>
                <path d="M1148 242 V160" stroke="#1A1917" strokeWidth="6" strokeLinecap="round" />
                <circle cx="1148" cy="140" r="34" fill="#9BB47B" stroke="#1A1917" strokeWidth="2.2" />
                <circle cx="1122" cy="154" r="21" fill="#A9C18A" stroke="#1A1917" strokeWidth="2" />
              </g>
            </svg>
          </div>

          {/* Interactive Clickable Landmarks (Panoramic map on desktop, responsive illustrated trail on mobile/tablet) */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:block gap-4 lg:h-full">
            {LANDMARKS.map((spot) => (
              <button
                key={spot.id}
                type="button"
                onClick={() => onSelectScene(spot.id)}
                onMouseEnter={() => setHoveredQuip(spot.snoopyQuip)}
                onMouseLeave={() => setHoveredQuip(null)}
                className={`group text-left bg-[#FAF7F0] border-2 border-[#1A1917] shadow-[4px_4px_0px_#1A1917] hover:shadow-[6px_6px_0px_#D93829] hover:-translate-y-1 transition-all duration-150 p-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D93829] lg:absolute ${spot.desktopPos}`}
              >
                <div className="aspect-[16/10] w-full border border-[#1A1917] bg-white overflow-hidden relative">
                  <img
                    src={spot.image}
                    alt={spot.title}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200 ${
                      spot.cropZoom || ''
                    }`}
                  />
                </div>
                <div className="pt-2 px-0.5 flex items-baseline justify-between gap-2">
                  <span className="font-hand text-xl text-[#1A1917] group-hover:text-[#D93829] leading-tight">
                    {spot.title}
                  </span>
                  <span className="text-[11px] font-mono text-[#5C5852] shrink-0">
                    {spot.subtitle}
                  </span>
                </div>
              </button>
            ))}

            {/* Ambient Interactive Snoopy & Daisy Spot in center of the path */}
            <div className="hidden lg:flex absolute left-[43%] top-[44%] -translate-x-1/2 -translate-y-1/2 items-center gap-3 z-20">
              <button
                type="button"
                onClick={() =>
                  setFenceQuip(
                    'Snoopy wags his tail! Click any spot in town to explore.'
                  )
                }
                aria-label="Say hello to Snoopy on the path"
                className="group relative bg-white border-2 border-[#1A1917] rounded-full p-1.5 shadow-[3px_3px_0px_#1A1917] hover:scale-105 transition-transform cursor-pointer"
              >
                <SnoopySketchSmall className="w-12 h-12" />
              </button>

              <div className="bg-white border-2 border-[#1A1917] rounded-2xl px-4 py-2 shadow-[3px_3px_0px_#1A1917] max-w-[260px]">
                <p className="font-hand text-base text-[#1A1917] leading-snug">
                  {hoveredQuip || fenceQuip || AMBIENT_LINES[ambientIdx]}
                </p>
              </div>
            </div>

            {/* Interactive swaying daisies */}
            <button
              type="button"
              onClick={() =>
                setFenceQuip('Fresh daisies picked just for a sunny birthday!')
              }
              aria-label="Pick a meadow daisy"
              className="hidden lg:block absolute left-[28%] top-[53%] animate-flower-sway cursor-pointer z-20"
            >
              <ComicDaisy className="w-9 h-11" />
            </button>
            <button
              type="button"
              onClick={() =>
                setFenceQuip('Woodstock chirps a happy little birthday tune!')
              }
              aria-label="Wave to Woodstock"
              className="hidden lg:block absolute right-[29%] top-[47%] animate-woodstock-flutter cursor-pointer z-20"
            >
              <WoodstockFlutter className="w-11 h-10" />
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
