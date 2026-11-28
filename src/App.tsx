import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { PlayerRef } from "@remotion/player";
import { Gate, Waveform, shotAt, timecode, useAudioSync } from "./components/Gate";
import { ShotList } from "./components/ShotList";
import { Filmstrip, Binder, Pipeline, Footer, REPO } from "./components/Sections";
import { DURATION_SECONDS, FPS } from "./film/data";

// sections that never depend on the playhead are memoised out of the
// 30 fps re-render cycle
const StaticFilmstrip = memo(Filmstrip);
const StaticBinder = memo(Binder);
const StaticPipeline = memo(Pipeline);
const StaticFooter = memo(Footer);

const NAV = [
  ["gate", "ফিল্ম গেট"],
  ["shots", "শট লিস্ট"],
  ["storyboard", "স্টোরিবোর্ড"],
  ["binder", "বাইন্ডার"],
  ["render", "রেন্ডার"],
];

export default function App() {
  const playerRef = useRef<PlayerRef | null>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const onTime = ({ detail }: { detail: { frame: number } }) => setTime(detail.frame / FPS);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    p.addEventListener("timeupdate", onTime);
    p.addEventListener("play", onPlay);
    p.addEventListener("pause", onPause);
    return () => {
      p.removeEventListener("timeupdate", onTime);
      p.removeEventListener("play", onPlay);
      p.removeEventListener("pause", onPause);
    };
  }, []);

  useAudioSync(playerRef, sound, playing);

  const seek = useCallback((t: number) => {
    const clamped = Math.max(0, Math.min(DURATION_SECONDS - 0.05, t));
    playerRef.current?.seekTo(Math.round(clamped * FPS));
    setTime(clamped);
  }, []);

  const togglePlay = useCallback(() => playerRef.current?.toggle(), []);
  const toggleSound = useCallback(() => setSound((s) => !s), []);

  return (
    <div className="paper min-h-screen bg-manila text-ink">
      {/* ---------------------------------------------------------- top bar */}
      <div className="sticky top-0 z-40 border-b-[3px] border-ink bg-ink text-manila">
        <div className="mx-auto flex h-10 max-w-[1560px] items-center gap-6 px-4 sm:px-8">
          <span className="smallcaps shrink-0 text-kodak">ইতালি প্রবাসী · Binder</span>
          <nav className="hidden flex-1 items-center gap-5 md:flex">
            {NAV.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="smallcaps text-manila/70 transition-colors hover:text-kodak focus:outline-none focus-visible:text-kodak"
              >
                {label}
              </a>
            ))}
          </nav>
          <span className="tabular ml-auto text-[11px] tracking-[0.14em] text-manila/60">
            {timecode(time)} <span className="text-china">●</span> ROLL A
          </span>
        </div>
      </div>

      {/* ------------------------------------------------------------ slate */}
      <header className="relative overflow-hidden">
        <div className="mx-auto grid max-w-[1560px] gap-10 px-4 pb-10 pt-9 sm:px-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <div className="relative mb-8 h-[96px] w-[300px] sm:w-[400px]" aria-hidden>
              <div
                className="anim-arm absolute left-0 top-0 h-[38px] w-full border-[3px] border-ink"
                style={{ backgroundImage: "repeating-linear-gradient(45deg,#17140F 0 12px,#F6F1E6 12px 24px)" }}
              />
              <div className="absolute bottom-0 left-0 flex h-[50px] w-full items-center justify-between border-[3px] border-ink bg-ink px-3">
                <span className="smallcaps text-kodak">SC 01–08 · TAKE 01</span>
                <span className="smallcaps text-manila/60">30 FPS</span>
              </div>
            </div>

            <p className="anim-stamp smallcaps text-china" style={{ animationDelay: "120ms" }}>
              পর্ব ০১ · অডিও-ফার্স্ট সিনেম্যাটিক · বাংলা / ইতালীয়
            </p>

            <h1
              className="anim-stamp mt-3 font-bn text-[clamp(2.5rem,7.4vw,6rem)] font-extrabold leading-[1.0] tracking-[-0.02em]"
              style={{ animationDelay: "220ms" }}
            >
              ভাই, আমি
              <br />
              ইতালি আসতেছি!
            </h1>

            <div className="anim-rule mt-6 h-[3px] w-full bg-ink" style={{ animationDelay: "320ms" }} />

            <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
              <p className="font-editorial text-[19px] italic leading-snug text-ink/80 sm:text-[21px]">
                নেপলসের রান্নাঘরে থালা ধোয়া আনোয়ার একটা ফোন ধরে — ছোট ভাই রাফি ইতালি আসবে বলেছে, অথচ যে
                রেস্টুরেন্টের ছবি দেখিয়েছে সেটা তার না। একটা মিথ্যা বিশ্বাস, ধার করা দেড় লাখ টাকা আর দুই ভাইয়ের
                সত্য কথা।
              </p>
              <p className="border-l-[3px] border-china pl-3 text-[13px] leading-snug text-ink/70 sm:max-w-[220px]">
                ৮ সিন · ১২৮ শট · ১৯,৮৬২ ফ্রেম — সবই একটা WAV ফাইল থেকে টাইম করা।
              </p>
            </div>
          </div>

          {/* camera report */}
          <aside className="border-[3px] border-ink bg-card">
            <div className="flex items-center justify-between bg-ink px-3 py-2">
              <span className="smallcaps text-kodak">Camera Report</span>
              <span className="smallcaps text-manila/60">REV 01</span>
            </div>
            <dl className="divide-y divide-ink/15">
              {[
                ["PRODUCTION", "ইতালি প্রবাসী সিরিজ"],
                ["SCRIPT", "Script.md + Storyboard"],
                ["AUDIO MASTER", `narration.wav · ${DURATION_SECONDS.toFixed(2)}s`],
                ["SAMPLE RATE", "24 kHz · mono · 16-bit"],
                ["FORMAT", "1920×1080 · 30 fps"],
                ["SCENES / SHOTS", "08 / 128"],
                ["FRAMES", "19,862"],
                ["ENGINE", "Remotion 4 · code-based"],
                ["HOST", "GitHub Actions · public"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 px-3 py-2">
                  <dt className="smallcaps text-greige">{k}</dt>
                  <dd className="tabular text-right text-[13px] font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex items-center justify-between border-t-[3px] border-ink bg-kodak px-3 py-2">
              <span className="smallcaps text-ink">Status</span>
              <span className="smallcaps text-ink">READY TO RENDER</span>
            </div>
          </aside>
        </div>

        {/* waveform band — the audio is the spine */}
        <div className="border-t-[3px] border-ink bg-manila pt-4">
          <div className="mx-auto flex max-w-[1560px] flex-wrap items-baseline justify-between gap-2 px-4 sm:px-8">
            <span className="smallcaps text-greige">
              অডিও ওয়েভফর্ম · ৭২০ স্যাম্পল বাকেট · লাল দাগ = সিন সীমা
            </span>
            <span className="tabular text-[12px] text-ink">
              {timecode(time)} <span className="text-greige">/ {timecode(DURATION_SECONDS)}</span>
            </span>
          </div>
          <div className="mt-2 px-4 pb-5 sm:px-8">
            <Waveform time={time} onSeek={seek} />
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------ gate */}
      <Gate
        playerRef={playerRef}
        time={time}
        playing={playing}
        sound={sound}
        onTogglePlay={togglePlay}
        onToggleSound={toggleSound}
      />

      {/* the active shot only changes ~128 times in 11 minutes, so the 128-row
          table is not reconciled on every one of the 19,862 playhead ticks */}
      <ShotList active={shotAt(time)} onSeek={seek} />
      <StaticFilmstrip onSeek={seek} />
      <StaticBinder />
      <StaticPipeline />
      <StaticFooter />

      <a
        href={REPO}
        target="_blank"
        rel="noreferrer"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-14 focus:z-50 focus:border-2 focus:border-ink focus:bg-kodak focus:px-3 focus:py-2 focus:font-mono focus:text-[12px]"
      >
        GitHub রিপো খুলুন
      </a>
    </div>
  );
}
