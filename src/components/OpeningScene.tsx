import { type MouseEvent, useEffect, useState } from 'react';
import { COMIC_ASSETS } from '../types';
import { playChirp, playPaperRustle } from '../utils/soundFx';
import { ComicCloud, ComicDaisy, WoodstockFlutter } from './PeanutsDrawings';

interface OpeningSceneProps {
  honoreeName: string;
  greetingText: string;
  onEnterNeighbourhood: () => void;
  onDiscoverSecret: (id: string) => void;
}

export function OpeningScene({
  honoreeName,
  greetingText,
  onEnterNeighbourhood,
  onDiscoverSecret,
}: OpeningSceneProps) {
  const [restingPose, setRestingPose] = useState<'smile' | 'sleepy'>('smile');
  const [transitioning, setTransitioning] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [snoopyGreeting, setSnoopyGreeting] = useState<string | null>(null);
  const [woodstockTaps, setWoodstockTaps] = useState(0);
  const [woodstockHop, setWoodstockHop] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRestingPose((prev) => (prev === 'smile' ? 'sleepy' : 'smile'));
    }, 5200);
    return () => window.clearInterval(interval);
  }, []);

  const cleanName = honoreeName.trim();
  const hasName = cleanName.length > 0 && cleanName.toLowerCase() !== 'you';

  const handleEnter = () => {
    playPaperRustle();
    setTransitioning(true);
    window.setTimeout(() => {
      onEnterNeighbourhood();
    }, 260);
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx, y: ny });
  };

  const handleWoodstockTap = () => {
    playChirp();
    setWoodstockHop((h) => h + 1);
    const next = woodstockTaps + 1;
    setWoodstockTaps(next);
    if (next >= 2) {
      setWoodstockTaps(0);
      onDiscoverSecret('secret_opening_zzz');
    } else {
      setSnoopyGreeting('Chirp! Woodstock dropped something by the cloud...');
    }
  };

  const handleSnoopyTap = () => {
    setRestingPose((prev) => (prev === 'smile' ? 'sleepy' : 'smile'));
    setSnoopyGreeting((prev) =>
      prev === 'A whole December full of mail is waiting inside.'
        ? 'Look carefully around every scene—small things move.'
        : 'A whole December full of mail is waiting inside.'
    );
  };

  return (
    <main
      className={`min-h-[100dvh] flex flex-col items-center justify-center px-4 py-6 sm:px-8 ${
        transitioning ? 'animate-zoom-exit' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-4xl flex flex-col items-center gap-6 animate-scene-enter">
        {/* Vintage Sunday Comic Header Line */}
        <div className="w-full flex items-center justify-between text-xs font-mono uppercase tracking-[0.18em] text-[#5C5852] border-b border-[#1A1917]/20 pb-2">
          <span>Birthday Edition · The Beagle Post</span>
          <span>{hasName ? `For ${cleanName} · Dec 25` : 'Dec 25 Birthday · Dec 1–25'}</span>
        </div>

        {/* Large Illustrated Peanuts Opening Panel */}
        <div
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setParallax({ x: 0, y: 0 })}
          className="relative w-full comic-panel bg-[#FAF7F0] p-3 sm:p-5 overflow-hidden"
        >
          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] border-2 border-[#1A1917] bg-[#F7F2E6] overflow-hidden">
            {/* Illustrated sky backdrop with drifting clouds + subtle parallax */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[55%] bg-gradient-to-b from-[#ECE6D5]/70 to-transparent pointer-events-none"
            />
            {/* Hand-drawn festive birthday bunting garland along the top border */}
            <svg
              viewBox="0 0 800 54"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-x-0 top-0 w-full h-9 sm:h-11 pointer-events-none z-20"
              fill="none"
            >
              <path
                d="M0 4 Q200 32 400 10 T800 4"
                stroke="#1A1917"
                strokeWidth="2"
              />
              {[
                { x: 40, y: 11, color: '#D93829' },
                { x: 108, y: 17, color: '#F4C430' },
                { x: 178, y: 20, color: '#2F6B3B' },
                { x: 250, y: 19, color: '#D93829' },
                { x: 322, y: 15, color: '#F4C430' },
                { x: 400, y: 10, color: '#2F6B3B' },
                { x: 478, y: 14, color: '#D93829' },
                { x: 552, y: 18, color: '#F4C430' },
                { x: 626, y: 19, color: '#2F6B3B' },
                { x: 700, y: 15, color: '#D93829' },
                { x: 760, y: 9, color: '#F4C430' },
              ].map((flag, i) => (
                <path
                  key={i}
                  d={`M${flag.x - 16} ${flag.y} L${flag.x + 16} ${flag.y} L${flag.x} ${flag.y + 24} Z`}
                  fill={flag.color}
                  stroke="#1A1917"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  opacity="0.92"
                />
              ))}
            </svg>
            <div
              style={{
                transform: `translate(${parallax.x * -14}px, ${parallax.y * -8}px)`,
                transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="absolute top-4 left-[6%] pointer-events-none"
            >
              <ComicCloud className="w-24 sm:w-32 opacity-90 animate-cloud-drift" />
            </div>
            <div
              style={{
                transform: `translate(${parallax.x * -18}px, ${parallax.y * -10}px)`,
                transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="hidden sm:block absolute top-8 right-[10%] pointer-events-none"
            >
              <ComicCloud className="w-28 opacity-85 animate-cloud-drift" />
            </div>

            {/* Quietly hidden interactive Woodstock (no sparkles—tap twice to discover!) */}
            <button
              type="button"
              onClick={handleWoodstockTap}
              aria-label="Woodstock flying near the clouds"
              style={{
                transform: `translate(${parallax.x * 16}px, ${parallax.y * 12}px)`,
                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="group absolute top-9 left-[22%] sm:left-[26%] z-30 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D93829]"
            >
              <div
                key={woodstockHop}
                className={`animate-woodstock-flutter group-hover:scale-110 transition-transform ${
                  woodstockHop > 0 ? 'animate-shake-wobble' : ''
                }`}
              >
                <WoodstockFlutter className="w-12 h-11 sm:w-14 sm:h-12" />
              </div>
            </button>

            {/* Central Snoopy & Doghouse / Sleepy Resting Artwork with subtle depth */}
            <button
              type="button"
              onClick={handleSnoopyTap}
              aria-label="Snoopy resting on his red doghouse"
              className="w-full h-full flex items-center justify-center overflow-hidden cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#D93829]"
            >
              <img
                src={COMIC_ASSETS.doghouse}
                alt="Snoopy resting happily on top of his red doghouse with Woodstock nearby"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="sync"
                style={{
                  transform: `scale(1.14) translate(${parallax.x * -6}px, ${parallax.y * -5}px)`,
                  transition: 'opacity 500ms ease, transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className={`w-full h-full object-cover object-center mix-blend-multiply ${
                  restingPose === 'smile' ? 'opacity-100' : 'opacity-0 absolute inset-0'
                }`}
              />
              <img
                src={COMIC_ASSETS.openingSleepy}
                alt="Snoopy yawning peacefully in bed beside Woodstock"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="sync"
                style={{
                  transform: `scale(1.14) translate(${parallax.x * -6}px, ${parallax.y * -5}px)`,
                  transition: 'opacity 500ms ease, transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className={`w-full h-full object-cover object-center mix-blend-multiply ${
                  restingPose === 'sleepy' ? 'opacity-100' : 'opacity-0 absolute inset-0'
                }`}
              />
            </button>

            {/* Snoopy's Comic Speech-Bubble CTA anchored directly in the illustrated scene */}
            <button
              type="button"
              onClick={handleEnter}
              className="group absolute top-[12%] right-[5%] sm:top-[15%] sm:right-[8%] z-30 bg-[#FAF7F0] hover:bg-[#FFF8DF] text-[#1A1917] border-2 border-[#1A1917] rounded-[26px] px-5 sm:px-7 py-2.5 sm:py-3 shadow-[3px_3px_0px_#1A1917] hover:shadow-[5px_5px_0px_#D93829] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D93829] animate-gentle-bob"
            >
              <span className="flex items-center gap-2 font-hand text-xl sm:text-2xl leading-none whitespace-nowrap">
                <span className="group-hover:text-[#D93829] transition-colors">
                  Come on in!
                </span>
                <span
                  aria-hidden="true"
                  className="text-[#D93829] group-hover:translate-x-1 transition-transform"
                >
                  →
                </span>
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 20"
                className="w-5 h-4 absolute -bottom-[15px] left-5 sm:left-6 pointer-events-none"
                fill="none"
              >
                <path
                  d="M2 0 L8 17 L18 0"
                  fill="#FAF7F0"
                  className="group-hover:fill-[#FFF8DF] transition-colors"
                />
                <path
                  d="M2 0 L8 17 L18 0"
                  stroke="#1A1917"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {/* Drifting animated Zzz... when Snoopy naps */}
            {restingPose === 'sleepy' && (
              <div
                aria-hidden="true"
                className="absolute top-[18%] left-[9%] sm:left-[13%] z-20 pointer-events-none flex items-end gap-1"
              >
                <span className="font-hand text-base text-[#1A1917]/75 animate-zzz-rise">
                  z
                </span>
                <span
                  className="font-hand text-lg text-[#1A1917]/80 animate-zzz-rise"
                  style={{ animationDelay: '0.7s' }}
                >
                  Z
                </span>
                <span
                  className="font-hand text-xl text-[#1A1917]/85 animate-zzz-rise"
                  style={{ animationDelay: '1.4s' }}
                >
                  Z
                </span>
              </div>
            )}

            {/* Swaying foreground meadow daisies with parallax */}
            <div
              style={{
                transform: `translate(${parallax.x * 10}px, ${parallax.y * 6}px)`,
                transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="hidden sm:block absolute bottom-2 left-5 pointer-events-none z-20"
            >
              <ComicDaisy className="w-10 h-12 animate-flower-sway" />
            </div>
            <div
              style={{
                transform: `translate(${parallax.x * 12}px, ${parallax.y * 6}px)`,
                transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="hidden sm:block absolute bottom-2 right-6 pointer-events-none z-20"
            >
              <ComicDaisy className="w-9 h-11 animate-flower-sway" />
            </div>
          </div>

          {/* Handwritten Sunday Strip Caption Bar */}
          <div className="pt-4 pb-1 px-2 text-center">
            <h1
              className="font-hand text-3xl sm:text-4xl text-[#1A1917] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {greetingText}
            </h1>
            <p className="text-xs sm:text-sm text-[#5C5852] mt-1">
              {snoopyGreeting ||
                (hasName
                  ? `Made especially for ${cleanName} — step inside when you’re ready.`
                  : 'Twenty-five days of mail, quiet corners, and a few surprises tucked out of sight.')}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
