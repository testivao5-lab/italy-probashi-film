import React, { useMemo, useState } from "react";
import { SCENES, SHOTS } from "../film/data";
import { shotAt, timecode } from "./Gate";

const pad = (n: number) => String(n).padStart(2, "0");

type Props = {
  time: number;
  onSeek: (t: number) => void;
};

export const ShotList: React.FC<Props> = ({ time, onSeek }) => {
  const [filter, setFilter] = useState<number | null>(null);
  const active = shotAt(time);
  const rows = useMemo(() => (filter === null ? SHOTS : SHOTS.filter((s) => s.scene === filter)), [filter]);
  const scene = SCENES.find((s) => s.no === (filter ?? active.scene));

  return (
    <section id="shots" className="mx-auto max-w-[1560px] px-4 py-16 sm:px-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-ink pb-3">
        <h2 className="font-slate text-[clamp(2.4rem,6vw,4.6rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.01em]">
          Shot List
          <span className="ml-4 align-middle font-mono text-[13px] font-medium tracking-[0.2em] text-china">
            {rows.length} SHOTS / 128
          </span>
        </h2>
        <p className="smallcaps text-greige">ক্লিক করলে ফিল্ম গেট ওই ফ্রেমে যাবে</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* camera report rail */}
        <aside className="lg:sticky lg:top-16 lg:self-start">
          <div className="border-[3px] border-ink bg-card">
            <div className="flex items-center justify-between bg-ink px-3 py-2">
              <span className="smallcaps text-kodak">Camera Report</span>
              <span className="smallcaps text-silver/60">ROLL A</span>
            </div>
            <dl className="divide-y divide-ink/15">
              {[
                ["SCENE", filter === null ? "ALL" : pad(filter ?? 0)],
                ["TAKE", "01"],
                ["FPS", "30"],
                ["FORMAT", "1920×1080"],
                ["FRAMES", "19,862"],
                ["DURATION", "00:11:02:01"],
                ["AUDIO", "24 kHz MONO"],
                ["SILENCE GAPS", "303"],
                ["VOICED", "52.3%"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between px-3 py-2">
                  <dt className="smallcaps text-greige">{k}</dt>
                  <dd className="tabular text-[13px] font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="border-t-[3px] border-ink p-3">
              <div className="smallcaps mb-2 text-greige">Now playing</div>
              <div className="tabular text-[13px] font-semibold text-china">{active.id}</div>
              <div className="mt-1 line-clamp-3 text-[13px] leading-snug text-ink/80">{active.cue}</div>
              <div className="tabular mt-2 text-[11px] text-greige">
                {timecode(active.start)} → {timecode(active.end)}
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="smallcaps mb-2 border-b border-ink/25 pb-1 text-greige">Scene filter</div>
            <div className="flex flex-wrap gap-1.5">
              <FilterChip label="ALL" on={filter === null} onClick={() => setFilter(null)} />
              {SCENES.map((s) => (
                <FilterChip key={s.no} label={pad(s.no)} on={filter === s.no} onClick={() => setFilter(s.no)} />
              ))}
            </div>
            {scene ? (
              <p className="mt-3 text-[13px] leading-snug text-ink/75">
                <span className="font-semibold">{scene.title}</span>
                <br />
                <span className="text-greige">{scene.location} · {scene.time}</span>
              </p>
            ) : null}
          </div>
        </aside>

        {/* the table is the headline */}
        <div className="min-w-0 overflow-x-auto border-t border-ink/30">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b-[3px] border-ink">
                <th className="smallcaps py-2 pr-3 text-greige">No.</th>
                <th className="smallcaps py-2 pr-3 text-greige">TC In</th>
                <th className="smallcaps py-2 pr-3 text-greige">Dur</th>
                <th className="smallcaps py-2 pr-3 text-greige">Sc</th>
                <th className="smallcaps py-2 pr-3 text-greige">Speaker</th>
                <th className="smallcaps py-2 pr-3 text-greige">Dialogue / Narration</th>
                <th className="smallcaps hidden py-2 pr-3 text-greige xl:table-cell">Camera</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => {
                const on = s.id === active.id;
                return (
                  <tr
                    key={s.id}
                    onClick={() => onSeek(s.start + 0.02)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSeek(s.start + 0.02);
                      }
                    }}
                    tabIndex={0}
                    aria-current={on ? "true" : undefined}
                    className={`cursor-pointer border-b border-ink/15 align-top transition-colors focus:outline-none focus-visible:bg-kodak/40 ${
                      on ? "bg-kodak/35" : "hover:bg-card"
                    }`}
                  >
                    <td className="tabular py-2 pr-3 text-[12px] font-semibold">
                      <span className={`mr-2 inline-block h-2 w-2 ${on ? "bg-china anim-blip" : "bg-transparent"}`} />
                      {s.id.replace("SHOT ", "")}
                    </td>
                    <td className="tabular py-2 pr-3 text-[12px] text-ink/75">{timecode(s.start)}</td>
                    <td className="tabular py-2 pr-3 text-[12px] text-greige">
                      {(s.end - s.start).toFixed(1)}s
                    </td>
                    <td className="tabular py-2 pr-3 text-[12px]">{pad(s.scene)}</td>
                    <td className="py-2 pr-3 text-[12px]">
                      <span
                        className={
                          s.speaker === "Narrator"
                            ? "text-greige"
                            : "bg-ink px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-kodak"
                        }
                      >
                        {s.speaker}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-[14px] leading-snug">
                      <span className="line-clamp-2">{s.cue}</span>
                      {s.visual ? (
                        <span className="mt-0.5 block line-clamp-1 text-[11px] text-greige">{s.visual}</span>
                      ) : null}
                    </td>
                    <td className="hidden py-2 pr-3 text-[11px] leading-snug text-greige xl:table-cell">
                      <span className="line-clamp-2">{s.camera || "—"}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

const FilterChip: React.FC<{ label: string; on: boolean; onClick: () => void }> = ({ label, on, onClick }) => (
  <button
    onClick={onClick}
    className={`tabular border-2 px-2.5 py-1 text-[12px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-china ${
      on ? "border-ink bg-ink text-kodak" : "border-ink/30 text-ink hover:border-ink"
    }`}
  >
    {label}
  </button>
);
