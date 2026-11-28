import React, { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { MainStory } from "../film/MainStory";
import { DURATION_FRAMES, DURATION_SECONDS, FPS, PEAKS, SCENES, SHOTS } from "../film/data";

const pad = (n: number, l = 2) => String(Math.floor(n)).padStart(l, "0");
export const timecode = (sec: number) => {
  const s = Math.max(0, sec);
  return `${pad(s / 3600)}:${pad((s / 60) % 60)}:${pad(s % 60)}:${pad((s % 1) * FPS)}`;
};

export const shotAt = (t: number) => SHOTS.find((s) => t >= s.start && t < s.end) ?? SHOTS[0];
export const sceneAt = (t: number) => SCENES.find((s) => t >= s.start && t < s.end) ?? SCENES[0];

type Props = {
  playerRef: React.RefObject<PlayerRef | null>;
  time: number;
  playing: boolean;
  sound: boolean;
  onToggleSound: () => void;
  onTogglePlay: () => void;
};

export const Gate: React.FC<Props> = ({ playerRef, time, playing, sound, onToggleSound, onTogglePlay }) => {
  const shot = shotAt(time);
  const scene = sceneAt(time);

  return (
    <section id="gate" className="border-y-[3px] border-ink bg-gate">
      <div className="mx-auto max-w-[1560px] px-4 py-8 sm:px-8">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
          <div className="smallcaps text-silver/70">ফিল্ম গেট · MainStory · 1920×1080 · 30 fps</div>
          <div className="smallcaps text-silver/50">
            SC {String(scene.no).padStart(2, "0")} · {shot.id} · {shot.speaker}
          </div>
        </div>

        <div className="flex gap-3">
          <Sprockets />
          <div className="relative min-w-0 flex-1">
            <div className="relative aspect-video w-full overflow-hidden bg-black">
              <Player
                ref={playerRef}
                component={MainStory}
                inputProps={{ withAudio: false }}
                durationInFrames={DURATION_FRAMES}
                fps={FPS}
                compositionWidth={1920}
                compositionHeight={1080}
                style={{ width: "100%", height: "100%" }}
                controls={false}
                loop
                acknowledgeRemotionLicense
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-silver/25 bg-[#111008] px-4 py-3">
              <button
                onClick={onTogglePlay}
                className="flex h-10 w-10 items-center justify-center border-2 border-kodak bg-kodak text-ink transition-colors hover:bg-transparent hover:text-kodak focus:outline-none focus-visible:ring-2 focus-visible:ring-silver"
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? (
                  <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden>
                    <rect x="0" y="0" width="5" height="16" />
                    <rect x="9" y="0" width="5" height="16" />
                  </svg>
                ) : (
                  <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden>
                    <path d="M0 0 L14 8 L0 16 Z" />
                  </svg>
                )}
              </button>

              <div className="tabular text-[22px] leading-none text-kodak">{timecode(time)}</div>
              <div className="tabular text-[11px] leading-none text-silver/45">/ {timecode(DURATION_SECONDS)}</div>

              <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="smallcaps text-silver/60">{scene.title}</span>
                <button
                  onClick={onToggleSound}
                  className={`smallcaps border px-3 py-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-silver ${
                    sound ? "border-kodak bg-kodak text-ink" : "border-silver/40 text-silver/70 hover:border-silver"
                  }`}
                >
                  {sound ? "■ অডিও চালু" : "▶ অডিও শুনুন"}
                </button>
              </div>
            </div>
          </div>
          <Sprockets />
        </div>

        <p className="mt-3 max-w-3xl font-editorial text-[15px] italic leading-relaxed text-silver/55">
          প্রিভিউ নীরব চলে — “অডিও শুনুন” চাপলে আসল narration.wav প্লেয়ারের ট্রান্সপোর্টে লক হয়ে যায়। ফাইনাল
          রেন্ডারে অডিও composition-এর ভেতরেই বেঁধে থাকে।
        </p>
      </div>
    </section>
  );
};

const Sprockets: React.FC = () => (
  <div
    aria-hidden
    className="hidden shrink-0 sm:block"
    style={{
      width: 34,
      backgroundColor: "#0C0B09",
      backgroundImage: "radial-gradient(circle at center, #EFE8D9 0 5px, transparent 5.5px)",
      backgroundSize: "34px 44px",
      backgroundRepeat: "repeat-y",
      borderLeft: "1px solid rgba(201,196,182,0.25)",
      borderRight: "1px solid rgba(201,196,182,0.25)",
    }}
  />
);

/* ------------------------------------------------------------- waveform */
const Bars = React.memo(function Bars({ fill, opacity }: { fill: string; opacity: number }) {
  return (
    <>
      {PEAKS.map((v: number, i: number) => {
        const h = Math.max(1.5, v);
        return <rect key={i} x={i + 0.15} y={100 - h} width={0.7} height={h} fill={fill} opacity={opacity} />;
      })}
    </>
  );
});

const SceneTicks = React.memo(function SceneTicks() {
  return (
    <>
      {SCENES.map((s) =>
        s.no === 1 ? null : (
          <rect key={s.no} x={(s.start / DURATION_SECONDS) * 720} y={0} width={0.9} height={100} fill="#D2352A" />
        )
      )}
    </>
  );
});

export const Waveform: React.FC<{ time: number; onSeek: (t: number) => void }> = ({ time, onSeek }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(false);
  const played = Math.min(1, Math.max(0, time / DURATION_SECONDS));

  const seekFromEvent = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    onSeek(Math.max(0, Math.min(DURATION_SECONDS - 0.05, ((clientX - r.left) / r.width) * DURATION_SECONDS)));
  };

  return (
    <div
      ref={ref}
      className="relative w-full cursor-crosshair touch-none select-none"
      style={{ height: 176 }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setDrag(true);
        seekFromEvent(e.clientX);
      }}
      onPointerMove={(e) => drag && seekFromEvent(e.clientX)}
      onPointerUp={() => setDrag(false)}
      onPointerCancel={() => setDrag(false)}
    >
      {/* bars are memoised and revealed through a clip rect, so a 30 fps
          playhead update only touches two elements instead of 720 */}
      <svg viewBox="0 0 720 100" preserveAspectRatio="none" className="h-[132px] w-full" aria-hidden>
        <defs>
          <clipPath id="wf-played">
            <rect x={0} y={0} width={played * 720} height={100} />
          </clipPath>
        </defs>
        <Bars fill="#17140F" opacity={0.7} />
        <g clipPath="url(#wf-played)">
          <Bars fill="#FFB81C" opacity={1} />
        </g>
        <SceneTicks />
        <rect x={played * 720} y={0} width={1.1} height={100} fill="#D2352A" />
      </svg>

      <div className="absolute inset-x-0 bottom-0 flex">
        {SCENES.map((s) => (
          <button
            key={s.no}
            onClick={(e) => {
              e.stopPropagation();
              onSeek(s.start + 0.05);
            }}
            className="group flex-1 border-t-2 border-ink/25 px-1 pt-1.5 text-left transition-colors hover:border-china focus:outline-none focus-visible:bg-kodak"
            title={`SCENE ${String(s.no).padStart(2, "0")} — ${s.title}`}
          >
            <span className="tabular block text-[10px] font-semibold leading-none text-ink group-hover:text-china">
              {String(s.no).padStart(2, "0")}
            </span>
            <span className="mt-0.5 hidden truncate text-[10px] leading-tight text-greige lg:block">{s.time}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ------------------------------------------ audio locked to the transport */
const RAW_AUDIO =
  "https://raw.githubusercontent.com/testivao5-lab/italy-probashi-film/main/public/assets/narration.wav";

export const useAudioSync = (
  playerRef: React.RefObject<PlayerRef | null>,
  sound: boolean,
  playing: boolean
) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!sound) {
      audioRef.current?.pause();
      return;
    }
    if (!audioRef.current) {
      const a = new Audio("assets/narration.wav");
      a.preload = "auto";
      // the deployed build ships as a single index.html, so if the local file
      // is not reachable we fall back to the copy committed in the repo.
      a.addEventListener(
        "error",
        () => {
          if (!a.src.includes("raw.githubusercontent")) a.src = RAW_AUDIO;
        },
        { once: true }
      );
      audioRef.current = a;
    }
    const a = audioRef.current;
    let raf = 0;
    const tick = () => {
      const p = playerRef.current;
      if (p && a) {
        const t = p.getCurrentFrame() / FPS;
        if (playing && a.paused) {
          a.currentTime = t;
          void a.play().catch(() => undefined);
        } else if (!playing && !a.paused) {
          a.pause();
        } else if (!a.paused && Math.abs(a.currentTime - t) > 0.4) {
          a.currentTime = t;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      a.pause();
    };
  }, [sound, playing, playerRef]);
};
