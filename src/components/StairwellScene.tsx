import {
  ArrowLeft,
  Check,
  Heart,
  Lamp,
  Lightbulb,
  MessageCircleHeart,
  Pencil,
  Plus,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { COMIC_ASSETS } from '../types';
import { SnoopySketchSmall, WoodstockFlutter } from './PeanutsDrawings';

interface StairwellSceneProps {
  onBack: () => void;
  onCelebrate: () => void;
  onDiscoverSecret: (id: string) => void;
}

type StairwellLighting = 'bright' | 'warm' | 'exit';

interface StairwellHotspotInfo {
  id: string;
  kicker: string;
  title: string;
  body: string;
  snoopyLine: string;
}

interface StairwellMemoryNote {
  id: string;
  text: string;
  dateLabel: string;
  color: string;
}

interface FloatingHeart {
  id: number;
  leftPct: number;
  delayMs: number;
}

const STAIRWELL_STATE_KEY = 'beagle_post_stairwell_state_v1';

const HOTSPOTS: Record<string, StairwellHotspotInfo> = {
  mugs: {
    id: 'mugs',
    kicker: 'Step 3 · Our Usual Sip',
    title: 'Two Mugs on Cold Concrete',
    body: "Nothing says cozy quite like balancing two warm ceramic mugs on the plaid blanket inside an emergency stairwell so nobody kicks them over when we start laughing too hard.",
    snoopyLine: 'Watch your elbow—that mug is sacred.',
  },
  blanket: {
    id: 'blanket',
    kicker: 'Concrete Steps',
    title: 'Sitting Until Our Legs Fall Asleep',
    body: "The whole point of bringing a plaid blanket into a fire-exit stairwell is pretending the concrete step is a five-star sofa. Five minutes turns into two hours and neither of us wants to get up first.",
    snoopyLine: 'Certified warmer than bare cinderblock.',
  },
  fireDoor: {
    id: 'fireDoor',
    kicker: 'Emergency Door · No Alarms Please',
    title: 'Basically Our Private Room',
    body: "Nobody uses the fire-exit stairwell unless there's an emergency—which is literally why it's the best hangout spot in the entire giant apartment. Just us, the push-bar door, and zero interruptions.",
    snoopyLine: 'Please do not lean on the silver panic bar.',
  },
  exitSign: {
    id: 'exitSign',
    kicker: 'Overhead Ambient Lighting',
    title: 'The Iconic Red EXIT Glow',
    body: "Who needs fancy mood lamps when you have a buzzing red emergency EXIT sign casting the weirdest, coziest glow down the concrete landing? Switch off the ceiling tube to see it shine.",
    snoopyLine: 'Five-star emergency lighting.',
  },
  pipes: {
    id: 'pipes',
    kicker: 'Cinderblock Corner',
    title: 'Best Echo in the Building',
    body: "Every whisper, giggle, and loud laugh bounces right off these concrete walls and utility pipes. Out of every single room in this huge apartment, this echoey little stairwell still feels the most like ours.",
    snoopyLine: 'Try clapping once—it sounds huge in here.',
  },
};

const CONVERSATION_PROMPTS = [
  "What's the smallest thing that happened today that made you smile?",
  "If we didn't have to leave this fire-exit stairwell all night, what snacks are we grabbing?",
  "What's one silly memory of us you never want to forget?",
  "What's a song that instantly reminds you of us?",
  "When did you first realize we were going to get along this well?",
  "What's one little thing I do that makes you feel really loved?",
  "Where are we taking our next lazy weekend adventure?",
  "If we could replay one random ordinary day together, which one are you picking?",
  "What's the very first thing you want to tell me tomorrow?",
  "On a scale of 1 to Snoopy at suppertime, how happy are you right now?",
  "What's one wish you're secretly hoping comes true next year?",
  "Give me one honest hug right now—no excuses!",
];

const DEFAULT_STAIRWELL_NOTES: StairwellMemoryNote[] = [
  {
    id: 'sw_note_1',
    text: 'Huge apartment, endless rooms—still sitting under the red EXIT sign on the concrete steps together.',
    dateLabel: 'Always',
    color: '#FFF8DF',
  },
  {
    id: 'sw_note_2',
    text: 'For every quick catch-up on the fire-exit stairs that accidentally turned into hours of talking and laughing.',
    dateLabel: 'Our classic move',
    color: '#FDECF0',
  },
  {
    id: 'sw_note_3',
    text: 'Save a corner of the plaid blanket for me by the railing. I love hanging out here with you more than anything.',
    dateLabel: 'With love',
    color: '#EAF5EE',
  },
];

const NOTE_SWATCHES = ['#FFF8DF', '#FDECF0', '#EAF5EE', '#E8F2FA'];

interface SavedStairwellState {
  lighting: StairwellLighting;
  visits: number;
  plaqueText: string;
  plaqueDate: string;
  notes: StairwellMemoryNote[];
}

function loadStairwellState(): SavedStairwellState {
  const fallback: SavedStairwellState = {
    lighting: 'bright',
    visits: 1,
    plaqueText: 'Our Spot · Fire Stairs',
    plaqueDate: 'Always & Forever',
    notes: DEFAULT_STAIRWELL_NOTES,
  };
  try {
    const raw = window.localStorage.getItem(STAIRWELL_STATE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SavedStairwellState> & {
      timeOfDay?: string;
    };
    const mappedLighting: StairwellLighting =
      parsed.lighting === 'bright' ||
      parsed.lighting === 'warm' ||
      parsed.lighting === 'exit'
        ? parsed.lighting
        : parsed.timeOfDay === 'night'
          ? 'exit'
          : parsed.timeOfDay === 'golden'
            ? 'warm'
            : fallback.lighting;
    return {
      lighting: mappedLighting,
      visits: typeof parsed.visits === 'number' && parsed.visits > 0 ? parsed.visits : 1,
      plaqueText:
        typeof parsed.plaqueText === 'string' && parsed.plaqueText.trim()
          ? parsed.plaqueText.slice(0, 36)
          : fallback.plaqueText,
      plaqueDate:
        typeof parsed.plaqueDate === 'string' && parsed.plaqueDate.trim()
          ? parsed.plaqueDate.slice(0, 28)
          : fallback.plaqueDate,
      notes:
        Array.isArray(parsed.notes) && parsed.notes.length > 0
          ? parsed.notes
          : fallback.notes,
    };
  } catch {
    return fallback;
  }
}

function persistStairwellState(state: SavedStairwellState): void {
  try {
    window.localStorage.setItem(STAIRWELL_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function StairwellScene({
  onBack,
  onCelebrate,
  onDiscoverSecret,
}: StairwellSceneProps) {
  const [saved, setSaved] = useState<SavedStairwellState>(() => loadStairwellState());
  const [quip, setQuip] = useState(
    'Our secret fire-exit hangout—tap the ceiling light, switch, EXIT sign, red door, mugs, or Snoopy!'
  );
  const [activeInfo, setActiveInfo] = useState<StairwellHotspotInfo | null>(null);
  const [editingPlaque, setEditingPlaque] = useState(false);
  const [draftPlaqueText, setDraftPlaqueText] = useState(saved.plaqueText);
  const [draftPlaqueDate, setDraftPlaqueDate] = useState(saved.plaqueDate);

  const [promptIdx, setPromptIdx] = useState(0);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [showSteam, setShowSteam] = useState(false);
  const [woodstockBounce, setWoodstockBounce] = useState(false);
  const [doorShake, setDoorShake] = useState(false);

  const [draftNote, setDraftNote] = useState('');
  const [draftNoteColor, setDraftNoteColor] = useState(NOTE_SWATCHES[0]);

  const updateSaved = (updater: (prev: SavedStairwellState) => SavedStairwellState) => {
    setSaved((prev) => {
      const next = updater(prev);
      persistStairwellState(next);
      return next;
    });
  };

  useEffect(() => {
    if (!activeInfo && !editingPlaque) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveInfo(null);
        setEditingPlaque(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeInfo, editingPlaque]);

  const spawnHearts = () => {
    const base = Date.now();
    const batch: FloatingHeart[] = [0, 1, 2, 3].map((i) => ({
      id: base + i,
      leftPct: 56 + (i - 1.5) * 3.8,
      delayMs: i * 110,
    }));
    setHearts((prev) => [...prev, ...batch]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !batch.some((b) => b.id === h.id)));
    }, 1500);
  };

  const handleSitWithSnoopy = () => {
    spawnHearts();
    onCelebrate();
    updateSaved((prev) => ({ ...prev, visits: prev.visits + 1 }));
    setQuip('Snoopy pats the concrete step beside him. Always saving your spot on the plaid blanket!');
  };

  const handleCycleLighting = () => {
    const order: StairwellLighting[] = ['bright', 'warm', 'exit'];
    const next = order[(order.indexOf(saved.lighting) + 1) % order.length];
    updateSaved((prev) => ({ ...prev, lighting: next }));
    setQuip(
      next === 'bright'
        ? 'Overhead fluorescent tube switched on—classic apartment fire stairwell!'
        : next === 'warm'
          ? 'Soft late-evening glow settling over the cinderblock walls.'
          : 'Ceiling light off! Just the glowing red EXIT sign lighting up our hangout spot.'
    );
  };

  const handleToggleExitOnly = () => {
    const next: StairwellLighting = saved.lighting === 'exit' ? 'bright' : 'exit';
    updateSaved((prev) => ({ ...prev, lighting: next }));
    setQuip(
      next === 'exit'
        ? 'Just the red EXIT glow now—feels like our own secret late-night bunker.'
        : 'Fluorescent tube back on!'
    );
  };

  const handleMugsClick = () => {
    setShowSteam(true);
    setActiveInfo(HOTSPOTS.mugs);
    setQuip('Two steaming mugs carefully balanced on the plaid blanket.');
    window.setTimeout(() => setShowSteam(false), 2600);
  };

  const handleFireDoorClick = () => {
    setDoorShake(true);
    setActiveInfo(HOTSPOTS.fireDoor);
    setQuip("Don't push the silver bar unless you want the whole building hearing us!");
    window.setTimeout(() => setDoorShake(false), 500);
  };

  const handleWoodstockClick = () => {
    setWoodstockBounce(true);
    setQuip('Woodstock sits lookout on the metal rail in case anyone actually opens the stairwell door!');
    window.setTimeout(() => setWoodstockBounce(false), 600);
  };

  const handleOpenPlaqueEditor = () => {
    setDraftPlaqueText(saved.plaqueText);
    setDraftPlaqueDate(saved.plaqueDate);
    setEditingPlaque(true);
  };

  const handleSavePlaque = (e: FormEvent) => {
    e.preventDefault();
    const cleanText = draftPlaqueText.trim().slice(0, 36) || 'Our Spot · Fire Stairs';
    const cleanDate = draftPlaqueDate.trim().slice(0, 28) || 'Always & Forever';
    updateSaved((prev) => ({ ...prev, plaqueText: cleanText, plaqueDate: cleanDate }));
    setEditingPlaque(false);
    setQuip(`Updated your cinderblock wall note to "${cleanText}"!`);
  };

  const handleDrawPrompt = () => {
    let nextIdx = Math.floor(Math.random() * CONVERSATION_PROMPTS.length);
    if (nextIdx === promptIdx && CONVERSATION_PROMPTS.length > 1) {
      nextIdx = (nextIdx + 1) % CONVERSATION_PROMPTS.length;
    }
    setPromptIdx(nextIdx);
  };

  const handleAddNote = (e: FormEvent) => {
    e.preventDefault();
    const clean = draftNote.trim().slice(0, 220);
    if (!clean) return;
    const nowLabel = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    const entry: StairwellMemoryNote = {
      id: `sw_${Date.now()}`,
      text: clean,
      dateLabel: nowLabel,
      color: draftNoteColor,
    };
    updateSaved((prev) => ({ ...prev, notes: [entry, ...prev.notes] }));
    setDraftNote('');
    setQuip('Taped a new memory right onto the cinderblock wall!');
  };

  const handleDeleteNote = (id: string) => {
    updateSaved((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
  };

  const lightOverlayClass =
    saved.lighting === 'bright'
      ? 'bg-transparent'
      : saved.lighting === 'warm'
        ? 'bg-amber-400/18 mix-blend-multiply'
        : 'bg-[#120E14]/58';

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1A1917] pb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-hand text-xl text-[#1A1917] hover:text-[#D93829] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Neighbourhood</span>
          </button>

          <div className="text-right">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
              The Fire-Exit Stairwell
            </h1>
            <p className="text-xs font-mono text-[#5C5852]">
              Huge apartment. Emergency stairs. Our favorite hangout.
            </p>
          </div>
        </header>

        {/* Interactive Illustrated Concrete Fire-Exit Stairwell Stage */}
        <section className="comic-panel bg-[#FAF7F0] p-3 sm:p-4 flex flex-col gap-3">
          <div
            className={`relative aspect-[4/3] w-full border-2 border-[#1A1917] overflow-hidden bg-[#ECE6D8] ${
              doorShake ? 'animate-shake-wobble' : ''
            }`}
          >
            <img
              src={COMIC_ASSETS.peanutsStairwell}
              alt="Snoopy smiling peacefully on the concrete steps of an emergency fire-exit stairwell with Woodstock on the pipe rail, a red push-bar fire door, glowing EXIT sign, two mugs, and a plaid blanket"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover select-none"
              draggable={false}
            />

            {/* Dynamic Lighting Overlay */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 pointer-events-none transition-colors duration-500 ${lightOverlayClass}`}
            />

            {/* Dramatic Red EXIT Sign Glow When Lights Are Off or Warm */}
            <div
              aria-hidden="true"
              style={{
                left: '68%',
                top: '17.5%',
                background:
                  saved.lighting === 'exit'
                    ? 'radial-gradient(circle, rgba(255,68,51,0.72) 0%, rgba(217,56,41,0.34) 38%, rgba(217,56,41,0) 72%)'
                    : 'radial-gradient(circle, rgba(255,80,60,0.32) 0%, rgba(217,56,41,0) 65%)',
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-500 ${
                saved.lighting === 'exit' ? 'w-[46%] h-[42%] animate-pulse' : 'w-[22%] h-[20%]'
              }`}
            />

            {/* Soft Overhead Fluorescent Light Beam when Bright */}
            {saved.lighting === 'bright' && (
              <div
                aria-hidden="true"
                style={{
                  left: '56%',
                  top: '10%',
                  background:
                    'radial-gradient(ellipse at top, rgba(255,253,240,0.36) 0%, rgba(255,253,240,0) 70%)',
                }}
                className="absolute -translate-x-1/2 w-[52%] h-[32%] pointer-events-none"
              />
            )}

            {/* Cozy Steam Rising from the Two Mugs */}
            {showSteam && (
              <div
                aria-hidden="true"
                style={{ left: '67.5%', top: '59%' }}
                className="absolute pointer-events-none flex gap-3 text-white font-display text-lg animate-note-float drop-shadow-[0_1px_2px_rgba(26,25,23,0.65)]"
              >
                <span>~</span>
                <span className="mt-2">~</span>
              </div>
            )}

            {/* Floating Hearts When Sitting Beside Snoopy */}
            {hearts.map((h) => (
              <span
                key={h.id}
                aria-hidden="true"
                style={{
                  left: `${h.leftPct}%`,
                  top: '48%',
                  animationDelay: `${h.delayMs}ms`,
                }}
                className="absolute text-[#D93829] pointer-events-none animate-note-float drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]"
              >
                <Heart className="w-5 h-5 fill-[#D93829]" />
              </span>
            ))}

            {/* --- Interactive Hotspots Mapped Precisely to the Fire-Exit Stairwell --- */}
            {/* 1. Overhead Fluorescent Ceiling Light */}
            <button
              type="button"
              onClick={handleCycleLighting}
              aria-label="Toggle ceiling fluorescent light"
              style={{ left: '47%', top: '6%', width: '19%', height: '8%' }}
              className="absolute rounded cursor-pointer hover:bg-white/20 transition-colors"
              title="Tap to change stairwell lighting"
            />

            {/* 2. Glowing Red EXIT Sign */}
            <button
              type="button"
              onClick={() => {
                setActiveInfo(HOTSPOTS.exitSign);
                setQuip('That glowing red EXIT sign gives this stairwell unmatched ambiance.');
              }}
              aria-label="Inspect the red EXIT sign"
              style={{ left: '62.5%', top: '12%', width: '12%', height: '11%' }}
              className="absolute rounded cursor-pointer hover:bg-[#D93829]/20 transition-colors"
              title="Glowing red EXIT sign"
            />

            {/* 3. Wall Light Switch */}
            <button
              type="button"
              onClick={handleToggleExitOnly}
              aria-label="Flip the stairwell light switch"
              style={{ left: '55.5%', top: '37%', width: '5%', height: '7%' }}
              className="absolute rounded cursor-pointer hover:bg-white/25 transition-colors"
              title="Flip light switch"
            />

            {/* 4. Heavy Red Metal Fire Door */}
            <button
              type="button"
              onClick={handleFireDoorClick}
              aria-label="Check the red emergency fire door"
              style={{ left: '60.5%', top: '23%', width: '16.5%', height: '37%' }}
              className="absolute rounded cursor-pointer hover:bg-white/10 transition-colors"
              title="Emergency Exit Door"
            />

            {/* 5. Snoopy Sitting on the Concrete Steps */}
            <button
              type="button"
              onClick={handleSitWithSnoopy}
              aria-label="Sit beside Snoopy on the concrete steps"
              style={{ left: '54%', top: '49%', width: '14%', height: '26%' }}
              className="absolute rounded-2xl cursor-pointer hover:bg-white/15 transition-colors"
              title="Sit right beside Snoopy"
            />

            {/* 6. Woodstock on the Metal Pipe Railing */}
            <button
              type="button"
              onClick={handleWoodstockClick}
              aria-label="Say hi to Woodstock on the pipe rail"
              style={{ left: '42.5%', top: '46.5%', width: '7%', height: '13%' }}
              className={`absolute rounded-full cursor-pointer hover:bg-white/15 transition-transform ${
                woodstockBounce ? 'animate-bounce' : ''
              }`}
              title="Say hi to Woodstock"
            />

            {/* 7. Two Ceramic Mugs */}
            <button
              type="button"
              onClick={handleMugsClick}
              aria-label="Inspect the two ceramic mugs"
              style={{ left: '65.5%', top: '63.5%', width: '9.5%', height: '11.5%' }}
              className="absolute rounded-xl cursor-pointer hover:bg-white/20 transition-colors"
              title="Two mugs on the plaid blanket"
            />

            {/* 8. Folded Plaid Blanket */}
            <button
              type="button"
              onClick={() => {
                setActiveInfo(HOTSPOTS.blanket);
                setQuip('Our cozy plaid blanket draped over the cold concrete step.');
              }}
              aria-label="Inspect the plaid blanket"
              style={{ left: '64%', top: '71%', width: '21%', height: '12%' }}
              className="absolute rounded-xl cursor-pointer hover:bg-white/15 transition-colors"
              title="Plaid blanket seat cushion"
            />

            {/* 9. Left Concrete Wall Utility Pipes */}
            <button
              type="button"
              onClick={() => {
                setActiveInfo(HOTSPOTS.pipes);
                setQuip('Classic giant apartment utility pipes—and the best echo in town.');
              }}
              aria-label="Inspect the concrete stairwell utility pipes"
              style={{ left: '4%', top: '16%', width: '12%', height: '65%' }}
              className="absolute rounded-lg cursor-pointer hover:bg-white/10 transition-colors"
              title="Echoey stairwell corner"
            />

            {/* 10. Right Cinderblock Wall (Write / Edit Initials!) */}
            <button
              type="button"
              onClick={handleOpenPlaqueEditor}
              aria-label="Write your initials on the cinderblock wall"
              style={{ left: '78.5%', top: '18%', width: '16%', height: '48%' }}
              className="absolute rounded-lg cursor-pointer hover:bg-white/10 transition-colors"
              title="Write your initials on the wall"
            />

            {/* 11. Quietly Hidden Folded Note Tucked on the Bottom Concrete Step */}
            <button
              type="button"
              onClick={() => {
                onCelebrate();
                onDiscoverSecret('secret_stairwell_note');
              }}
              aria-label="Tiny folded note tucked by the bottom concrete step"
              style={{ left: '37%', top: '86%' }}
              className="absolute w-7 h-5 bg-[#FFFDF7]/90 border border-[#1A1917] shadow-[1px_1px_0px_#1A1917] -rotate-6 hover:scale-125 hover:rotate-0 transition-transform cursor-pointer opacity-80 hover:opacity-100"
              title="Something tucked under the bottom step..."
            />

            {/* Taped Cinderblock Wall Note / Plaque */}
            <button
              type="button"
              onClick={handleOpenPlaqueEditor}
              className="absolute top-3 left-3 bg-[#FFFDF7]/95 border-2 border-[#1A1917] px-3 py-1.5 shadow-[2px_2px_0px_#1A1917] -rotate-1 hover:rotate-0 transition-transform cursor-pointer text-left max-w-[42%]"
            >
              <p className="font-hand text-base sm:text-lg text-[#1A1917] leading-none truncate">
                {saved.plaqueText}
              </p>
              <p className="text-[10px] font-mono text-[#D93829] mt-0.5 truncate">
                {saved.plaqueDate} · tap to edit
              </p>
            </button>
          </div>

          {/* Stable Dialogue Strip & Room Lighting Controls */}
          <div className="bg-[#FFFDF7] border-[1.5px] border-[#1A1917] px-4 py-2.5 flex items-center gap-3 min-h-[56px]">
            <SnoopySketchSmall className="w-10 h-10 shrink-0" />
            <p className="font-hand text-lg text-[#1A1917] leading-snug flex-1">
              {quip}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSitWithSnoopy}
                className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5" />
                <span>Sit With Snoopy</span>
              </button>

              <button
                type="button"
                onClick={handleCycleLighting}
                className="comic-btn-secondary px-3.5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {saved.lighting === 'exit' ? (
                  <Lamp className="w-3.5 h-3.5 text-[#D93829]" />
                ) : (
                  <Lightbulb className="w-3.5 h-3.5 text-[#C98A1C]" />
                )}
                <span>
                  {saved.lighting === 'bright'
                    ? 'Hall Light On'
                    : saved.lighting === 'warm'
                      ? 'Warm Evening'
                      : 'EXIT Glow Only'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleOpenPlaqueEditor}
                className="comic-btn-secondary px-3.5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Wall Initials</span>
              </button>
            </div>

            <span className="text-xs font-mono text-[#5C5852] tabular-nums">
              Hangouts here: {saved.visits}
            </span>
          </div>
        </section>

        {/* Bottom Cozy Duo: Conversation Jar + Stairwell Memory Wall */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 comic-panel bg-[#FFFDF7] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#1A1917]/20 pb-2.5">
              <div className="flex items-center gap-2">
                <MessageCircleHeart className="w-5 h-5 text-[#D93829]" />
                <h2 className="font-display text-xl font-bold text-[#1A1917]">
                  Sit &amp; Talk Jar
                </h2>
              </div>
              <WoodstockFlutter className="w-9 h-8" />
            </div>

            <p className="text-xs font-mono text-[#5C5852]">
              Little questions for our fire-exit stairwell talks.
            </p>

            <div className="bg-[#FFF8DF] border-2 border-[#1A1917] shadow-[3px_3px_0px_#1A1917] p-5 min-h-[120px] flex items-center justify-center text-center -rotate-[0.8deg]">
              <p className="font-hand text-2xl text-[#1A1917] leading-snug">
                &ldquo;{CONVERSATION_PROMPTS[promptIdx]}&rdquo;
              </p>
            </div>

            <button
              type="button"
              onClick={handleDrawPrompt}
              className="comic-btn-secondary w-full py-2.5 rounded text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Pull Another Prompt</span>
            </button>
          </section>

          <section className="lg:col-span-7 comic-panel bg-[#FAF7F0] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#1A1917]/20 pb-2.5">
              <h2 className="font-display text-xl font-bold text-[#1A1917]">
                Taped on the Cinderblock Wall
              </h2>
              <span className="text-xs font-mono text-[#5C5852] tabular-nums">
                {saved.notes.length} note{saved.notes.length === 1 ? '' : 's'}
              </span>
            </div>

            <form onSubmit={handleAddNote} className="flex flex-col gap-2.5">
              <textarea
                rows={2}
                maxLength={220}
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="Write a little memory from our fire-exit stairwell hangouts..."
                className="w-full px-3 py-2 text-base font-hand bg-white border-[1.5px] border-[#1A1917]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {NOTE_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      aria-label={`Sticky note color ${swatch}`}
                      onClick={() => setDraftNoteColor(swatch)}
                      style={{ backgroundColor: swatch }}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                        draftNoteColor === swatch
                          ? 'border-[#D93829] scale-110'
                          : 'border-[#1A1917]'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tape Note</span>
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {saved.notes.map((note, idx) => (
                <article
                  key={note.id}
                  style={{ backgroundColor: note.color }}
                  className={`border-[1.5px] border-[#1A1917] shadow-[2px_2px_0px_#1A1917] p-3.5 flex flex-col justify-between gap-2 relative ${
                    idx % 2 === 0 ? '-rotate-[0.6deg]' : 'rotate-[0.6deg]'
                  }`}
                >
                  <p className="font-hand text-lg text-[#1A1917] leading-snug pr-5">
                    {note.text}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-[#5C5852]">
                      {note.dateLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(note.id)}
                      aria-label="Remove note"
                      className="text-[#5C5852] hover:text-[#D93829] cursor-pointer p-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Hotspot Story Modal */}
        {activeInfo &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={activeInfo.title}
              onClick={() => setActiveInfo(null)}
              className="fixed inset-0 z-[60] bg-[#1A1917]/70 flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="comic-panel bg-[#FFFDF7] max-w-md w-full p-6 relative animate-letter-unfold flex flex-col gap-3"
              >
                <button
                  type="button"
                  onClick={() => setActiveInfo(null)}
                  aria-label="Close note"
                  className="absolute top-3.5 right-3.5 w-8 h-8 border border-[#1A1917] bg-white hover:bg-[#F2ECE1] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono uppercase tracking-wider text-[#D93829] font-semibold">
                  {activeInfo.kicker}
                </span>
                <h3 className="font-display text-2xl font-bold text-[#1A1917] pr-6">
                  {activeInfo.title}
                </h3>
                <p className="font-hand text-xl text-[#1A1917] leading-relaxed">
                  {activeInfo.body}
                </p>
                <div className="mt-1 pt-3 border-t border-[#1A1917]/15 flex items-center gap-2.5">
                  <SnoopySketchSmall className="w-9 h-9 shrink-0" />
                  <p className="font-hand text-base text-[#5C5852]">
                    {activeInfo.snoopyLine}
                  </p>
                </div>
              </div>
            </div>,
            document.body
          )}

        {/* Edit Wall Initials Modal */}
        {editingPlaque &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Edit Stairwell Wall Note"
              onClick={() => setEditingPlaque(false)}
              className="fixed inset-0 z-[60] bg-[#1A1917]/70 flex items-center justify-center p-4"
            >
              <form
                onSubmit={handleSavePlaque}
                onClick={(e) => e.stopPropagation()}
                className="comic-panel bg-[#FAF7F0] max-w-sm w-full p-6 flex flex-col gap-4 animate-letter-unfold"
              >
                <div className="flex items-center justify-between border-b border-[#1A1917]/20 pb-2">
                  <h3 className="font-display text-xl font-bold text-[#1A1917]">
                    Mark Your Spot
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingPlaque(false)}
                    aria-label="Close"
                    className="w-8 h-8 border border-[#1A1917] bg-white hover:bg-[#F2ECE1] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Initials / Spot Label
                  </label>
                  <input
                    type="text"
                    maxLength={36}
                    value={draftPlaqueText}
                    onChange={(e) => setDraftPlaqueText(e.target.value)}
                    placeholder="e.g., Us · Fire Stairs"
                    className="w-full px-3 py-2 text-base font-hand bg-white border border-[#1A1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Date or Little Note
                  </label>
                  <input
                    type="text"
                    maxLength={28}
                    value={draftPlaqueDate}
                    onChange={(e) => setDraftPlaqueDate(e.target.value)}
                    placeholder="e.g., Always & Forever"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#1A1917]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingPlaque(false)}
                    className="comic-btn-secondary px-4 py-2 rounded text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="comic-btn-primary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>
              </form>
            </div>,
            document.body
          )}
      </div>
    </main>
  );
}
