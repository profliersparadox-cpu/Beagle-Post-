import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react';
import {
  type MouseEvent as ReactMouseEvent,
  type TouchEvent as ReactTouchEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  playBoingMiss,
  playCrowdCheer,
  playKickThump,
  playPaperRustle,
} from '../utils/soundFx';

interface SnoopyFootballSceneProps {
  onBack: () => void;
  onCelebrate: () => void;
}

type GamePhase = 'aim' | 'flight' | 'result' | 'finished';
type GameMode = 'match' | 'endless';

const BEST_SCORE_KEY = 'beagle_post_soccer_best_v1';
const TOTAL_SHOTS = 5;

// Exact SVG Goal geometry (viewBox 0 0 800 440)
const GOAL_LEFT = 225;
const GOAL_RIGHT = 575;
const GOAL_TOP = 96;
const GOAL_BOTTOM = 226;
const BALL_START_X = 400;
const BALL_START_Y = 374;

function loadBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  } catch {
    return 0;
  }
}

export function SnoopyFootballScene({
  onBack,
  onCelebrate,
}: SnoopyFootballSceneProps) {
  const [mode, setMode] = useState<GameMode>('match');
  const [keeperEnabled, setKeeperEnabled] = useState(true);
  const [phase, setPhase] = useState<GamePhase>('aim');

  const [shotIndex, setShotIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [goals, setGoals] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore());

  // Direct cursor/touch crosshair aiming inside & around the goal
  const [target, setTarget] = useState({ x: 300, y: 142 });
  const [keeperX, setKeeperX] = useState(400);
  const [keeperDive, setKeeperDive] = useState(0);
  const [keeperY, setKeeperY] = useState(178);

  const [ballPos, setBallPos] = useState({ x: BALL_START_X, y: BALL_START_Y, scale: 1, rot: 0 });
  const [flightTrail, setFlightTrail] = useState<Array<{ x: number; y: number }>>([]);
  const [snoopyKicked, setSnoopyKicked] = useState(false);
  const [netRipple, setNetRipple] = useState<{ x: number; y: number; active: boolean }>({
    x: 400,
    y: 160,
    active: false,
  });

  const [resultGood, setResultGood] = useState(false);
  const [resultTitle, setResultTitle] = useState('');
  const [resultSub, setResultSub] = useState('');

  const svgRef = useRef<SVGSVGElement | null>(null);
  const keeperClockRef = useRef(0);
  const lastFrameRef = useRef(0);
  const keeperXRef = useRef(400);
  const phaseRef = useRef<GamePhase>('aim');
  const shotRafRef = useRef<number | null>(null);
  const scoreRef = useRef(0);
  const bestRef = useRef(bestScore);

  phaseRef.current = phase;
  scoreRef.current = score;
  bestRef.current = bestScore;

  // Continuous, buttery-smooth keeper patrol (never teleports across phases!)
  useEffect(() => {
    let rafId = 0;
    lastFrameRef.current = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      if (phaseRef.current === 'aim' && keeperEnabled) {
        const speed = 1.55 + Math.min(shotIndex, 6) * 0.14;
        keeperClockRef.current += dt * speed;
        const nextX = 400 + Math.sin(keeperClockRef.current) * 114;
        keeperXRef.current = nextX;
        setKeeperX(nextX);
        setKeeperY(178 + Math.abs(Math.cos(keeperClockRef.current * 2)) * 2);
        setKeeperDive(0);
      } else if (!keeperEnabled && phaseRef.current === 'aim') {
        keeperXRef.current = 400;
        setKeeperX(400);
        setKeeperDive(0);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [keeperEnabled, shotIndex]);

  useEffect(() => {
    return () => {
      if (shotRafRef.current) cancelAnimationFrame(shotRafRef.current);
    };
  }, []);

  const clientToSvgPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 400, y: 150 };
    const rect = svg.getBoundingClientRect();
    const rawX = ((clientX - rect.left) / rect.width) * 800;
    const rawY = ((clientY - rect.top) / rect.height) * 440;
    return {
      x: Math.max(185, Math.min(615, rawX)),
      y: Math.max(66, Math.min(226, rawY)),
    };
  };

  const shootAt = useCallback(
    (aimX: number, aimY: number) => {
      if (phaseRef.current !== 'aim') return;
      if (shotRafRef.current) cancelAnimationFrame(shotRafRef.current);

      playKickThump();
      setTarget({ x: aimX, y: aimY });
      setSnoopyKicked(true);
      setPhase('flight');
      setFlightTrail([]);
      setNetRipple({ x: aimX, y: aimY, active: false });

      const startKeeperX = keeperXRef.current;
      // Keeper anticipates ~55% of the way toward your shot (fun, fair, and exciting!)
      const reactionReach = 92;
      const desiredX = Math.max(
        GOAL_LEFT + 32,
        Math.min(GOAL_RIGHT - 32, aimX)
      );
      const rawDelta = desiredX - startKeeperX;
      const clampedDelta = Math.max(-reactionReach, Math.min(reactionReach, rawDelta * 0.62));
      const diveEndX = keeperEnabled ? startKeeperX + clampedDelta : 400;
      const diveEndY = aimY < 138 ? 160 : 182;
      const diveAngle = rawDelta > 16 ? 34 : rawDelta < -16 ? -34 : 0;

      // Exact shot classification decided from the actual SVG goal geometry
      const hitCrossbar =
        aimX >= GOAL_LEFT - 6 &&
        aimX <= GOAL_RIGHT + 6 &&
        aimY >= GOAL_TOP - 10 &&
        aimY <= GOAL_TOP + 8;
      const hitPost =
        aimY >= GOAL_TOP - 6 &&
        aimY <= GOAL_BOTTOM &&
        ((aimX >= GOAL_LEFT - 8 && aimX <= GOAL_LEFT + 10) ||
          (aimX >= GOAL_RIGHT - 10 && aimX <= GOAL_RIGHT + 8));
      const overBar = aimY < GOAL_TOP - 10;
      const wideMiss = aimX < GOAL_LEFT - 8 || aimX > GOAL_RIGHT + 8;
      const insideGoal = !overBar && !wideMiss && !hitCrossbar && !hitPost;

      const keeperCatches =
        keeperEnabled &&
        insideGoal &&
        Math.abs(aimX - diveEndX) < 34 &&
        aimY >= diveEndY - 40 &&
        aimY <= GOAL_BOTTOM;

      // Subtle curve (right-footed bend!)
      const curveOffset = aimX < 400 ? -24 : 24;
      const flightDuration = 540;
      const started = performance.now();

      const animate = (now: number) => {
        const t = Math.min(1, (now - started) / flightDuration);
        // Ease-out slightly so the ball snaps fast off Snoopy's foot
        const ease = 1 - Math.pow(1 - t, 1.8);

        const x =
          BALL_START_X +
          (aimX - BALL_START_X) * ease +
          Math.sin(t * Math.PI) * curveOffset;
        const arcLift = 44 + (226 - aimY) * 0.25;
        const y =
          BALL_START_Y +
          (aimY - BALL_START_Y) * ease -
          Math.sin(t * Math.PI) * arcLift;
        const scale = 1 - ease * 0.46;
        const rot = ease * 620;

        setBallPos({ x, y, scale, rot });
        if (Math.floor(t * 20) % 2 === 0) {
          setFlightTrail((prev) => [...prev.slice(-8), { x, y }]);
        }

        if (keeperEnabled) {
          const diveT = Math.min(1, t * 1.12);
          const kx = startKeeperX + (diveEndX - startKeeperX) * diveT;
          const ky = 178 + (diveEndY - 178) * diveT;
          keeperXRef.current = kx;
          setKeeperX(kx);
          setKeeperY(ky);
          setKeeperDive(diveAngle * diveT);
        }

        if (t < 1) {
          shotRafRef.current = requestAnimationFrame(animate);
          return;
        }

        // Play crisp rebound / net-settle animation after impact
        if (keeperCatches) {
          playBoingMiss();
          setStreak(0);
          setResultGood(false);
          setResultTitle('WHAT A SAVE!');
          setResultSub('The keeper got a glove on it—aim for the opposite corner!');
          setBallPos({ x: diveEndX, y: aimY + 12, scale: 0.56, rot: 0 });
        } else if (hitCrossbar || hitPost) {
          playBoingMiss();
          setStreak(0);
          setResultGood(false);
          setResultTitle(hitCrossbar ? 'CLANG! OFF THE BAR!' : 'OFF THE POST!');
          setResultSub('Inches away! Tuck your aim just inside the white frame.');
          // Short bounce-out visual
          setBallPos({
            x: aimX + (aimX < 400 ? -24 : 24),
            y: aimY + 34,
            scale: 0.62,
            rot: 240,
          });
        } else if (overBar) {
          playBoingMiss();
          setStreak(0);
          setResultGood(false);
          setResultTitle('OVER THE BAR!');
          setResultSub('Aim lower inside the white netting to keep the shot down.');
        } else if (wideMiss) {
          playBoingMiss();
          setStreak(0);
          setResultGood(false);
          setResultTitle(aimX < 400 ? 'WIDE LEFT!' : 'WIDE RIGHT!');
          setResultSub('Good grief! Place the crosshair between the two white posts.');
        } else {
          // GOAL! Ripple the net and drop the ball inside the goal
          playCrowdCheer();
          onCelebrate();
          setNetRipple({ x: aimX, y: aimY, active: true });
          const topCorner =
            aimY <= GOAL_TOP + 46 && (aimX <= GOAL_LEFT + 72 || aimX >= GOAL_RIGHT - 72);
          const earned = topCorner ? 4 : 3;
          const nextScore = scoreRef.current + earned;
          setScore(nextScore);
          setGoals((g) => g + 1);
          setStreak((s) => s + 1);
          setResultGood(true);
          setResultTitle(topCorner ? 'TOP BINS! +4 PTS' : 'GOOOAL! +3 PTS');
          setResultSub(
            topCorner
              ? 'Unstoppable rocket into the corner! Woodstock is losing his mind.'
              : 'Ripples the back of the net! Cue the Snoopy happy dance.'
          );
          if (nextScore > bestRef.current) {
            setBestScore(nextScore);
            try {
              window.localStorage.setItem(BEST_SCORE_KEY, String(nextScore));
            } catch {
              // ignore
            }
          }
          // Gentle settle into bottom of the net
          window.setTimeout(() => {
            setBallPos((prev) => ({ ...prev, y: GOAL_BOTTOM - 8, scale: 0.5 }));
          }, 160);
        }

        setPhase('result');
      };

      shotRafRef.current = requestAnimationFrame(animate);
    },
    [keeperEnabled, onCelebrate]
  );

  const handleFieldMouseMove = (e: ReactMouseEvent<SVGSVGElement>) => {
    if (phase !== 'aim') return;
    setTarget(clientToSvgPoint(e.clientX, e.clientY));
  };

  const handleFieldClick = (e: ReactMouseEvent<SVGSVGElement>) => {
    if (phase !== 'aim') return;
    const pt = clientToSvgPoint(e.clientX, e.clientY);
    shootAt(pt.x, pt.y);
  };

  const handleFieldTouchMove = (e: ReactTouchEvent<SVGSVGElement>) => {
    if (phase !== 'aim' || e.touches.length === 0) return;
    const t = e.touches[0];
    setTarget(clientToSvgPoint(t.clientX, t.clientY));
  };

  const handleFieldTouchEnd = () => {
    if (phase !== 'aim') return;
    shootAt(target.x, target.y);
  };

  const handleNextShot = useCallback(() => {
    playPaperRustle();
    setSnoopyKicked(false);
    setKeeperDive(0);
    setNetRipple({ x: 400, y: 160, active: false });
    setFlightTrail([]);
    setBallPos({ x: BALL_START_X, y: BALL_START_Y, scale: 1, rot: 0 });
    if (mode === 'match' && shotIndex + 1 >= TOTAL_SHOTS) {
      setPhase('finished');
      return;
    }
    setShotIndex((i) => i + 1);
    setPhase('aim');
  }, [mode, shotIndex]);

  const handleResetGame = useCallback((nextMode?: GameMode) => {
    playPaperRustle();
    if (shotRafRef.current) cancelAnimationFrame(shotRafRef.current);
    if (nextMode) setMode(nextMode);
    setShotIndex(0);
    setScore(0);
    setGoals(0);
    setStreak(0);
    setSnoopyKicked(false);
    setKeeperDive(0);
    setNetRipple({ x: 400, y: 160, active: false });
    setFlightTrail([]);
    setBallPos({ x: BALL_START_X, y: BALL_START_Y, scale: 1, rot: 0 });
    setPhase('aim');
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (phase === 'aim') shootAt(target.x, target.y);
        else if (phase === 'result') handleNextShot();
        else if (phase === 'finished') handleResetGame();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleNextShot, handleResetGame, phase, shootAt, target.x, target.y]);

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-5xl mx-auto flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1A1917] pb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-hand text-xl text-[#1A1917] hover:text-[#D93829] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Neighbourhood</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
            Snoopy Soccer Shootout
          </h1>
        </header>

        {/* Scoreboard Bar */}
        <section className="comic-panel bg-[#FAF7F0] px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5 font-mono text-xs sm:text-sm">
            <div>
              <span className="text-[#5C5852]">SCORE: </span>
              <strong className="text-[#D93829] text-base tabular-nums">{score}</strong>
            </div>
            <div>
              <span className="text-[#5C5852]">PENALTY: </span>
              <strong className="tabular-nums">
                {mode === 'match'
                  ? `${Math.min(shotIndex + 1, TOTAL_SHOTS)} / ${TOTAL_SHOTS}`
                  : `#${shotIndex + 1}`}
              </strong>
            </div>
            <div>
              <span className="text-[#5C5852]">GOALS: </span>
              <strong className="text-[#2F6B3B] tabular-nums">{goals}</strong>
            </div>
            <div>
              <span className="text-[#5C5852]">STREAK: </span>
              <strong className="tabular-nums">{streak}</strong>
            </div>
            <div className="inline-flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-[#C98A1C]" />
              <span className="text-[#5C5852]">BEST: </span>
              <strong className="tabular-nums">{bestScore}</strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleResetGame(mode === 'match' ? 'endless' : 'match')}
              className="px-2.5 py-1 text-xs font-mono border border-[#1A1917] bg-white hover:bg-[#FFF8DF] cursor-pointer"
            >
              {mode === 'match' ? 'Endless Practice' : '5-Shot Shootout'}
            </button>
            <button
              type="button"
              onClick={() => setKeeperEnabled((k) => !k)}
              className="px-2.5 py-1 text-xs font-mono border border-[#1A1917] bg-white hover:bg-[#FFF8DF] cursor-pointer"
            >
              {keeperEnabled ? 'Keeper On' : 'Open Net'}
            </button>
          </div>
        </section>

        {/* Interactive Click-to-Aim Soccer Pitch */}
        <section className="comic-panel bg-[#FFFDF7] p-3 sm:p-4 flex flex-col gap-4">
          <div className="relative aspect-[800/440] w-full border-2 border-[#1A1917] overflow-hidden select-none">
            <svg
              ref={svgRef}
              viewBox="0 0 800 440"
              onMouseMove={handleFieldMouseMove}
              onClick={handleFieldClick}
              onTouchMove={handleFieldTouchMove}
              onTouchEnd={handleFieldTouchEnd}
              className={`w-full h-full block touch-none ${
                phase === 'aim' ? 'cursor-crosshair' : 'cursor-default'
              }`}
            >
              {/* Sky */}
              <rect x="0" y="0" width="800" height="226" fill="#DCE9EE" />
              <ellipse cx="135" cy="54" rx="44" ry="16" fill="#FFFFFF" stroke="#1A1917" strokeWidth="1.6" />
              <ellipse cx="166" cy="44" rx="26" ry="12" fill="#FFFFFF" stroke="#1A1917" strokeWidth="1.6" />
              <ellipse cx="662" cy="52" rx="46" ry="16" fill="#FFFFFF" stroke="#1A1917" strokeWidth="1.6" />

              {/* Stadium Fence & Cheering Crowd */}
              <rect x="0" y="190" width="800" height="36" fill="#E8DCC4" stroke="#1A1917" strokeWidth="1.8" />
              {Array.from({ length: 24 }).map((_, i) => (
                <circle
                  key={i}
                  cx={28 + i * 32}
                  cy={206 + (i % 2) * 5}
                  r="4.5"
                  fill={['#D93829', '#F4C430', '#2F6B3B', '#5E7C99'][i % 4]}
                  stroke="#1A1917"
                  strokeWidth="1.1"
                />
              ))}

              {/* Lush Striped Grass Pitch */}
              <rect x="0" y="226" width="800" height="214" fill="#6F9F54" />
              <path d="M160 226 H640 L795 440 H5 Z" fill="#7FB262" />
              <path d="M295 226 H505 L560 440 H240 Z" fill="#8DC070" opacity="0.55" />

              {/* Penalty Box Markings */}
              <path
                d="M170 226 L112 318 H688 L630 226"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                opacity="0.9"
              />
              <ellipse cx="400" cy="378" rx="9" ry="4" fill="#FFFFFF" opacity="0.92" />

              {/* Corner Flags */}
              <line x1="78" y1="226" x2="78" y2="196" stroke="#1A1917" strokeWidth="2" />
              <path d="M78 196 L95 202 L78 208 Z" fill="#D93829" stroke="#1A1917" strokeWidth="1.4" />
              <line x1="722" y1="226" x2="722" y2="196" stroke="#1A1917" strokeWidth="2" />
              <path d="M722 196 L705 202 L722 208 Z" fill="#D93829" stroke="#1A1917" strokeWidth="1.4" />

              {/* Soccer Goal with White Mesh Netting */}
              <g>
                <rect
                  x={GOAL_LEFT + 6}
                  y={GOAL_TOP + 2}
                  width={GOAL_RIGHT - GOAL_LEFT - 12}
                  height={GOAL_BOTTOM - GOAL_TOP - 2}
                  fill="#FFFFFF"
                  fillOpacity={netRipple.active ? 0.38 : 0.24}
                />
                {/* Vertical mesh lines */}
                {Array.from({ length: 17 }).map((_, i) => (
                  <line
                    key={`nv-${i}`}
                    x1={GOAL_LEFT + 15 + i * 20}
                    y1={GOAL_TOP + 2}
                    x2={GOAL_LEFT + 15 + i * 20}
                    y2={GOAL_BOTTOM}
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                    opacity="0.72"
                  />
                ))}
                {/* Horizontal mesh lines */}
                {Array.from({ length: 7 }).map((_, i) => (
                  <line
                    key={`nh-${i}`}
                    x1={GOAL_LEFT + 6}
                    y1={GOAL_TOP + 16 + i * 17}
                    x2={GOAL_RIGHT - 6}
                    y2={GOAL_TOP + 16 + i * 17}
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                    opacity="0.72"
                  />
                ))}

                {/* Goal net ripple burst when scored */}
                {netRipple.active && (
                  <g>
                    <circle
                      cx={netRipple.x}
                      cy={netRipple.y}
                      r="34"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="3"
                      opacity="0.85"
                    />
                    <circle
                      cx={netRipple.x}
                      cy={netRipple.y}
                      r="18"
                      fill="#F4C430"
                      fillOpacity="0.35"
                    />
                  </g>
                )}

                {/* Bonus Top-Corner Zones (+4 pts) */}
                <circle
                  cx={GOAL_LEFT + 40}
                  cy={GOAL_TOP + 30}
                  r="18"
                  fill="#F4C430"
                  fillOpacity="0.28"
                  stroke="#F4C430"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <circle
                  cx={GOAL_RIGHT - 40}
                  cy={GOAL_TOP + 30}
                  r="18"
                  fill="#F4C430"
                  fillOpacity="0.28"
                  stroke="#F4C430"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />

                {/* White Steel Frame */}
                <rect x={GOAL_LEFT - 4} y={GOAL_TOP - 4} width="10" height={GOAL_BOTTOM - GOAL_TOP + 6} fill="#FFFFFF" stroke="#1A1917" strokeWidth="2.2" />
                <rect x={GOAL_RIGHT - 6} y={GOAL_TOP - 4} width="10" height={GOAL_BOTTOM - GOAL_TOP + 6} fill="#FFFFFF" stroke="#1A1917" strokeWidth="2.2" />
                <rect x={GOAL_LEFT - 5} y={GOAL_TOP - 6} width={GOAL_RIGHT - GOAL_LEFT + 10} height="11" rx="2" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2.2" />
              </g>

              {/* Animated Goalkeeper */}
              {keeperEnabled && (
                <g transform={`translate(${keeperX}, ${keeperY}) rotate(${keeperDive})`}>
                  <ellipse cx="0" cy="46" rx="20" ry="5" fill="#1A1917" opacity="0.22" />
                  <line x1="-8" y1="22" x2="-11" y2="44" stroke="#1A1917" strokeWidth="5.5" strokeLinecap="round" />
                  <line x1="8" y1="22" x2="11" y2="44" stroke="#1A1917" strokeWidth="5.5" strokeLinecap="round" />
                  <rect x="-16" y="-8" width="32" height="32" rx="6" fill="#D93829" stroke="#1A1917" strokeWidth="2.2" />
                  <path d="M-16 2 L-34 -12" stroke="#D93829" strokeWidth="6" strokeLinecap="round" />
                  <path d="M16 2 L34 -12" stroke="#D93829" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="-36" cy="-14" r="8" fill="#F4C430" stroke="#1A1917" strokeWidth="2" />
                  <circle cx="36" cy="-14" r="8" fill="#F4C430" stroke="#1A1917" strokeWidth="2" />
                  <circle cx="0" cy="-22" r="14" fill="#FBE3CC" stroke="#1A1917" strokeWidth="2.2" />
                  <path d="M-14 -24 Q0 -39 14 -24 Z" fill="#2F6B3B" stroke="#1A1917" strokeWidth="1.8" />
                  <circle cx="-5" cy="-20" r="1.8" fill="#1A1917" />
                  <circle cx="5" cy="-20" r="1.8" fill="#1A1917" />
                </g>
              )}

              {/* Crisp Direct Aim Crosshair & Arc Line */}
              {phase === 'aim' && (
                <g pointerEvents="none">
                  <path
                    d={`M ${BALL_START_X} ${BALL_START_Y} Q ${(BALL_START_X + target.x) / 2 + (target.x < 400 ? -24 : 24)} ${(BALL_START_Y + target.y) / 2 - 42} ${target.x} ${target.y}`}
                    fill="none"
                    stroke="#FFFDF7"
                    strokeWidth="2.8"
                    strokeDasharray="8 7"
                    opacity="0.9"
                  />
                  <circle
                    cx={target.x}
                    cy={target.y}
                    r="15"
                    fill="#D93829"
                    fillOpacity="0.22"
                    stroke="#D93829"
                    strokeWidth="2.6"
                  />
                  <circle cx={target.x} cy={target.y} r="4" fill="#D93829" />
                  <line x1={target.x - 20} y1={target.y} x2={target.x - 10} y2={target.y} stroke="#1A1917" strokeWidth="2" />
                  <line x1={target.x + 10} y1={target.y} x2={target.x + 20} y2={target.y} stroke="#1A1917" strokeWidth="2" />
                  <line x1={target.x} y1={target.y - 20} x2={target.x} y2={target.y - 10} stroke="#1A1917" strokeWidth="2" />
                  <line x1={target.x} y1={target.y + 10} x2={target.x} y2={target.y + 20} stroke="#1A1917" strokeWidth="2" />
                </g>
              )}

              {/* Flight Trail Dots */}
              {flightTrail.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={2.5 + i * 0.25}
                  fill="#FFFDF7"
                  opacity={0.22 + i * 0.06}
                />
              ))}

              {/* Woodstock Cheering on the Touchline */}
              <g
                transform={`translate(632, ${resultGood && phase === 'result' ? 316 : 344})`}
                className={resultGood && phase === 'result' ? 'animate-bounce' : ''}
              >
                <path d="M-8 0 Q-12 -14 0 -16 Q12 -16 10 -2 Q10 10 -2 10 Q-10 8 -8 0 Z" fill="#F4C430" stroke="#1A1917" strokeWidth="2" />
                <path d="M10 -8 L19 -6 L10 -2" fill="#F4C430" stroke="#1A1917" strokeWidth="1.6" />
                <circle cx="4" cy="-8" r="1.5" fill="#1A1917" />
              </g>

              {/* Snoopy Taking the Penalty Kick */}
              <g
                transform={`translate(${snoopyKicked ? 356 : 334}, 348)`}
                className="transition-transform duration-150"
              >
                <ellipse cx="0" cy="46" rx="22" ry="6" fill="#1A1917" opacity="0.22" />
                <ellipse cx="0" cy="18" rx="16" ry="24" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2.2" />
                <rect x="-12" y="-6" width="24" height="6" rx="3" fill="#D93829" stroke="#1A1917" strokeWidth="1.6" />
                <path
                  d={snoopyKicked ? 'M8 30 L42 15' : 'M6 32 L12 46'}
                  stroke="#1A1917"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M-16 -22 C-18 -38 2 -46 16 -38 C24 -34 32 -28 38 -25 C44 -20 40 -8 28 -4 C12 2 -12 0 -16 -22 Z"
                  fill="#FFFFFF"
                  stroke="#1A1917"
                  strokeWidth="2.2"
                />
                <ellipse cx="-12" cy="-16" rx="7" ry="14" fill="#1A1917" />
                <ellipse cx="38" cy="-21" rx="4.5" ry="3.5" fill="#1A1917" />
                <circle cx="14" cy="-24" r="2.2" fill="#1A1917" />
              </g>

              {/* Classic Soccer Ball */}
              <g
                transform={`translate(${ballPos.x}, ${ballPos.y}) scale(${ballPos.scale}) rotate(${ballPos.rot})`}
              >
                <circle cx="0" cy="0" r="14" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2.2" />
                <polygon points="0,-6 6,-1 4,6 -4,6 -6,-1" fill="#1A1917" />
                <line x1="0" y1="-6" x2="0" y2="-13" stroke="#1A1917" strokeWidth="1.8" />
                <line x1="6" y1="-1" x2="12" y2="-5" stroke="#1A1917" strokeWidth="1.8" />
                <line x1="-6" y1="-1" x2="-12" y2="-5" stroke="#1A1917" strokeWidth="1.8" />
                <line x1="4" y1="6" x2="9" y2="11" stroke="#1A1917" strokeWidth="1.8" />
                <line x1="-4" y1="6" x2="-9" y2="11" stroke="#1A1917" strokeWidth="1.8" />
              </g>
            </svg>

            {/* Result / Full Time Card */}
            {(phase === 'result' || phase === 'finished') && (
              <div className="absolute inset-x-4 bottom-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 bg-[#FFFDF7]/95 border-2 border-[#1A1917] shadow-[4px_4px_0px_#1A1917] px-6 py-3.5 text-center max-w-md animate-bubble-pop">
                {phase === 'result' ? (
                  <>
                    <p
                      className={`font-display text-2xl font-bold ${
                        resultGood ? 'text-[#2F6B3B]' : 'text-[#D93829]'
                      }`}
                    >
                      {resultTitle}
                    </p>
                    <p className="font-hand text-lg text-[#1A1917] mt-0.5">{resultSub}</p>
                  </>
                ) : (
                  <>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#D93829]">
                      Full Time · {TOTAL_SHOTS} Penalties
                    </p>
                    <p className="font-display text-3xl font-bold text-[#1A1917] mt-1 tabular-nums">
                      {score} pts ({goals}/{TOTAL_SHOTS} scored)
                    </p>
                    <p className="font-hand text-lg text-[#5C5852] mt-1">
                      {goals >= 4
                        ? 'Golden Boot winner! Snoopy is lifting the trophy!'
                        : goals >= 2
                          ? 'Great shootout! Those corners were lethal.'
                          : 'Warm up the left paw and take another shootout!'}
                    </p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Crisp Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-hand text-lg text-[#1A1917]">
              {phase === 'aim'
                ? 'Point anywhere in the goal and click to shoot! (Gold corners = +4 pts)'
                : phase === 'flight'
                  ? 'And he strikes it...'
                  : phase === 'result'
                    ? 'Ready for the next penalty?'
                    : 'Want another shootout?'}
            </p>

            <div className="flex items-center gap-2">
              {phase === 'aim' && (
                <button
                  type="button"
                  onClick={() => shootAt(target.x, target.y)}
                  className="comic-btn-primary px-6 py-2.5 rounded text-sm font-bold cursor-pointer"
                >
                  SHOOT!
                </button>
              )}
              {phase === 'result' && (
                <button
                  type="button"
                  onClick={handleNextShot}
                  className="comic-btn-primary px-6 py-2.5 rounded text-sm font-bold cursor-pointer"
                >
                  {mode === 'match' && shotIndex + 1 >= TOTAL_SHOTS
                    ? 'See Final Score'
                    : 'Next Shot →'}
                </button>
              )}
              {phase === 'finished' && (
                <button
                  type="button"
                  onClick={() => handleResetGame()}
                  className="comic-btn-primary px-6 py-2.5 rounded text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
              )}
              {phase !== 'finished' && (
                <button
                  type="button"
                  onClick={() => handleResetGame()}
                  className="comic-btn-secondary px-3 py-2.5 rounded text-xs font-semibold cursor-pointer"
                >
                  Restart
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
