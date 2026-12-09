import {
  ArrowLeft,
  Check,
  Music,
  Pause,
  Pencil,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { COMIC_ASSETS, type WorldSettings } from '../types';
import { extractEmbedVideo } from '../utils/attachments';
import { SnoopySketchSmall, WoodstockFlutter } from './PeanutsDrawings';

interface MusicCornerSceneProps {
  settings: WorldSettings;
  onUpdateSettings: (partial: Partial<WorldSettings>) => void;
  canWrite: boolean;
  onBack: () => void;
}

// Gentle Peanuts-inspired acoustic waltz chord melody in C major
const MELODY_NOTES = [
  523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46,
  523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33,
];

export function MusicCornerScene({
  settings,
  onUpdateSettings,
  canWrite,
  onBack,
}: MusicCornerSceneProps) {
  const [controlsOpen, setControlsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const [editingSong, setEditingSong] = useState(false);
  const [draftTitle, setDraftTitle] = useState(settings.musicTitle);
  const [draftArtist, setDraftArtist] = useState(settings.musicArtist);
  const [draftUrl, setDraftUrl] = useState(settings.musicUrl);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stepIdxRef = useRef(0);

  const customEmbed = settings.musicUrl
    ? extractEmbedVideo(settings.musicUrl)
    : null;
  const hasDirectAudio = Boolean(
    settings.musicUrl &&
      (/\.(mp3|wav|ogg|m4a)(\?.*)?$/i.test(settings.musicUrl) ||
        settings.musicUrl.startsWith('data:audio/'))
  );

  // Stop audio cleanly on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Gentle Web Audio ragtime loop when playing without external embed/audio file
  useEffect(() => {
    if (!isPlaying || isMuted || customEmbed || hasDirectAudio) return;

    let ctx: AudioContext | null = null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    } catch {
      ctx = null;
    }

    const playNote = () => {
      if (!ctx) return;
      try {
        if (ctx.state === 'suspended') void ctx.resume();
        const freq = MELODY_NOTES[stepIdxRef.current % MELODY_NOTES.length];
        stepIdxRef.current += 1;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        const t = ctx.currentTime;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.06, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.38);
      } catch {
        // ignore audio scheduling issues
      }
    };

    playNote();
    const timer = window.setInterval(playNote, 420);
    return () => {
      window.clearInterval(timer);
      if (ctx) {
        void ctx.close().catch(() => {});
      }
    };
  }, [isPlaying, isMuted, customEmbed, hasDirectAudio]);

  // Direct <audio> sync
  useEffect(() => {
    const el = audioRef.current;
    if (!el || !hasDirectAudio) return;
    el.muted = isMuted;
    if (isPlaying) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isPlaying, isMuted, hasDirectAudio]);

  const handleClickRecordPlayer = () => {
    setControlsOpen(true);
  };

  const handleTogglePlay = () => {
    setControlsOpen(true);
    setIsPlaying((p) => !p);
  };

  const handleSaveSong = (e: FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      musicTitle: draftTitle.trim() || 'Sunday Afternoon Rag',
      musicArtist: draftArtist.trim() || 'Birthday Vinyl',
      musicUrl: draftUrl.trim(),
    });
    setEditingSong(false);
    setControlsOpen(true);
  };

  const dancing = isPlaying && !isMuted;

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 sm:py-8 animate-scene-enter">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1A1917] pb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-hand text-xl text-[#1A1917] hover:text-[#D93829] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Neighbourhood</span>
          </button>

          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1917]">
              The Music Corner
            </h1>
            {canWrite && (
              <button
                type="button"
                onClick={() => {
                  setDraftTitle(settings.musicTitle);
                  setDraftArtist(settings.musicArtist);
                  setDraftUrl(settings.musicUrl);
                  setEditingSong((v) => !v);
                }}
                className="comic-btn-secondary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Choose Song</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Scene Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Illustrated Record Player & Dancing Snoopy */}
          <div className="lg:col-span-7 comic-panel bg-[#FAF7F0] p-4 flex flex-col gap-4">
            <button
              type="button"
              onClick={handleClickRecordPlayer}
              className="group relative aspect-[4/3] w-full border-2 border-[#1A1917] overflow-hidden bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D93829]"
            >
              <img
                src={COMIC_ASSETS.peanutsMusic}
                alt="Snoopy happily dancing beside a vintage record player with Woodstock flying above musical notes"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover scale-[1.08] transition-transform duration-200 ${
                  dancing ? 'animate-snoopy-dance' : 'group-hover:scale-[1.1]'
                }`}
              />

              {/* Woodstock joining the dance */}
              <div
                aria-hidden="true"
                className={`absolute top-5 right-6 transition-transform ${
                  dancing ? 'animate-snoopy-dance' : 'animate-woodstock-flutter'
                }`}
              >
                <WoodstockFlutter className="w-12 h-11" />
              </div>

              <div className="absolute bottom-3 left-3 bg-[#FAF7F0]/95 border-2 border-[#1A1917] px-3.5 py-1.5">
                <span className="font-hand text-lg text-[#1A1917]">
                  {dancing
                    ? 'Snoopy is dancing!'
                    : controlsOpen
                      ? 'Press play to start the record'
                      : 'Click the record player'}
                </span>
              </div>
            </button>
          </div>

          {/* Music Controls & Track Panel */}
          <div className="lg:col-span-5 comic-panel bg-white p-6 flex flex-col justify-between gap-5">
            {editingSong ? (
              <form onSubmit={handleSaveSong} className="flex flex-col gap-4">
                <h2 className="font-hand text-2xl text-[#D93829] border-b border-[#1A1917]/20 pb-2">
                  Pick a Birthday Song
                </h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Song Title
                  </label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF7F0] border border-[#1A1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Artist / Note
                  </label>
                  <input
                    type="text"
                    value={draftArtist}
                    onChange={(e) => setDraftArtist(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF7F0] border border-[#1A1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Optional Song URL (YouTube, Vimeo, or direct MP3 link)
                  </label>
                  <input
                    type="url"
                    value={draftUrl}
                    onChange={(e) => setDraftUrl(e.target.value)}
                    placeholder="Leave blank to play built-in Sunday Rag melody"
                    className="w-full px-3 py-2 text-sm bg-[#FAF7F0] border border-[#1A1917]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingSong(false)}
                    className="comic-btn-secondary px-4 py-2 text-xs font-semibold rounded cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="comic-btn-primary px-5 py-2 text-xs font-semibold rounded inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Song</span>
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3 border-b border-[#1A1917]/20 pb-3">
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-[#D93829]">
                        Now on the Turntable
                      </p>
                      <h2 className="font-display text-2xl font-bold text-[#1A1917] mt-1">
                        {settings.musicTitle}
                      </h2>
                      <p className="text-sm text-[#5C5852] mt-0.5">
                        {settings.musicArtist}
                      </p>
                    </div>
                    <Music className="w-6 h-6 text-[#1A1917] shrink-0" />
                  </div>

                  {/* Spinning Vinyl Graphic */}
                  <div className="flex items-center justify-center py-3">
                    <div
                      className={`w-32 h-32 rounded-full border-2 border-[#1A1917] bg-[#1A1917] flex items-center justify-center relative ${
                        dancing ? 'animate-spin' : ''
                      }`}
                      style={{ animationDuration: '4.5s' }}
                    >
                      <div className="w-24 h-24 rounded-full border border-white/15 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-[#D93829] border-2 border-[#FAF7F0] flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#FAF7F0]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Optional Embedded Video/Audio Track */}
                  {hasDirectAudio && (
                    <audio
                      ref={audioRef}
                      src={settings.musicUrl}
                      loop
                      className="hidden"
                    />
                  )}
                  {customEmbed && isPlaying && !isMuted && (
                    <div className="w-full aspect-video border-2 border-[#1A1917] overflow-hidden bg-black">
                      <iframe
                        src={customEmbed.src}
                        title={settings.musicTitle}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    </div>
                  )}

                  {/* Explicit Play / Pause / Mute Controls (No autoplay!) */}
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="comic-btn-primary px-6 py-2.5 rounded text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-4 h-4" />
                          <span>Pause Music</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          <span>Play Record</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? 'Unmute music' : 'Mute music'}
                      className="comic-btn-secondary px-4 py-2.5 rounded text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {isMuted ? (
                        <>
                          <VolumeX className="w-4 h-4" />
                          <span>Muted</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" />
                          <span>Sound On</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Snoopy Dance Reaction */}
                <div className="pt-4 border-t border-[#1A1917]/15 flex items-center gap-3">
                  <div className={dancing ? 'animate-snoopy-dance' : ''}>
                    <SnoopySketchSmall className="w-12 h-12 shrink-0" />
                  </div>
                  <div className="bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded-2xl px-4 py-2.5 flex-1">
                    <p className="font-hand text-lg text-[#1A1917] leading-snug">
                      {dancing
                        ? 'Look at those happy feet go!'
                        : 'Whenever you feel like dancing, just drop the needle.'}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
