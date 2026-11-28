import React from "react";
import { SCENES, SHOTS, DURATION_SECONDS, GAP_COUNT, VOICED_RATIO, LEADING_SILENCE } from "../film/data";
import { STILLS } from "../film/stills";

export const REPO = "https://github.com/testivao5-lab/italy-probashi-film";
const pad = (n: number) => String(n).padStart(2, "0");
const dur = (s: number) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;

/* ---------------------------------------------------------- filmstrip */
export const Filmstrip: React.FC<{ onSeek: (t: number) => void }> = ({ onSeek }) => (
  <section id="storyboard" className="border-t-[3px] border-ink bg-card py-14">
    <div className="mx-auto max-w-[1560px] px-4 sm:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-slate text-[clamp(2.4rem,6vw,4.6rem)] font-extrabold uppercase leading-[0.86]">
          Storyboard
          <span className="ml-4 align-middle font-mono text-[13px] font-medium tracking-[0.2em] text-china">
            8 SCENES / 10 PLATES
          </span>
        </h2>
        <p className="smallcaps text-greige">→ ডান দিকে স্ক্রল করুন · ক্লিক করলে সিন শুরু হবে</p>
      </header>
    </div>

    <div className="flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:px-8">
      {SCENES.map((s) => {
        const stills = STILLS[s.still] ?? [];
        const shots = SHOTS.filter((x) => x.scene === s.no);
        return (
          <button
            key={s.no}
            onClick={() => onSeek(s.start + 0.05)}
            className="group w-[330px] shrink-0 snap-start border-[3px] border-ink bg-gate text-left transition-transform hover:-translate-y-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-kodak sm:w-[400px]"
          >
            <div className="sprocket h-6" />
            <div className="relative aspect-video w-full overflow-hidden">
              <img
                src={stills[0]}
                alt={`Scene ${s.no}: ${s.title}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <span className="absolute left-2 top-2 bg-kodak px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-ink">
                SC {pad(s.no)}
              </span>
              {stills[1] ? (
                <span className="absolute bottom-2 right-2 border border-silver/50 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-silver">
                  +1 PLATE
                </span>
              ) : null}
            </div>
            <div className="sprocket h-6" />
            <div className="px-3 py-3">
              <h3 className="text-[17px] font-semibold leading-tight text-silver">{s.title}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.16em] text-silver/55">
                <span>{s.location}</span>
                <span className="text-kodak">{s.time}</span>
                <span>{shots.length} shots</span>
                <span>{dur(s.durationInFrames / 30)}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-[12px] leading-snug text-silver/45">{s.environment}</p>
            </div>
          </button>
        );
      })}
      <div className="w-2 shrink-0" />
    </div>
  </section>
);

/* ------------------------------------------------------------- binder */
const DOCS: { name: string; size: string; role: string; status: "INGESTED" | "REFERENCE" | "PENDING" }[] = [
  {
    name: "AUDIO-FIRST SCREENPLAY & CINEMATIC STORYBOARD.md",
    size: "72 KB",
    role: "৮ সিন · ১২৮ শট · অডিও কিউ, ভিজ্যুয়াল, ক্যামেরা, মুভমেন্ট",
    status: "INGESTED",
  },
  {
    name: "Script.md",
    size: "18 KB",
    role: "সম্পূর্ণ বাংলা স্ক্রিপ্ট — নারেশন ও সংলাপের ক্রম",
    status: "INGESTED",
  },
  {
    name: "Generated Audio November 28, 2026 — 1_14AM.wav",
    size: "30.3 MB",
    role: `narration master · ${DURATION_SECONDS.toFixed(2)}s · 24 kHz mono 16-bit`,
    status: "INGESTED",
  },
  {
    name: "Italy Probashi Series AI Blueprint.md",
    size: "68 KB",
    role: "সিরিজ বাইবল + স্টোরি ডেভেলপমেন্ট ও AI ওয়ার্কফ্লো",
    status: "REFERENCE",
  },
  {
    name: "Bangla Story Worlds ULTIMATE Master Bible FINAL.md",
    size: "145 KB",
    role: "গল্প-জগৎ মাস্টার বাইবল · চরিত্র ও বিশ্বের ধারাবাহিকতা",
    status: "REFERENCE",
  },
  {
    name: "illusion of life animation bible.md",
    size: "51 KB",
    role: "অ্যানিমেশন বাইবল — breathing, blink, weight shift নিয়ম",
    status: "REFERENCE",
  },
];

export const Binder: React.FC = () => (
  <section id="binder" className="mx-auto max-w-[1560px] px-4 py-16 sm:px-8">
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-ink pb-3">
      <h2 className="font-slate text-[clamp(2.4rem,6vw,4.6rem)] font-extrabold uppercase leading-[0.86]">
        The Binder
        <span className="ml-4 align-middle font-mono text-[13px] font-medium tracking-[0.2em] text-china">
          DRIVE → REPO
        </span>
      </h2>
      <p className="smallcaps text-greige">৬টি সোর্স ফাইল · সবই রিপোতে কমিট করা</p>
    </header>

    <ul className="border-t border-ink/30">
      {DOCS.map((d, i) => (
        <li
          key={d.name}
          className="grid grid-cols-[36px_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1 border-b border-ink/15 py-3 transition-colors hover:bg-card md:grid-cols-[36px_minmax(0,1.1fr)_minmax(0,1fr)_90px_120px]"
        >
          <span className="tabular text-[12px] text-greige">{pad(i + 1)}</span>
          <span className="break-words font-mono text-[13px] font-medium">{d.name}</span>
          <span className="col-span-2 text-[13px] leading-snug text-ink/75 md:col-span-1">{d.role}</span>
          <span className="tabular text-[12px] text-greige">{d.size}</span>
          <span
            className={`justify-self-start border-2 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] ${
              d.status === "INGESTED"
                ? "border-ink bg-kodak text-ink"
                : d.status === "PENDING"
                  ? "border-china text-china"
                  : "border-ink/30 text-greige"
            }`}
          >
            {d.status}
          </span>
        </li>
      ))}
    </ul>

    <div className="mt-8 grid gap-4 md:grid-cols-3">
      <Stat label="Rhythm detected" value={`${GAP_COUNT} gaps`} note="শব্দহীন পজ চেনা পড়েছে — শট সীমা ওখানে স্ন্যাপ হয়েছে" />
      <Stat label="Voiced ratio" value={`${(VOICED_RATIO * 100).toFixed(1)}%`} note="বাকিটা পজ/ইন্টারলিউড — সিন হোল্ড সেখানে বাড়ে" />
      <Stat label="Leading silence" value={`${LEADING_SILENCE.toFixed(2)}s`} note="অডিও কোনো সল্টে শুরু হয়নি — তাই স্লেট প্রথম শটের ওপর বার্ন-ইন" />
    </div>
  </section>
);

const Stat: React.FC<{ label: string; value: string; note: string }> = ({ label, value, note }) => (
  <div className="border-[3px] border-ink bg-card p-4">
    <div className="smallcaps text-greige">{label}</div>
    <div className="tabular mt-1 text-[26px] font-semibold leading-none">{value}</div>
    <p className="mt-2 text-[12px] leading-snug text-ink/70">{note}</p>
  </div>
);

/* ------------------------------------------------------------ pipeline */
const STEPS = [
  ["01", "commit & push", "যেকোনো এডিট — script, shot timing, still — main-এ পুশ করুন"],
  ["02", "ingest", "tools/ingest.mjs স্ক্রিপ্ট-কে timeline-এ রূপান্তর করে src/film/data.ts লেখে"],
  ["03", "render", "GitHub Actions ubuntu-latest রানারে Remotion পুরো ১৯,৮৬২ ফ্রেম রেন্ডার করে"],
  ["04", "artifact", "MP4 artifact হিসেবে থাকে — থেকে ডাউনলোড, বা Studio থেকে আবার রেন্ডার"],
];

export const Pipeline: React.FC = () => (
  <section id="render" className="border-t-[3px] border-ink bg-gate py-16 text-silver">
    <div className="mx-auto max-w-[1560px] px-4 sm:px-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-silver/30 pb-3">
        <h2 className="font-slate text-[clamp(2.4rem,6vw,4.6rem)] font-extrabold uppercase leading-[0.86] text-silver">
          Render Farm
          <span className="ml-4 align-middle font-mono text-[13px] font-medium tracking-[0.2em] text-kodak">
            GITHUB ACTIONS
          </span>
        </h2>
        <p className="smallcaps text-silver/50">পাবলিক রিপো · বেশি কোর · ফ্রি মিনিট</p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <ol className="space-y-5">
          {STEPS.map(([n, t, d]) => (
            <li key={n} className="flex gap-4 border-b border-silver/15 pb-5">
              <span className="tabular shrink-0 text-[26px] font-semibold leading-none text-kodak">{n}</span>
              <div>
                <div className="font-mono text-[13px] uppercase tracking-[0.2em] text-silver">{t}</div>
                <p className="mt-1 text-[14px] leading-snug text-silver/65">{d}</p>
              </div>
            </li>
          ))}
        </ol>

        <div>
          <div className="border border-silver/30 bg-black/45">
            <div className="flex items-center justify-between border-b border-silver/25 px-4 py-2">
              <span className="smallcaps text-silver/60">.github/workflows/render.yml</span>
              <span className="smallcaps text-kodak">ubuntu-latest</span>
            </div>
            <pre className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-relaxed text-silver/85">{`on:
  push:    { branches: [main] }
  workflow_dispatch:

jobs:
  render:
    runs-on: ubuntu-latest      # 4 vCPU / 16 GB (public repo)
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: node tools/ingest.mjs
      - run: npx remotion render MainStory out/film.mp4
        env:
          REMOTION_TOKEN: \${{ secrets.RENDER_TOKEN }}
      - uses: actions/upload-artifact@v4
        with:
          name: italy-probashi-film
          path: out/film.mp4`}</pre>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={REPO}
              target="_blank"
              rel="noreferrer"
              className="border-2 border-kodak bg-kodak px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-transparent hover:text-kodak focus:outline-none focus-visible:ring-2 focus-visible:ring-silver"
            >
              ↗ রিপো খুলুন
            </a>
            <code className="border border-silver/30 px-3 py-2 font-mono text-[12px] text-silver/70">
              git push origin main → রেন্ডার শুরু
            </code>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {[
              ["FRAMES", "19,862"],
              ["FPS", "30"],
              ["CONCURRENCY", "4"],
              ["OUTPUT", "MP4 · H.264"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="smallcaps text-silver/45">{k}</dt>
                <dd className="tabular text-[15px] font-semibold text-kodak">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  </section>
);

/* -------------------------------------------------------------- footer */
export const Footer: React.FC = () => (
  <footer className="border-t-[3px] border-ink bg-manila">
    <div className="mx-auto flex max-w-[1560px] flex-wrap items-center justify-between gap-6 px-4 py-10 sm:px-8">
      <div>
        <div className="font-slate text-[clamp(1.6rem,3vw,2.4rem)] font-extrabold uppercase leading-none">
          ভাই, আমি ইতালি আসতেছি!
        </div>
        <p className="mt-2 max-w-xl font-editorial text-[15px] italic text-ink/70">
          “অডিও হলো গল্পের মেরুদণ্ড। স্টোরিবোর্ড সেই অডিওর দৃশ্যমান রূপ। অ্যানিমেশন সেই দৃশ্যকে জীবন্ত করবে।”
        </p>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-greige">
          Part 6 · Remotion Implementation Plan — source doc
        </p>
      </div>

      <div className="rotate-[-4deg] border-[3px] border-china px-4 py-2 text-center">
        <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-china">Revision 01</div>
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-china/80">auto-ingested · drive→remotion</div>
      </div>
    </div>
    <div className="border-t border-ink/20 py-4 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-greige">
      {REPO.replace("https://", "")} · 8 scenes · 128 shots · {DURATION_SECONDS.toFixed(2)} seconds
    </div>
  </footer>
);
