import { useEffect, useState } from 'react';
import { COMIC_ASSETS } from '../types';
import { ComicCloud, ComicDaisy, WoodstockFlutter } from './PeanutsDrawings';

interface OpeningSceneProps {
  honoreeName: string;
  greetingText: string;
  onEnterNeighbourhood: () => void;
}

export function OpeningScene({
  honoreeName,
  greetingText,
  onEnterNeighbourhood,
}: OpeningSceneProps) {
  const [restingPose, setRestingPose] = useState<'smile' | 'sleepy'>('smile');
  const [transitioning, setTransitioning] = useState(false);

  // Snoopy occasionally changes his resting pose between cozy nap and doghouse smile
  useEffect(() => {
    const interval = window.setInterval(() => {
      setRestingPose((prev) => (prev === 'smile' ? 'sleepy' : 'smile'));
    }, 5200);
    return () => window.clearInterval(interval);
  }, []);

  const cleanName = honoreeName.trim();
  const hasName = cleanName.length > 0 && cleanName.toLowerCase() !== 'you';

  const handleEnter = () => {
    setTransitioning(true);
    window.setTimeout(() => {
      onEnterNeighbourhood();
    }, 220);
  };

  return (
    <main
      className={`min-h-[100dvh] flex flex-col items-center justify-center px-4 py-6 sm:px-8 transition-opacity duration-200 ${
        transitioning ? 'opacity-0 scale-[0.985]' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-4xl flex flex-col items-center gap-6 animate-scene-enter">
        {/* Vintage Sunday Comic Header Line */}
        <div className="w-full flex items-center justify-between text-xs font-mono uppercase tracking-[0.18em] text-[#5C5852] border-b border-[#1A1917]/20 pb-2">
          <span>Sunday Edition</span>
          <span>{hasName ? `For ${cleanName}` : 'Special Keepsake'}</span>
        </div>

        {/* Large Illustrated Peanuts Opening Panel */}
        <div className="relative w-full comic-panel bg-[#FAF7F0] p-3 sm:p-5 overflow-hidden">
          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] border-2 border-[#1A1917] bg-[#F7F2E6] overflow-hidden">
            {/* Illustrated sky backdrop with drifting clouds */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[55%] bg-gradient-to-b from-[#ECE6D5]/65 to-transparent pointer-events-none"
            />
            <ComicCloud className="absolute top-4 left-[6%] w-24 sm:w-32 opacity-90 animate-cloud-drift pointer-events-none" />
            <ComicCloud
              className="hidden sm:block absolute top-8 right-[10%] w-28 opacity-85 animate-cloud-drift pointer-events-none"
            />

            {/* Woodstock occasionally flying near the clouds */}
            <div
              aria-hidden="true"
              className="absolute top-10 left-[22%] sm:left-[26%] z-20 pointer-events-none animate-woodstock-flutter"
            >
              <WoodstockFlutter className="w-12 h-11 sm:w-14 sm:h-12" />
            </div>

            {/* Central Snoopy & Doghouse / Sleepy Resting Artwork (cropped inside frame so paper border doesn't double) */}
            <button
              type="button"
              onClick={() =>
                setRestingPose((prev) => (prev === 'smile' ? 'sleepy' : 'smile'))
              }
              title="Say hello to Snoopy"
              className="w-full h-full flex items-center justify-center overflow-hidden cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#D93829]"
            >
              <img
                src={COMIC_ASSETS.doghouse}
                alt="Snoopy resting happily on top of his red doghouse with Woodstock nearby"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="sync"
                className={`w-full h-full object-cover object-center scale-[1.14] mix-blend-multiply transition-opacity duration-500 ${
                  restingPose === 'smile' ? 'opacity-100' : 'opacity-0 absolute inset-0'
                }`}
              />
              <img
                src={COMIC_ASSETS.openingSleepy}
                alt="Snoopy yawning peacefully in bed beside Woodstock"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="sync"
                className={`w-full h-full object-cover object-center scale-[1.14] mix-blend-multiply transition-opacity duration-500 ${
                  restingPose === 'sleepy' ? 'opacity-100' : 'opacity-0 absolute inset-0'
                }`}
              />
            </button>

            {/* Snoopy's Comic Speech-Bubble CTA anchored directly in the illustrated scene */}
            <button
              type="button"
              onClick={handleEnter}
              className="group absolute top-[12%] right-[5%] sm:top-[15%] sm:right-[8%] z-30 bg-[#FAF7F0] hover:bg-[#FFF8DF] text-[#1A1917] border-2 border-[#1A1917] rounded-[26px] px-5 sm:px-7 py-2.5 sm:py-3 shadow-[3px_3px_0px_#1A1917] hover:shadow-[4px_4px_0px_#D93829] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D93829]"
            >
              <span className="flex items-center gap-2 font-hand text-xl sm:text-2xl leading-none whitespace-nowrap">
                <span className="group-hover:text-[#D93829] transition-colors">
                  Come on in!
                </span>
                <span
                  aria-hidden="true"
                  className="text-[#D93829] group-hover:translate-x-0.5 transition-transform"
                >
                  →
                </span>
              </span>
              {/* Hand-inked comic speech tail pointing down-left toward Snoopy */}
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

            {/* Small quiet Peanuts comic sleepy cue when Snoopy naps */}
            {restingPose === 'sleepy' && (
              <div
                aria-hidden="true"
                className="absolute top-[16%] left-[8%] sm:left-[12%] z-20 pointer-events-none"
              >
                <span className="font-hand text-lg sm:text-xl text-[#1A1917]/80">
                  Zzz...
                </span>
              </div>
            )}

            {/* Swaying foreground meadow daisies */}
            <ComicDaisy className="hidden sm:block absolute bottom-2 left-5 w-10 h-12 animate-flower-sway pointer-events-none z-20" />
            <ComicDaisy className="hidden sm:block absolute bottom-2 right-6 w-9 h-11 animate-flower-sway pointer-events-none z-20" />
          </div>

          {/* Handwritten Sunday Strip Caption Bar */}
          <div className="pt-4 pb-1 px-2 text-center">
            <h1
              className="font-hand text-3xl sm:text-4xl text-[#1A1917] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {greetingText}
            </h1>
            {hasName && (
              <p className="text-sm text-[#5C5852] mt-1">
                Made especially for {cleanName} — click Snoopy’s speech bubble to step inside.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
