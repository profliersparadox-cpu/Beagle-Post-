export function ComicCloud({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 60" fill="none" aria-hidden="true" className={className}>
      <path
        d="M22 44C13 44 8 38 9 31C10 25 16 21 23 22C27 12 40 8 52 13C58 7 71 7 79 14C87 10 99 13 103 22C113 21 122 26 123 34C124 41 116 45 107 44H22Z"
        fill="#FFFFFF"
        stroke="#1A1917"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M26 39H104" stroke="#1A1917" strokeWidth="1.4" strokeLinecap="round" opacity="0.25" />
    </svg>
  );
}

export function WoodstockFlutter({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 64" fill="none" aria-hidden="true" className={className}>
      {/* Flutter motion lines */}
      <path d="M10 24C14 19 19 18 22 20" stroke="#1A1917" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M52 18C56 17 61 20 62 24" stroke="#1A1917" strokeWidth="1.8" strokeLinecap="round" />
      {/* Yellow body & head */}
      <path
        d="M31 24C28 19 31 12 37 12C43 12 48 16 48 22C53 23 56 26 53 30C49 33 44 33 41 33C41 39 43 45 38 49C33 51 28 47 29 41C29 37 31 34 29 31C26 29 27 25 31 24Z"
        fill="#F4C430"
        stroke="#1A1917"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Hair tufts */}
      <path d="M35 12L32 7M38 12L39 6M41 13L45 9" stroke="#1A1917" strokeWidth="2" strokeLinecap="round" />
      {/* Wing */}
      <path
        d="M30 34C22 30 18 35 22 39C25 42 30 39 31 36"
        fill="#F4C430"
        stroke="#1A1917"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Eye & smile */}
      <circle cx="40" cy="20" r="1.7" fill="#1A1917" />
      <path d="M42 25C45 25 49 24 51 23" stroke="#1A1917" strokeWidth="1.8" strokeLinecap="round" />
      {/* Feet */}
      <path d="M33 49L31 55M37 49L39 55" stroke="#1A1917" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SnoopySketchSmall({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
      {/* Head */}
      <path
        d="M25 34C25 20 37 13 50 15C62 17 70 25 71 33C72 39 67 45 58 47C53 48 51 54 48 58C43 63 32 61 27 54C23 48 25 41 25 34Z"
        fill="#FFFFFF"
        stroke="#1A1917"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Black floppy ear */}
      <path
        d="M29 31C21 35 18 47 22 55C25 59 31 58 33 52C35 45 33 34 29 31Z"
        fill="#1A1917"
      />
      {/* Nose */}
      <ellipse cx="70" cy="32" rx="4.5" ry="3.4" fill="#1A1917" />
      {/* Eye & happy smile */}
      <path d="M46 27C48 25 51 25 53 27" stroke="#1A1917" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M48 40C53 42 59 40 62 37" stroke="#1A1917" strokeWidth="2.2" strokeLinecap="round" />
      {/* Red collar */}
      <path d="M32 58C38 61 44 61 49 58" stroke="#D93829" strokeWidth="4.2" strokeLinecap="round" />
    </svg>
  );
}

export function ComicDaisy({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 64" fill="none" aria-hidden="true" className={className}>
      <path d="M28 32V60" stroke="#2F6B3B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M28 48C22 47 18 43 18 40C23 40 27 43 28 48Z" fill="#63A355" stroke="#1A1917" strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="28" cy="14" rx="4.5" ry="7.5" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2" />
      <ellipse cx="28" cy="31" rx="4.5" ry="7.5" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2" />
      <ellipse cx="19.5" cy="22.5" rx="7.5" ry="4.5" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2" />
      <ellipse cx="36.5" cy="22.5" rx="7.5" ry="4.5" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2" />
      <circle cx="22" cy="16.5" r="4.5" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2" />
      <circle cx="34" cy="16.5" r="4.5" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2" />
      <circle cx="22" cy="28.5" r="4.5" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2" />
      <circle cx="34" cy="28.5" r="4.5" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2" />
      <circle cx="28" cy="22.5" r="5.2" fill="#F4C430" stroke="#1A1917" strokeWidth="2" />
    </svg>
  );
}

