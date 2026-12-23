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
import { playVinylStop } from '../utils/soundFx';
import { SnoopySketchSmall, WoodstockFlutter } from './PeanutsDrawings';

interface MusicCornerSceneProps {
  settings: WorldSettings;
  onUpdateSettings: (partial: Partial<WorldSettings>) => void;
  canWrite: boolean;
  onBack: () => void;
  onDiscoverSecret: (id: string) => void;
}

export function MusicCornerScene({
  settings,
  onUpdateSettings,
  canWrite,
  onBack,
  onDiscoverSecret,
}: MusicCornerSceneProps) {
  const [controlsOpen, setControlsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [trackSide, setTrackSide] = useState<'A' | 'B'>('A');
  const [labelTaps, setLabelTaps] = useState(0);
  const [labelNudge, setLabelNudge] = useState(false);

  const [editingSong, setEditingSong] = useState(false);
  const [draftTitle, setDraftTitle] = useState(settings.musicTitle);
  const [draftArtist, setDraftArtist] = useState(settings.musicArtist);
  const [draftUrl, setDraftUrl] = useState(settings.musicUrl);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleLabelTap = () => {
    const next = labelTaps + 1;
    setLabelNudge(true);
    window.setTimeout(() => setLabelNudge(false), 320);
    playVinylStop(isMuted);
    if (next >= 3) {
      setLabelTaps(0);
      onDiscoverSecret('secret_music_liner');
    } else {
      setLabelTaps(next);
    }
  };

  const customEmbed = settings.musicUrl
    ? extractEmbedVideo(settings.musicUrl)
    : null;
  const hasDirectAudio = Boolean(
    settings.musicUrl &&
      (/\.(mp3|wav|ogg|m4a)(\?.*)?$/i.test(settings.musicUrl) ||
        settings.musicUrl.startsWith('data:audio/'))
  );

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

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
  const activeTrackTitle =
    trackSide === 'A' ? settings.musicTitle : 'December Snowfall Music Box';
  const activeTrackArtist =
    trackSide === 'A'
      ? settings.musicArtist
      : 'Side B · Winter Doghouse Pressing';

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
              onClick={handleTogglePlay}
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

              {/* Floating musical notes while vinyl spins */}
              {dancing && (
                <div aria-hidden="true" className="pointer-events-none">
                  <span className="absolute bottom-[36%] left-[26%] font-display text-2xl text-[#D93829] animate-note-float">
                    ♪
                  </span>
                  <span
                    className="absolute bottom-[40%] left-[44%] font-display text-3xl text-[#1A1917] animate-note-float"
                    style={{ animationDelay: '0.6s' }}
                  >
                    ♫
                  </span>
                  <span
                    className="absolute bottom-[34%] right-[30%] font-display text-2xl text-[#C98A1C] animate-note-float"
                    style={{ animationDelay: '1.2s' }}
                  >
                    ♪
                  </span>
                </div>
              )}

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
                    ? trackSide === 'A'
                      ? 'Snoopy is dancing!'
                      : 'Winter music box spinning...'
                    : controlsOpen
                      ? 'Tap record player to spin'
                      : 'Click the record player to play'}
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
                    Optional Song URL
                  </label>
                  <input
                    type="url"
                    value={draftUrl}
                    onChange={(e) => setDraftUrl(e.target.value)}
                    placeholder="Paste an MP3, YouTube, or Spotify song link"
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
                        Now on the Turntable · Side {trackSide}
                      </p>
                      <h2 className="font-display text-2xl font-bold text-[#1A1917] mt-1">
                        {activeTrackTitle}
                      </h2>
                      <p className="text-sm text-[#5C5852] mt-0.5">
                        {activeTrackArtist}
                      </p>
                    </div>
                    <Music className="w-6 h-6 text-[#1A1917] shrink-0" />
                  </div>

                  {/* Side A / Side B Track Selector */}
                  {!customEmbed && !hasDirectAudio && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTrackSide('A')}
                        className={`flex-1 py-1.5 px-3 text-xs font-semibold border border-[#1A1917] cursor-pointer transition-colors ${
                          trackSide === 'A'
                            ? 'bg-[#1A1917] text-white'
                            : 'bg-[#FAF7F0] text-[#1A1917] hover:bg-[#F2ECE1]'
                        }`}
                      >
                        Side A · Sunday Rag
                      </button>
                      <button
                        type="button"
                        onClick={() => setTrackSide('B')}
                        className={`flex-1 py-1.5 px-3 text-xs font-semibold border border-[#1A1917] cursor-pointer transition-colors ${
                          trackSide === 'B'
                            ? 'bg-[#1A1917] text-white'
                            : 'bg-[#FAF7F0] text-[#1A1917] hover:bg-[#F2ECE1]'
                        }`}
                      >
                        Side B · Winter Box
                      </button>
                    </div>
                  )}

                  {/* Spinning Vinyl Graphic with Animated Tonearm & Secret Label */}
                  <div className="flex items-center justify-center py-3 relative">
                    <div className="relative">
                      <div
                        className={`w-36 h-36 rounded-full border-2 border-[#1A1917] bg-[#1A1917] flex items-center justify-center relative shadow-[3px_3px_0px_#1A1917] ${
                          dancing ? 'animate-spin' : ''
                        }`}
                        style={{ animationDuration: trackSide === 'A' ? '4.5s' : '6.5s' }}
                      >
                        <div className="w-28 h-28 rounded-full border border-white/15 flex items-center justify-center">
                          <div className="w-20 h-20 rounded-full border border-white/10 flex items-center justify-center">
                            <button
                              type="button"
                              onClick={handleLabelTap}
                              aria-label="Vinyl record center label"
                              style={{
                                backgroundColor: trackSide === 'A' ? '#D93829' : '#2F6B3B',
                              }}
                              className={`w-14 h-14 rounded-full border-2 border-[#FAF7F0] flex flex-col items-center justify-center cursor-pointer hover:scale-105 transition-transform ${
                                labelNudge ? 'animate-shake-wobble' : ''
                              }`}
                            >
                              <div className="w-2.5 h-2.5 rounded-full bg-[#FAF7F0]" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Swinging Record Player Tonearm */}
                      <div
                        aria-hidden="true"
                        style={{
                          transformOrigin: 'top right',
                          transform: dancing ? 'rotate(24deg)' : 'rotate(-6deg)',
                          transition: 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                        className="absolute -top-1 -right-4 w-4 h-24 pointer-events-none"
                      >
                        <div className="w-5 h-5 rounded-full bg-[#FAF7F0] border-2 border-[#1A1917] ml-auto" />
                        <div className="w-1.5 h-16 bg-[#1A1917] mx-auto -mt-1 rotate-[12deg] origin-top" />
                        <div className="w-3.5 h-4 bg-[#D93829] border border-[#1A1917] -ml-1 -mt-2 rotate-[12deg]" />
                      </div>
                    </div>
                  </div>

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

                  {/* Explicit Play / Pause / Mute Controls */}
                  <div className="flex items-center justify-center gap-3 pt-1">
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
                        ? customEmbed || hasDirectAudio
                          ? 'Look at those happy feet go!'
                          : 'Snoopy is dancing! Add your favorite song link anytime.'
                        : 'Drop the needle to dance, or link your own song in Choose Song.'}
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
