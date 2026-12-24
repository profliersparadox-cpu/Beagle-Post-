import { ArrowLeft, RotateCcw, Trophy, Wind } from 'lucide-react';
import {
  type MouseEvent as ReactMouseEvent,
  type TouchEvent as ReactTouchEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import pitchBackdropUrl from '../assets/images/soccer_pitch_painted_1798126363484.jpg';
import snoopyBaseUrl from '../assets/images/snoopy_body_classic_1798126720938.jpg';
import trophyArtUrl from '../assets/images/soccer_trophy_art_1798126364391.jpg';
import { useTransparentCutout } from '../utils/cutoutImage';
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
type Difficulty = 'rookie' | 'pro' | 'legend';

interface DefenderWall {
  x: number;
  width: number;
  height: number;
}

interface DifficultyConfig {
  label: string;
  keeperBaseSpeed: number;
  keeperSpeedStep: number;
  keeperPatrolAmp: number;
  keeperReach: number;
  keeperAnticipate: number;
  saveRadius: number;
  shotClock: number | null;
  maxWind: number;
  swayAmp: number;
  swaySpeed: number;
  powerSpeed: number;
  sweetMin: number;
  sweetMax: number;
  topBinWidth: number;
  topBinHeight: number;
  barrierFromShot: number;
}

const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  rookie: {
    label: 'Rookie',
    keeperBaseSpeed: 1.5,
    keeperSpeedStep: 0.14,
    keeperPatrolAmp: 122,
    keeperReach: 95,
    keeperAnticipate: 0.56,
    saveRadius: 38,
    shotClock: null,
    maxWind: 1.2,
    swayAmp: 4,
    swaySpeed: 1.8,
    powerSpeed: 0.85,
    sweetMin: 0.34,
    sweetMax: 0.84,
    topBinWidth: 82,
    topBinHeight: 56,
    barrierFromShot: 99,
  },
  pro: {
    label: 'Pro',
    keeperBaseSpeed: 2.35,
    keeperSpeedStep: 0.24,
    keeperPatrolAmp: 162,
    keeperReach: 136,
    keeperAnticipate: 0.78,
    saveRadius: 48,
    shotClock: 9,
    maxWind: 3.4,
    swayAmp: 15,
    swaySpeed: 2.9,
    powerSpeed: 1.45,
    sweetMin: 0.44,
    sweetMax: 0.76,
    topBinWidth: 66,
    topBinHeight: 46,
    barrierFromShot: 2,
  },
  legend: {
    label: 'Legend',
    keeperBaseSpeed: 3.05,
    keeperSpeedStep: 0.32,
    keeperPatrolAmp: 184,
    keeperReach: 162,
    keeperAnticipate: 0.9,
    saveRadius: 55,
    shotClock: 6.5,
    maxWind: 4.8,
    swayAmp: 26,
    swaySpeed: 3.85,
    powerSpeed: 2.05,
    sweetMin: 0.5,
    sweetMax: 0.71,
    topBinWidth: 52,
    topBinHeight: 38,
    barrierFromShot: 1,
  },
};

const BEST_SCORE_KEY = 'beagle_post_soccer_best_v2';
const TOTAL_SHOTS = 5;

// Aligned directly to soccer_pitch_painted_1798126363484.jpg (viewBox 0 0 800 450)
const FIELD_W = 800;
const FIELD_H = 450;
const GOAL_LEFT = 174;
const GOAL_RIGHT = 626;
const GOAL_TOP = 112;
const GOAL_BOTTOM = 310;
const GOAL_CENTER_X = (GOAL_LEFT + GOAL_RIGHT) / 2;
const BALL_START_X = 400;
const BALL_START_Y = 404;

function loadBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  } catch {
    return 0;
  }
}

function rollWind(diff: Difficulty): number {
  const max = DIFFICULTY_CONFIG[diff].maxWind;
  if (max <= 0) return 0;
  const sign = Math.random() < 0.5 ? -1 : 1;
  const min = diff === 'legend' ? 1.8 : diff === 'pro' ? 0.9 : 0.3;
  const mag = min + Math.random() * (max - min);
  return Number((sign * mag).toFixed(1));
}

function makeBarriers(diff: Difficulty, shotIdx: number): DefenderWall[] {
  const cfg = DIFFICULTY_CONFIG[diff];
  if (shotIdx < cfg.barrierFromShot) return [];
  const count = diff === 'legend' || shotIdx >= 4 ? 2 : 1;
  if (count === 1) {
    const side = shotIdx % 2 === 0 ? -1 : 1;
    return [
      {
        x: GOAL_CENTER_X + side * (72 + (shotIdx % 3) * 18),
        width: 44,
        height: 82,
      },
    ];
  }
  const offset = shotIdx % 2 === 0 ? -18 : 18;
  return [
    { x: GOAL_CENTER_X - 88 + offset, width: 42, height: 80 },
    { x: GOAL_CENTER_X + 88 + offset, width: 42, height: 80 },
  ];
}