export function ComicEnvelopeArt({
  label,
  isOpen = false,
}: {
  label: string;
  isOpen?: boolean;
}) {
  return (
    <div className="relative bg-[#FAF7F0] border-2 border-[#1A1917] shadow-[4px_4px_0px_#1A1917] p-5 pt-8 flex flex-col justify-between min-h-[172px] overflow-hidden transition-transform duration-150 group-hover:-translate-y-1">
      {/* Inner rising cream paper peek on hover or open */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-4 top-2 h-10 bg-white border-[1.5px] border-[#1A1917] transition-transform duration-300 pointer-events-none ${
          isOpen
            ? '-translate-y-2'
            : 'translate-y-3 group-hover:translate-y-0.5'
        }`}
      />

      {/* Flap */}
      <svg
        viewBox="0 0 240 66"
        fill="none"
        aria-hidden="true"
        className={`w-full h-12 absolute top-0 left-0 pointer-events-none transition-transform duration-300 origin-top z-10 ${
          isOpen ? 'animate-flap-open' : 'group-hover:-translate-y-0.5'
        }`}
      >
        <path
          d="M2 2L120 56L238 2"
          fill="#F2ECE1"
          stroke="#1A1917"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>

      {/* Wax seal / stamp */}
      <div className="flex items-start justify-between relative z-20 mb-3">
        <span
          className={`w-7 h-7 rounded-full bg-[#D93829] border-2 border-[#1A1917] flex items-center justify-center text-[11px] font-hand text-white transition-transform duration-200 ${
            isOpen ? 'scale-75 opacity-40' : 'group-hover:scale-110'
          }`}
        >
          ♥
        </span>
        <div className="w-10 h-11 border-[1.5px] border-[#1A1917] bg-white flex flex-col items-center justify-center p-1">
          <span className="text-[9px] font-mono uppercase tracking-tight text-[#D93829]">
            AIR
          </span>
          <span className="text-[9px] font-mono text-[#1A1917]">MAIL</span>
        </div>
      </div>

      {/* Handwritten label */}
      <div className="relative z-20 text-left">
        <p className="font-hand text-xl sm:text-2xl text-[#1A1917] leading-snug">
          {label}
        </p>
      </div>
    </div>
  );
}

export function EnvelopeOpeningStage({
  label,
}: {
  label: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-md mx-auto py-8 flex flex-col items-center justify-center"
    >
      <div className="relative w-72 sm:w-80 h-48 bg-[#FAF7F0] border-2 border-[#1A1917] shadow-[5px_5px_0px_#1A1917]">
        {/* Letter sliding upward out of envelope */}
        <div className="animate-letter-slide-up absolute inset-x-4 top-2 bottom-4 bg-white border-2 border-[#1A1917] p-4 flex flex-col gap-2 shadow-sm">
          <div className="h-2.5 w-24 bg-[#D93829]/75 rounded-xs" />
          <div className="h-2 w-full bg-[#1A1917]/15 rounded-xs mt-1" />
          <div className="h-2 w-5/6 bg-[#1A1917]/15 rounded-xs" />
          <div className="h-2 w-4/6 bg-[#1A1917]/15 rounded-xs" />
        </div>

        {/* Lower envelope pocket */}
        <svg
          viewBox="0 0 320 150"
          fill="none"
          className="absolute inset-x-0 bottom-0 w-full h-[78%] pointer-events-none z-10"
          preserveAspectRatio="none"
        >
          <path
            d="M0 15L160 105L320 15V150H0V15Z"
            fill="#F2ECE1"
            stroke="#1A1917"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>

        {/* Animated top envelope flap flipping open */}
        <svg
          viewBox="0 0 320 110"
          fill="none"
          className="animate-flap-open absolute inset-x-0 top-0 w-full h-[58%] pointer-events-none z-20"
          preserveAspectRatio="none"
        >
          <path
            d="M2 2L160 98L318 2Z"
            fill="#FAF7F0"
            stroke="#1A1917"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>

        {/* Red heart wax seal popping open */}
        <span className="animate-seal-pop absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-[#D93829] border-2 border-[#1A1917] text-white font-hand text-sm flex items-center justify-center">
          ♥
        </span>

        {/* Envelope label */}
        <p className="absolute bottom-3 inset-x-4 text-center font-hand text-lg text-[#1A1917] z-20 truncate">
          {label}
        </p>
      </div>
    </div>
  );
}

export function PeanutsDivider() {
  return (
    <div aria-hidden="true" className="flex items-center gap-3 my-2">
      <div className="flex-1 h-[1.5px] bg-[#1A1917]/20" />
      <svg viewBox="0 0 40 16" className="w-8 h-3.5 text-[#1A1917]/50" fill="none">
        <path d="M2 8C8 2 14 14 20 8C26 2 32 14 38 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <div className="flex-1 h-[1.5px] bg-[#1A1917]/20" />
    </div>
  );
}