export function SnoopyFootballScene({
  onBack,
  onCelebrate,
}: SnoopyFootballSceneProps) {
  const snoopyCutout = useTransparentCutout(snoopyBaseUrl);

  const [difficulty, setDifficulty] = useState<Difficulty>('pro');
  const [mode, setMode] = useState<GameMode>('match');
  const [phase, setPhase] = useState<GamePhase>('aim');

  const [shotIndex, setShotIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [goals, setGoals] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore());

  const [wind, setWind] = useState<number>(() => rollWind('pro'));
  const [barriers, setBarriers] = useState<DefenderWall[]>([]);
  const [target, setTarget] = useState({ x: 265, y: 162 });
  const [swayOffset, setSwayOffset] = useState({ x: 0, y: 0 });
  const [power, setPower] = useState(0.58);
  const [timeLeft, setTimeLeft] = useState<number | null>(DIFFICULTY_CONFIG.pro.shotClock);

  const [keeperX, setKeeperX] = useState(GOAL_CENTER_X);
  const [keeperY, setKeeperY] = useState(258);
  const [keeperDive, setKeeperDive] = useState(0);
  const [keeperStretch, setKeeperStretch] = useState(0);

  const [ballPos, setBallPos] = useState({ x: BALL_START_X, y: BALL_START_Y, scale: 1, rot: 0, lift: 0 });
  const [flightTrail, setFlightTrail] = useState<Array<{ x: number; y: number }>>([]);
  const [dustPuff, setDustPuff] = useState<{ x: number; y: number; key: number } | null>(null);
  const [snoopyKicked, setSnoopyKicked] = useState(false);
  const [netRipple, setNetRipple] = useState<{ x: number; y: number; active: boolean }>({
    x: GOAL_CENTER_X,
    y: 200,
    active: false,
  });
  const [cameraShake, setCameraShake] = useState(false);

  const [resultGood, setResultGood] = useState(false);
  const [resultTitle, setResultTitle] = useState('');
  const [resultSub, setResultSub] = useState('');

  const svgRef = useRef<SVGSVGElement | null>(null);
  const clockRef = useRef(0);
  const lastFrameRef = useRef(0);
  const keeperXRef = useRef(GOAL_CENTER_X);
  const phaseRef = useRef<GamePhase>('aim');
  const shotRafRef = useRef<number | null>(null);
  const scoreRef = useRef(0);
  const bestRef = useRef(bestScore);
  const powerRef = useRef(0.58);
  const powerDirRef = useRef(1);
  const swayRef = useRef({ x: 0, y: 0 });
  const targetRef = useRef(target);
  const timeLeftRef = useRef<number | null>(DIFFICULTY_CONFIG.pro.shotClock);
  const windRef = useRef(wind);
  const barriersRef = useRef(barriers);
  const diffRef = useRef(difficulty);

  phaseRef.current = phase;
  scoreRef.current = score;
  bestRef.current = bestScore;
  targetRef.current = target;
  windRef.current = wind;
  barriersRef.current = barriers;
  diffRef.current = difficulty;

  const cfg = DIFFICULTY_CONFIG[difficulty];

  const triggerShake = () => {
    setCameraShake(true);
    window.setTimeout(() => setCameraShake(false), 320);
  };

  const shootAt = useCallback(
    (rawAimX: number, rawAimY: number, forcedPower?: number, rushed = false) => {
      if (phaseRef.current !== 'aim') return;
      if (shotRafRef.current) cancelAnimationFrame(shotRafRef.current);

      const activeDiff = diffRef.current;
      const dCfg = DIFFICULTY_CONFIG[activeDiff];
      const usedPower = forcedPower ?? powerRef.current;
      const usedSway = rushed ? { x: 0, y: -12 } : swayRef.current;
      const activeWind = windRef.current;
      const activeBarriers = barriersRef.current;

      playKickThump();
      setSnoopyKicked(true);
      setPhase('flight');
      setFlightTrail([]);
      setNetRipple({ x: rawAimX, y: rawAimY, active: false });
      setDustPuff({ x: BALL_START_X, y: BALL_START_Y + 6, key: Date.now() });

      // Real wind drift + crosshair sway + power error!
      const windDriftX = activeWind * 21;
      const inSweetSpot = usedPower >= dCfg.sweetMin && usedPower <= dCfg.sweetMax;
      const overPowered = usedPower > dCfg.sweetMax;
      const underPowered = usedPower < dCfg.sweetMin;

      // Overpowering skies the shot upward and slightly wild; underpowering drops it low and slow
      const powerLiftY = overPowered
        ? -((usedPower - dCfg.sweetMax) / (1 - dCfg.sweetMax)) * 78
        : underPowered
          ? ((dCfg.sweetMin - usedPower) / dCfg.sweetMin) * 44
          : 0;
      const powerErrorX = overPowered
        ? (Math.random() < 0.5 ? -1 : 1) * ((usedPower - dCfg.sweetMax) * 90)
        : 0;

      const finalX = Math.max(
        70,
        Math.min(730, rawAimX + usedSway.x + windDriftX + powerErrorX)
      );
      const finalY = Math.max(42, Math.min(GOAL_BOTTOM - 2, rawAimY + usedSway.y + powerLiftY));

      const startKeeperX = keeperXRef.current;
      const clampedGoalX = Math.max(GOAL_LEFT + 34, Math.min(GOAL_RIGHT - 34, finalX));
      const rawDelta = clampedGoalX - startKeeperX;

      // Smarter, faster keeper on Pro / Legend — weaker shots give him even more time to react!
      const powerPenalty = underPowered ? 1.18 : overPowered ? 0.92 : 1.0;
      const reach = dCfg.keeperReach * powerPenalty;
      const anticipate = Math.min(0.97, dCfg.keeperAnticipate * powerPenalty);
      const clampedDelta = Math.max(-reach, Math.min(reach, rawDelta * anticipate));
      const diveEndX = startKeeperX + clampedDelta;
      const diveEndY = finalY < 175 ? 214 : finalY < 235 ? 236 : 258;
      const diveAngle = rawDelta > 16 ? 48 : rawDelta < -16 ? -48 : 0;

      // Check wooden practice barrier hit (only stops shots aimed low-to-mid behind a barrier!)
      const hitBarrier = activeBarriers.find(
        (b) =>
          Math.abs(finalX - b.x) < b.width * 0.62 &&
          finalY >= GOAL_BOTTOM - b.height - 28 &&
          !overPowered
      );

      // Exact painted goal geometry classification
      const hitCrossbar =
        !hitBarrier &&
        finalX >= GOAL_LEFT - 8 &&
        finalX <= GOAL_RIGHT + 8 &&
        finalY >= GOAL_TOP - 11 &&
        finalY <= GOAL_TOP + 10;
      const hitPost =
        !hitBarrier &&
        finalY >= GOAL_TOP - 6 &&
        finalY <= GOAL_BOTTOM &&
        ((finalX >= GOAL_LEFT - 10 && finalX <= GOAL_LEFT + 11) ||
          (finalX >= GOAL_RIGHT - 11 && finalX <= GOAL_RIGHT + 10));
      const overBar = !hitBarrier && finalY < GOAL_TOP - 11;
      const wideMiss = !hitBarrier && (finalX < GOAL_LEFT - 10 || finalX > GOAL_RIGHT + 10);
      const insideGoal = !hitBarrier && !overBar && !wideMiss && !hitCrossbar && !hitPost;

      const effectiveSaveRadius = dCfg.saveRadius * (underPowered ? 1.15 : 1);
      const keeperCatches =
        insideGoal &&
        Math.abs(finalX - diveEndX) < effectiveSaveRadius &&
        finalY >= diveEndY - 58 &&
        finalY <= GOAL_BOTTOM;

      // Subtle flight speed scales with power!
      const flightDuration = underPowered ? 660 : overPowered ? 390 : 490;
      const started = performance.now();

      const animate = (now: number) => {
        const t = Math.min(1, (now - started) / flightDuration);
        const ease = 1 - Math.pow(1 - t, 1.85);

        const curveBend = Math.sin(t * Math.PI) * (activeWind * 14 + (finalX < 400 ? -18 : 18));
        const x =
          BALL_START_X +
          (finalX - BALL_START_X) * ease +
          curveBend * (1 - t * 0.65);
        const arcLift = 48 + (GOAL_BOTTOM - finalY) * 0.24 + (overPowered ? 28 : 0);
        const lift = Math.sin(t * Math.PI) * arcLift;
        const y = BALL_START_Y + (finalY - BALL_START_Y) * ease - lift;
        const scale = 1 - ease * 0.56;
        const rot = ease * (overPowered ? 900 : 620);

        setBallPos({ x, y, scale, rot, lift });
        if (Math.floor(t * 24) % 2 === 0) {
          setFlightTrail((prev) => [...prev.slice(-9), { x, y }]);
        }

        const diveT = Math.min(1, t * (underPowered ? 1.25 : 1.1));
        const kx = startKeeperX + (diveEndX - startKeeperX) * diveT;
        const ky = 258 + (diveEndY - 258) * diveT;
        keeperXRef.current = kx;
        setKeeperX(kx);
        setKeeperY(ky);
        setKeeperDive(diveAngle * diveT);
        setKeeperStretch(diveT);

        if (t < 1) {
          shotRafRef.current = requestAnimationFrame(animate);
          return;
        }

        if (hitBarrier) {
          playBoingMiss();
          triggerShake();
          setStreak(0);
          setResultGood(false);
          setResultTitle('BLOCKED BY THE WALL!');
          setResultSub('Bend it around the wooden defenders or lift it over the barrier.');
          setBallPos({
            x: finalX + (finalX < 400 ? -36 : 36),
            y: GOAL_BOTTOM - 26,
            scale: 0.56,
            rot: 260,
            lift: 14,
          });
        } else if (keeperCatches) {
          playBoingMiss();
          triggerShake();
          setStreak(0);
          setResultGood(false);
          setResultTitle(underPowered ? 'EASY CATCH!' : 'SENSATIONAL SAVE!');
          setResultSub(
            underPowered
              ? 'Too soft—catch the gold power zone so the keeper cannot reach!'
              : 'Full-stretch diving glove! Fool him with the opposite top corner.'
          );
          setBallPos({ x: diveEndX + (diveAngle >= 0 ? 18 : -18), y: Math.min(GOAL_BOTTOM - 14, finalY + 10), scale: 0.5, rot: 0, lift: 6 });
        } else if (hitCrossbar || hitPost) {
          playBoingMiss();
          triggerShake();
          setStreak(0);
          setResultGood(false);
          setResultTitle(hitCrossbar ? 'CLANG! OFF THE BAR!' : 'SMASHED THE POST!');
          setResultSub('Brutal woodwork! Tuck your aim slightly inside the frame and mind the wind.');
          setBallPos({
            x: finalX + (finalX < GOAL_CENTER_X ? -42 : 42),
            y: finalY + 46,
            scale: 0.52,
            rot: 320,
            lift: 18,
          });
        } else if (overBar) {
          playBoingMiss();
          setStreak(0);
          setResultGood(false);
          setResultTitle(overPowered ? 'SKYED IT! TOO MUCH POWER!' : 'OVER THE BAR!');
          setResultSub(
            overPowered
              ? 'You drifted into the red power zone—shoot when the needle is inside gold!'
              : 'Watch the crosswind and aim lower inside the white netting.'
          );
        } else if (wideMiss) {
          playBoingMiss();
          setStreak(0);
          setResultGood(false);
          setResultTitle(finalX < GOAL_CENTER_X ? 'WHIPPED WIDE LEFT!' : 'WHIPPED WIDE RIGHT!');
          setResultSub('The wind pushed that off target—lead your aim slightly against the breeze.');
        } else {
          playCrowdCheer();
          onCelebrate();
          setNetRipple({ x: finalX, y: finalY, active: true });
          const topCorner =
            finalY <= GOAL_TOP + dCfg.topBinHeight &&
            (finalX <= GOAL_LEFT + dCfg.topBinWidth || finalX >= GOAL_RIGHT - dCfg.topBinWidth);
          const sweetBonus = inSweetSpot ? 1 : 0;
          const diffMult = activeDiff === 'legend' ? 2 : activeDiff === 'pro' ? 1 : 0;
          const earned = (topCorner ? 4 : 3) + sweetBonus + diffMult;
          const nextScore = scoreRef.current + earned;
          setScore(nextScore);
          setGoals((g) => g + 1);
          setStreak((s) => s + 1);
          setResultGood(true);
          setResultTitle(
            topCorner ? `TOP BINS! +${earned} PTS` : `GOOOAL! +${earned} PTS`
          );
          setResultSub(
            rushed
              ? 'Buzzer-beater finish! Right under the clock!'
              : topCorner
                ? 'Laser-guided postage stamp! Nobody on earth is stopping that.'
                : inSweetSpot
                  ? 'Sweet-spot strike! Clean ripple through the netting.'
                  : 'Found the gap past the diving gloves!'
          );
          if (nextScore > bestRef.current) {
            setBestScore(nextScore);
            try {
              window.localStorage.setItem(BEST_SCORE_KEY, String(nextScore));
            } catch {
              // ignore
            }
          }
          window.setTimeout(() => {
            setBallPos((prev) => ({ ...prev, y: GOAL_BOTTOM - 10, scale: 0.44, lift: 0 }));
          }, 170);
        }

        setPhase('result');
      };

      shotRafRef.current = requestAnimationFrame(animate);
    },
    [onCelebrate]
  );

  // Unified live simulation loop: feinting keeper + crosshair sway + power meter sweep + shot clock!
  useEffect(() => {
    let rafId = 0;
    lastFrameRef.current = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      if (phaseRef.current === 'aim') {
        const dCfg = DIFFICULTY_CONFIG[diffRef.current];
        const speed = dCfg.keeperBaseSpeed + Math.min(shotIndex, 7) * dCfg.keeperSpeedStep;
        clockRef.current += dt;

        // Non-linear feinting patrol: mixes primary swing with sneaky stutter harmonic!
        const t = clockRef.current * speed;
        const primary = Math.sin(t);
        const feint =
          diffRef.current === 'rookie'
            ? 0
            : Math.sin(t * 2.15 + 0.8) * (diffRef.current === 'legend' ? 0.28 : 0.16);
        const nextX =
          GOAL_CENTER_X +
          Math.max(-1, Math.min(1, primary + feint)) * dCfg.keeperPatrolAmp;
        keeperXRef.current = nextX;
        setKeeperX(nextX);
        setKeeperY(258 + Math.abs(Math.cos(t * 2)) * 3);
        setKeeperDive(0);
        setKeeperStretch(0);

        // Living crosshair breathing / nervousness sway
        const swX = Math.sin(clockRef.current * dCfg.swaySpeed) * dCfg.swayAmp;
        const swY = Math.cos(clockRef.current * dCfg.swaySpeed * 0.78) * (dCfg.swayAmp * 0.58);
        swayRef.current = { x: swX, y: swY };
        setSwayOffset({ x: swX, y: swY });

        // Sweeping power bar needle
        let nextPower = powerRef.current + powerDirRef.current * dt * dCfg.powerSpeed;
        if (nextPower >= 1) {
          nextPower = 1;
          powerDirRef.current = -1;
        } else if (nextPower <= 0.12) {
          nextPower = 0.12;
          powerDirRef.current = 1;
        }
        powerRef.current = nextPower;
        setPower(nextPower);

        // Shot clock pressure
        if (dCfg.shotClock !== null && timeLeftRef.current !== null) {
          const nextTime = Math.max(0, timeLeftRef.current - dt);
          timeLeftRef.current = nextTime;
          setTimeLeft(nextTime);
          if (nextTime <= 0) {
            shootAt(targetRef.current.x, targetRef.current.y, 0.26, true);
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [shotIndex, shootAt]);

  useEffect(() => {
    return () => {
      if (shotRafRef.current) cancelAnimationFrame(shotRafRef.current);
    };
  }, []);

  const clientToSvgPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: GOAL_CENTER_X, y: 185 };
    const rect = svg.getBoundingClientRect();
    const rawX = ((clientX - rect.left) / rect.width) * FIELD_W;
    const rawY = ((clientY - rect.top) / rect.height) * FIELD_H;
    return {
      x: Math.max(120, Math.min(680, rawX)),
      y: Math.max(66, Math.min(GOAL_BOTTOM - 4, rawY)),
    };
  };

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

  const prepareNextShot = useCallback(
    (nextIndex: number, nextDiff: Difficulty) => {
      const dCfg = DIFFICULTY_CONFIG[nextDiff];
      setShotIndex(nextIndex);
      setWind(rollWind(nextDiff));
      setBarriers(makeBarriers(nextDiff, nextIndex));
      timeLeftRef.current = dCfg.shotClock;
      setTimeLeft(dCfg.shotClock);
      powerRef.current = 0.56;
      setPower(0.56);
      setSnoopyKicked(false);
      setKeeperDive(0);
      setKeeperStretch(0);
      setNetRipple({ x: GOAL_CENTER_X, y: 200, active: false });
      setFlightTrail([]);
      setBallPos({ x: BALL_START_X, y: BALL_START_Y, scale: 1, rot: 0, lift: 0 });
      setPhase('aim');
    },
    []
  );

  const handleNextShot = useCallback(() => {
    playPaperRustle();
    if (mode === 'match' && shotIndex + 1 >= TOTAL_SHOTS) {
      setPhase('finished');
      return;
    }
    prepareNextShot(shotIndex + 1, difficulty);
  }, [difficulty, mode, prepareNextShot, shotIndex]);

  const handleResetGame = useCallback(
    (nextMode?: GameMode, nextDiff?: Difficulty) => {
      playPaperRustle();
      if (shotRafRef.current) cancelAnimationFrame(shotRafRef.current);
      const targetMode = nextMode ?? mode;
      const targetDiff = nextDiff ?? difficulty;
      setMode(targetMode);
      setDifficulty(targetDiff);
      setScore(0);
      setGoals(0);
      setStreak(0);
      prepareNextShot(0, targetDiff);
    },
    [difficulty, mode, prepareNextShot]
  );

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

  const aimPointX = target.x + swayOffset.x;
  const aimPointY = target.y + swayOffset.y;
  const inSweet = power >= cfg.sweetMin && power <= cfg.sweetMax;
  const inRed = power > cfg.sweetMax;
  const windLabel =
    Math.abs(wind) < 0.2
      ? 'Calm'
      : `${wind > 0 ? 'Right' : 'Left'} ${Math.abs(wind).toFixed(1)}`;
  const clockPct =
    cfg.shotClock && timeLeft !== null
      ? Math.max(0, Math.min(100, (timeLeft / cfg.shotClock) * 100))
      : 100;

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-5xl mx-auto flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1A1917] pb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-hand text-xl text-[#1A1917] hover:text-[#D93829] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Neighbourhood</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
            Snoopy Soccer Shootout
          </h1>
        </header>

        {/* Clean Unboxed Scoreboard & Difficulty Controls */}
        <section className="comic-panel bg-[#FAF7F0] px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-mono text-[#5C5852]">
            <span className="whitespace-nowrap">
              Score <strong className="text-[#D93829] text-base tabular-nums">{score}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              Shot{' '}
              <strong className="text-[#1A1917] tabular-nums">
                {mode === 'match'
                  ? `${Math.min(shotIndex + 1, TOTAL_SHOTS)}/${TOTAL_SHOTS}`
                  : `#${shotIndex + 1}`}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              Goals <strong className="text-[#2F6B3B] tabular-nums">{goals}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              Streak <strong className="text-[#1A1917] tabular-nums">{streak}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Trophy className="w-3.5 h-3.5 text-[#C98A1C]" />
              Best <strong className="text-[#1A1917] tabular-nums">{bestScore}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Difficulty"
              className="inline-flex items-center border-[1.5px] border-[#1A1917] bg-white overflow-hidden"
            >
              {(['rookie', 'pro', 'legend'] as Difficulty[]).map((level, idx) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => handleResetGame(mode, level)}
                  className={`px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    idx > 0 ? 'border-l border-[#1A1917]' : ''
                  } ${
                    difficulty === level
                      ? 'bg-[#1A1917] text-[#FFFDF7]'
                      : 'bg-white text-[#1A1917] hover:bg-[#FFF8DF]'
                  }`}
                >
                  {DIFFICULTY_CONFIG[level].label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handleResetGame(mode === 'match' ? 'endless' : 'match', difficulty)}
              className="px-3 py-1.5 text-xs font-semibold border-[1.5px] border-[#1A1917] bg-white hover:bg-[#FFF8DF] cursor-pointer whitespace-nowrap shrink-0"
            >
              {mode === 'match' ? 'Practice Mode' : '5-Shot Match'}
            </button>
          </div>
        </section>

        {/* Hand-Painted Soccer Pitch Stage */}
        <section className="comic-panel bg-[#FFFDF7] p-3 sm:p-4 flex flex-col gap-3.5">
          {/* Top Compact Wind & Shot Clock Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-[#1A1917]">
              <Wind className="w-4 h-4 text-[#2F6B3B] shrink-0" />
              <span className="font-semibold whitespace-nowrap">Wind: {windLabel}</span>
              <span
                aria-hidden="true"
                className="text-base leading-none text-[#D93829] font-bold inline-block transition-transform"
                style={{
                  transform:
                    Math.abs(wind) < 0.2
                      ? 'scale(0.8)'
                      : wind > 0
                        ? 'scaleX(1)'
                        : 'scaleX(-1)',
                }}
              >
                {Math.abs(wind) < 0.2 ? '•' : '⟶'}
              </span>
            </div>

            {cfg.shotClock !== null && (
              <div className="flex items-center gap-2.5 min-w-[150px] sm:min-w-[200px]">
                <span
                  className={`text-xs font-mono font-semibold tabular-nums whitespace-nowrap ${
                    (timeLeft ?? 0) <= 2.5 ? 'text-[#D93829]' : 'text-[#5C5852]'
                  }`}
                >
                  Clock {(timeLeft ?? 0).toFixed(1)}s
                </span>
                <div className="flex-1 h-2.5 border border-[#1A1917] bg-[#EFE9DC] overflow-hidden">
                  <div
                    className={`h-full transition-[width] duration-75 ${
                      (timeLeft ?? 0) <= 2.5 ? 'bg-[#D93829]' : 'bg-[#2F6B3B]'
                    }`}
                    style={{ width: `${clockPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div
            className={`relative aspect-[16/9] w-full border-2 border-[#1A1917] overflow-hidden select-none bg-[#DCE8D8] ${
              cameraShake ? 'animate-shake-wobble' : ''
            }`}
          >
            {/* Painted Watercolor Pitch Backdrop (clean & untouched) */}
            <img
              src={pitchBackdropUrl}
              alt="Hand-painted neighborhood soccer pitch with wooden goal and spectators"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover pointer-events-none select-none"
            />

            {/* Interactive Hand-Inked SVG Game Layer */}
            <svg
              ref={svgRef}
              viewBox={`0 0 ${FIELD_W} ${FIELD_H}`}
              onMouseMove={handleFieldMouseMove}
              onClick={handleFieldClick}
              onTouchMove={handleFieldTouchMove}
              onTouchEnd={handleFieldTouchEnd}
              className={`absolute inset-0 w-full h-full block touch-none ${
                phase === 'aim' ? 'cursor-crosshair' : 'cursor-default'
              }`}
            >
              <defs>
                {/* Organic dip-pen ink roughness */}
                <filter id="soccer-ink-wobble" x="-10%" y="-10%" width="120%" height="120%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" result="noise" />
                  <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" />
                </filter>

                <radialGradient id="soccer-ball-shade" cx="35%" cy="32%" r="68%">
                  <stop offset="0%" stopColor="#FFFDF7" />
                  <stop offset="68%" stopColor="#EFE8DA" />
                  <stop offset="100%" stopColor="#B8AF9F" />
                </radialGradient>

                <linearGradient id="keeper-jersey" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E14B3C" />
                  <stop offset="65%" stopColor="#C12D21" />
                  <stop offset="100%" stopColor="#8E1E15" />
                </linearGradient>

                <linearGradient id="keeper-skin" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFE8D2" />
                  <stop offset="100%" stopColor="#E7BC96" />
                </linearGradient>

                <linearGradient id="wood-barrier" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#D99F66" />
                  <stop offset="55%" stopColor="#BC7F49" />
                  <stop offset="100%" stopColor="#8C592C" />
                </linearGradient>

                <radialGradient id="grass-shadow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#2A241A" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#2A241A" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft painted chalk corner target rings (+4/+5 Top Bins) */}
              <g filter="url(#soccer-ink-wobble)" opacity="0.88" pointerEvents="none">
                <circle
                  cx={GOAL_LEFT + cfg.topBinWidth * 0.54}
                  cy={GOAL_TOP + cfg.topBinHeight * 0.6}
                  r={Math.min(26, cfg.topBinHeight * 0.54)}
                  fill="#F4C430"
                  fillOpacity="0.22"
                  stroke="#C98A1C"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                />
                <circle
                  cx={GOAL_RIGHT - cfg.topBinWidth * 0.54}
                  cy={GOAL_TOP + cfg.topBinHeight * 0.6}
                  r={Math.min(26, cfg.topBinHeight * 0.54)}
                  fill="#F4C430"
                  fillOpacity="0.22"
                  stroke="#C98A1C"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                />
              </g>

              {/* Net ripple burst painted in soft cream ink */}
              {netRipple.active && (
                <g filter="url(#soccer-ink-wobble)" pointerEvents="none">
                  <circle
                    cx={netRipple.x}
                    cy={netRipple.y}
                    r="42"
                    fill="none"
                    stroke="#FFFDF7"
                    strokeWidth="4"
                    opacity="0.88"
                  />
                  <circle
                    cx={netRipple.x}
                    cy={netRipple.y}
                    r="24"
                    fill="#F4C430"
                    fillOpacity="0.34"
                  />
                  {[-34, -18, 18, 34].map((dx) => (
                    <line
                      key={dx}
                      x1={netRipple.x + dx * 0.6}
                      y1={netRipple.y - 16}
                      x2={netRipple.x + dx * 1.1}
                      y2={netRipple.y + 18}
                      stroke="#FFFDF7"
                      strokeWidth="2.4"
                      opacity="0.8"
                    />
                  ))}
                </g>
              )}

              {/* Hand-inked Wooden Practice Defender Barriers on harder shots */}
              {barriers.map((wall, idx) => {
                const topY = GOAL_BOTTOM - wall.height;
                return (
                  <g key={idx} filter="url(#soccer-ink-wobble)" pointerEvents="none">
                    <ellipse cx={wall.x} cy={GOAL_BOTTOM + 4} rx={wall.width * 0.72} ry="8" fill="url(#grass-shadow)" />
                    {/* Stand base */}
                    <path
                      d={`M${wall.x - wall.width * 0.48} ${GOAL_BOTTOM + 3} L${wall.x - wall.width * 0.36} ${GOAL_BOTTOM - 12} H${wall.x + wall.width * 0.36} L${wall.x + wall.width * 0.48} ${GOAL_BOTTOM + 3} Z`}
                      fill="#59412D"
                      stroke="#2B2118"
                      strokeWidth="2"
                    />
                    {/* Wooden silhouette board */}
                    <rect
                      x={wall.x - wall.width / 2}
                      y={topY + 18}
                      width={wall.width}
                      height={wall.height - 26}
                      rx="6"
                      fill="url(#wood-barrier)"
                      stroke="#2B2118"
                      strokeWidth="2.4"
                    />
                    {/* Painted red stripes on defender */}
                    <rect
                      x={wall.x - wall.width / 2 + 2}
                      y={topY + 30}
                      width={wall.width - 4}
                      height="11"
                      fill="#D93829"
                      opacity="0.85"
                    />
                    <rect
                      x={wall.x - wall.width / 2 + 2}
                      y={topY + 52}
                      width={wall.width - 4}
                      height="11"
                      fill="#D93829"
                      opacity="0.85"
                    />
                    {/* Silhouette head */}
                    <circle
                      cx={wall.x}
                      cy={topY + 9}
                      r="11"
                      fill="#E5CFAF"
                      stroke="#2B2118"
                      strokeWidth="2.2"
                    />
                    {/* Wood grain hatch marks */}
                    <path
                      d={`M${wall.x - 10} ${topY + 24} V${GOAL_BOTTOM - 14} M${wall.x + 11} ${topY + 24} V${GOAL_BOTTOM - 14}`}
                      stroke="#593B20"
                      strokeWidth="1.2"
                      opacity="0.45"
                    />
                  </g>
                );
              })}

              {/* Hand-Inked Illustrated Goalkeeper */}
              <g transform={`translate(${keeperX}, ${keeperY})`} pointerEvents="none">
                {/* Painted grass shadow staying grounded */}
                <ellipse
                  cx={keeperDive * 0.45}
                  cy={Math.max(40, 294 - keeperY)}
                  rx={32 + keeperStretch * 14}
                  ry="8.5"
                  fill="url(#grass-shadow)"
                />

                {/* Motion ink arcs during lunging dive */}
                {keeperStretch > 0.2 && Math.abs(keeperDive) > 10 && (
                  <g stroke="#2B2118" strokeWidth="2" strokeLinecap="round" opacity="0.45">
                    <path d={keeperDive > 0 ? 'M-48 -14 Q-68 -8 -84 2' : 'M48 -14 Q68 -8 84 2'} fill="none" />
                    <path d={keeperDive > 0 ? 'M-42 6 Q-62 12 -74 20' : 'M42 6 Q62 12 74 20'} fill="none" />
                  </g>
                )}

                <g transform={`rotate(${keeperDive})`} filter="url(#soccer-ink-wobble)">
                  {/* Legs, striped socks & laced cleats */}
                  <path d="M-11 22 L-16 48" stroke="#2B2118" strokeWidth="8.5" strokeLinecap="round" />
                  <path d="M11 22 L16 48" stroke="#2B2118" strokeWidth="8.5" strokeLinecap="round" />
                  <path d="M-13 28 L-15 44" stroke="#FFFDF7" strokeWidth="5.5" strokeLinecap="round" />
                  <path d="M13 28 L15 44" stroke="#FFFDF7" strokeWidth="5.5" strokeLinecap="round" />
                  <line x1="-18" y1="34" x2="-10" y2="34" stroke="#D93829" strokeWidth="2.4" />
                  <line x1="10" y1="34" x2="18" y2="34" stroke="#D93829" strokeWidth="2.4" />
                  <ellipse cx="-19" cy="51" rx="9" ry="5" fill="#3B2E23" stroke="#1E1813" strokeWidth="1.8" />
                  <ellipse cx="19" cy="51" rx="9" ry="5" fill="#3B2E23" stroke="#1E1813" strokeWidth="1.8" />

                  {/* Shorts */}
                  <path
                    d="M-19 10 H19 L22 28 H5 L0 21 L-5 28 H-22 Z"
                    fill="#344559"
                    stroke="#2B2118"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />

                  {/* Shaded vintage sweater jersey with crease lines */}
                  <path
                    d="M-21 -22 C-14 -26 14 -26 21 -22 L24 12 H-24 Z"
                    fill="url(#keeper-jersey)"
                    stroke="#2B2118"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  {/* Jersey stripes & number */}
                  <path d="M-19 -6 Q0 -1 19 -6" fill="none" stroke="#FFFDF7" strokeWidth="4.5" opacity="0.9" />
                  <text x="0" y="7" textAnchor="middle" fontSize="13" fontWeight="bold" fontFamily="serif" fill="#FFFDF7">
                    1
                  </text>
                  <path d="M-12 -18 L-9 -10 M11 -18 L8 -10" stroke="#7A1811" strokeWidth="1.4" opacity="0.6" />

                  {/* Outstretched arms + padded vintage goalkeeper gloves */}
                  <path
                    d="M-20 -16 C-34 -18 -46 -28 -54 -34"
                    fill="none"
                    stroke="#2B2118"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <path
                    d="M-20 -16 C-34 -18 -46 -28 -54 -34"
                    fill="none"
                    stroke="url(#keeper-jersey)"
                    strokeWidth="9.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M20 -16 C34 -18 46 -28 54 -34"
                    fill="none"
                    stroke="#2B2118"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <path
                    d="M20 -16 C34 -18 46 -28 54 -34"
                    fill="none"
                    stroke="url(#keeper-jersey)"
                    strokeWidth="9.5"
                    strokeLinecap="round"
                  />

                  {/* Padded leather goalie gloves */}
                  <g transform="translate(-57, -37) rotate(-25)">
                    <ellipse cx="0" cy="0" rx="11.5" ry="9.5" fill="#F4C430" stroke="#2B2118" strokeWidth="2.2" />
                    <path d="M-5 -5 V5 M0 -6 V6 M5 -5 V5" stroke="#9A6911" strokeWidth="1.4" />
                  </g>
                  <g transform="translate(57, -37) rotate(25)">
                    <ellipse cx="0" cy="0" rx="11.5" ry="9.5" fill="#F4C430" stroke="#2B2118" strokeWidth="2.2" />
                    <path d="M-5 -5 V5 M0 -6 V6 M5 -5 V5" stroke="#9A6911" strokeWidth="1.4" />
                  </g>

                  {/* Expressive hand-inked head & cap */}
                  <circle cx="0" cy="-37" r="16.5" fill="url(#keeper-skin)" stroke="#2B2118" strokeWidth="2.5" />
                  <path
                    d="M-17 -39 C-17 -57 17 -57 17 -39 C8 -43 -8 -43 -17 -39 Z"
                    fill="#2F6B3B"
                    stroke="#2B2118"
                    strokeWidth="2.3"
                  />
                  <path d="M-16 -38 Q0 -34 16 -38" fill="#1D4A27" stroke="#2B2118" strokeWidth="1.8" />
                  {/* Focused brows & eyes */}
                  <path d="M-9 -39 L-3 -37 M9 -39 L3 -37" stroke="#2B2118" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="-5.5" cy="-34" r="1.9" fill="#2B2118" />
                  <circle cx="5.5" cy="-34" r="1.9" fill="#2B2118" />
                  <path d="M-4 -27 Q0 -29 4 -27" fill="none" stroke="#2B2118" strokeWidth="1.8" strokeLinecap="round" />
                </g>
              </g>

              {/* Soft chalky flight trajectory hint + living swaying crosshair */}
              {phase === 'aim' && (
                <g pointerEvents="none" filter="url(#soccer-ink-wobble)">
                  <path
                    d={`M ${BALL_START_X} ${BALL_START_Y} Q ${(BALL_START_X + aimPointX) / 2} ${(BALL_START_Y + aimPointY) / 2 - 48} ${aimPointX} ${aimPointY}`}
                    fill="none"
                    stroke="#FFFDF7"
                    strokeWidth="2.8"
                    strokeDasharray="9 8"
                    opacity="0.78"
                  />
                  {/* Subtle wind-drift ghost indicator arrow showing where the breeze pulls */}
                  {Math.abs(wind) >= 0.6 && (
                    <g opacity="0.65">
                      <line
                        x1={aimPointX}
                        y1={aimPointY}
                        x2={aimPointX + wind * 21}
                        y2={aimPointY}
                        stroke="#2F6B3B"
                        strokeWidth="2"
                        strokeDasharray="3 3"
                      />
                      <circle
                        cx={aimPointX + wind * 21}
                        cy={aimPointY}
                        r="4"
                        fill="#2F6B3B"
                      />
                    </g>
                  )}

                  <circle
                    cx={aimPointX}
                    cy={aimPointY}
                    r="17"
                    fill="#D93829"
                    fillOpacity="0.16"
                    stroke="#D93829"
                    strokeWidth="2.8"
                  />
                  <circle cx={aimPointX} cy={aimPointY} r="4.2" fill="#D93829" />
                  <line x1={aimPointX - 24} y1={aimPointY} x2={aimPointX - 11} y2={aimPointY} stroke="#2B2118" strokeWidth="2.2" />
                  <line x1={aimPointX + 11} y1={aimPointY} x2={aimPointX + 24} y2={aimPointY} stroke="#2B2118" strokeWidth="2.2" />
                  <line x1={aimPointX} y1={aimPointY - 24} x2={aimPointX} y2={aimPointY - 11} stroke="#2B2118" strokeWidth="2.2" />
                  <line x1={aimPointX} y1={aimPointY + 11} x2={aimPointX} y2={aimPointY + 24} stroke="#2B2118" strokeWidth="2.2" />
                </g>
              )}

              {/* Soft painted chalk streak trail behind kicked ball */}
              {flightTrail.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={2.2 + i * 0.3}
                  fill="#FFFDF7"
                  opacity={0.18 + i * 0.06}
                />
              ))}

              {/* Chalk & grass puff on kick */}
              {dustPuff && phase === 'flight' && (
                <g key={dustPuff.key} opacity="0.6" filter="url(#soccer-ink-wobble)" pointerEvents="none">
                  <ellipse cx={dustPuff.x - 14} cy={dustPuff.y - 4} rx="11" ry="6" fill="#EFE7D6" />
                  <ellipse cx={dustPuff.x + 12} cy={dustPuff.y - 6} rx="14" ry="7" fill="#FFFDF7" />
                </g>
              )}

              {/* Real Hand-Inked Watercolor Snoopy Standing at the Penalty Spot */}
              <g
                transform={`translate(${snoopyKicked ? 316 : 292}, ${snoopyKicked ? 316 : 322}) rotate(${snoopyKicked ? 10 : -2})`}
                className="transition-transform duration-150"
                pointerEvents="none"
              >
                <ellipse cx="48" cy="108" rx="34" ry="8" fill="url(#grass-shadow)" />
                <image
                  href={snoopyCutout}
                  x="-12"
                  y="-16"
                  width="132"
                  height="132"
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>

              {/* Dynamic shadow on grass directly beneath ball */}
              <ellipse
                cx={ballPos.x}
                cy={ballPos.y + ballPos.lift * 0.45 + 14 * ballPos.scale}
                rx={16 * ballPos.scale}
                ry={5.5 * ballPos.scale}
                fill="url(#grass-shadow)"
              />

              {/* Textured Hand-Inked Leather Soccer Ball */}
              <g
                transform={`translate(${ballPos.x}, ${ballPos.y}) scale(${ballPos.scale}) rotate(${ballPos.rot})`}
                filter="url(#soccer-ink-wobble)"
                pointerEvents="none"
              >
                <circle cx="0" cy="0" r="16" fill="url(#soccer-ball-shade)" stroke="#231D16" strokeWidth="2.4" />
                <polygon points="0,-7.5 7,-2 4.5,6.5 -4.5,6.5 -7,-2" fill="#2A241E" />
                <path d="M0 -7.5 L0 -15 M7 -2 L14 -6 M-7 -2 L-14 -6 M4.5 6.5 L10 13 M-4.5 6.5 L-10 13" stroke="#231D16" strokeWidth="2" strokeLinecap="round" />
                {/* Stitching tick marks */}
                <path d="M-2 -11 H2 M9 -5 L11 -2 M-9 -5 L-11 -2" stroke="#595045" strokeWidth="1" />
                {/* Warm painterly crescent highlight */}
                <path d="M-8 -8 C-4 -12 3 -12 6 -9" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.72" />
              </g>
            </svg>

            {/* Result / Full Time Card */}
            {(phase === 'result' || phase === 'finished') && (
              <div className="absolute inset-x-4 bottom-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 bg-[#FFFDF7]/95 border-2 border-[#1A1917] shadow-[5px_5px_0px_#1A1917] px-5 py-4 text-center max-w-md animate-bubble-pop">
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
                  <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                    <img
                      src={trophyArtUrl}
                      alt="Hand-painted golden soccer trophy"
                      referrerPolicy="no-referrer"
                      className="w-24 h-24 object-contain shrink-0 mix-blend-multiply"
                    />
                    <div>
                      <p className="text-xs font-mono text-[#D93829] font-semibold">
                        Full Time · {DIFFICULTY_CONFIG[difficulty].label} · {TOTAL_SHOTS} Shots
                      </p>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917] mt-0.5 tabular-nums">
                        {score} pts ({goals}/{TOTAL_SHOTS})
                      </p>
                      <p className="font-hand text-lg text-[#5C5852] mt-0.5">
                        {goals >= 4
                          ? 'Unbelievable shooting! Golden Boot secured.'
                          : goals >= 2
                            ? 'Solid shootout—beat the wind for a sweep next!'
                            : 'Tough keeper today. Line up the gold zone and go again!'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sweeping Shot Power Bar */}
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-xs font-mono text-[#5C5852]">
              <span>
                Strike Power{' '}
                <strong
                  className={
                    inRed
                      ? 'text-[#D93829]'
                      : inSweet
                        ? 'text-[#2F6B3B]'
                        : 'text-[#8C592C]'
                  }
                >
                  {inRed ? 'Too high' : inSweet ? 'Sweet spot' : 'Soft'}
                </strong>
              </span>
              <span className="hidden sm:inline">
                Gold zone hits clean · Green dot previews wind drift
              </span>
            </div>
            <div className="relative h-4 border-2 border-[#1A1917] bg-[#E8DFCE] overflow-hidden">
              {/* Soft zone */}
              <div
                className="absolute inset-y-0 left-0 bg-[#E6C596]"
                style={{ width: `${cfg.sweetMin * 100}%` }}
              />
              {/* Sweet spot gold/green zone */}
              <div
                className="absolute inset-y-0 bg-[#4F8A5B]"
                style={{
                  left: `${cfg.sweetMin * 100}%`,
                  width: `${(cfg.sweetMax - cfg.sweetMin) * 100}%`,
                }}
              />
              {/* Overpower red zone */}
              <div
                className="absolute inset-y-0 right-0 bg-[#D93829]"
                style={{ width: `${(1 - cfg.sweetMax) * 100}%` }}
              />
              {/* Moving marker needle */}
              <div
                className="absolute inset-y-0 w-1.5 bg-[#FFFDF7] border-x border-[#1A1917] -translate-x-1/2"
                style={{ left: `${power * 100}%` }}
              />
            </div>
          </div>

          {/* Crisp Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
            <p className="font-hand text-lg text-[#1A1917]">
              {phase === 'aim'
                ? 'Aim inside the goal, watch the wind, and shoot in the green zone!'
                : phase === 'flight'
                  ? 'Right off Snoopy’s paw...'
                  : phase === 'result'
                    ? 'Line up the next penalty!'
                    : 'Ready for another shootout?'}
            </p>

            <div className="flex items-center gap-2 shrink-0">
              {phase === 'aim' && (
                <button
                  type="button"
                  onClick={() => shootAt(target.x, target.y)}
                  className="comic-btn-primary px-6 py-2.5 rounded text-sm font-bold cursor-pointer whitespace-nowrap"
                >
                  Shoot
                </button>
              )}
              {phase === 'result' && (
                <button
                  type="button"
                  onClick={handleNextShot}
                  className="comic-btn-primary px-6 py-2.5 rounded text-sm font-bold cursor-pointer whitespace-nowrap"
                >
                  {mode === 'match' && shotIndex + 1 >= TOTAL_SHOTS
                    ? 'Final Score'
                    : 'Next Shot →'}
                </button>
              )}
              {phase === 'finished' && (
                <button
                  type="button"
                  onClick={() => handleResetGame()}
                  className="comic-btn-primary px-6 py-2.5 rounded text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
              )}
              {phase !== 'finished' && (
                <button
                  type="button"
                  onClick={() => handleResetGame()}
                  className="comic-btn-secondary px-3.5 py-2.5 rounded text-xs font-semibold cursor-pointer whitespace-nowrap"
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
