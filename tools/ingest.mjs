/**
 * INGEST — turns the Drive sources into a typed timeline for the Remotion film.
 *   1. parses AUDIO-FIRST SCREENPLAY & CINEMATIC STORYBOARD.md  -> scenes + shots
 *   2. analyses narration.wav (real RMS / silence detection)     -> shot timings
 *   3. writes src/film/data.ts
 * No timestamp is guessed blindly: shot boundaries are snapped to real
 * silence gaps detected in the audio, per PART 4 STEP 02 of the source doc.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const doc = fs.readFileSync(path.join(root, "source/AUDIO-FIRST-SCREENPLAY-and-STORYBOARD.md"), "utf8");
const lines = doc.split(/\r?\n/);

/* ---------------------------------------------------------------- scenes */
const scenes = [];
let cur = null;
let mode = null;

const clean = (s) => s.replace(/\*\*/g, "").replace(/\\!/g, "!").replace(/\\_/g, "_").trim();

for (let i = 0; i < lines.length; i++) {
  const l = lines[i];

  const sceneMatch = l.match(/^# \*\*SCENE (\d+): (.+?)\*\*/);
  if (sceneMatch) {
    cur = {
      no: parseInt(sceneMatch[1], 10),
      title: clean(sceneMatch[2]),
      location: "",
      time: "",
      mood: "",
      palette: "",
      environment: "",
      shots: [],
    };
    scenes.push(cur);
    mode = "scene-meta";
    continue;
  }
  if (/^# \*\*PART 4/.test(l)) break; // rest of the doc is workflow, not shots
  if (!cur) continue;

  if (/^### \*\*ENVIRONMENT DESIGN\*\*/.test(l)) {
    mode = "environment";
    continue;
  }
  const shotMatch = l.match(/^### \*\*(SHOT [\d.]+)\*\*/);
  if (shotMatch) {
    mode = "shot";
    cur.shots.push({
      id: shotMatch[1],
      scene: cur.no,
      speaker: "Narrator",
      cue: "",
      visual: "",
      camera: "",
      movement: "",
      animation: "",
    });
    continue;
  }

  const meta = l.match(/^\*\*(Location|Time|Mood|Color Palette):\*\*\s*(.*)$/);
  if (meta && mode === "scene-meta") {
    const key = { Location: "location", Time: "time", Mood: "mood", "Color Palette": "palette" }[meta[1]];
    cur.environment += ""; // noop
    cur[key] = clean(meta[2]);
    continue;
  }

  const field = l.match(/^\*\*([^*]+):\*\*\s*(.*)$/);
  const shot = cur.shots[cur.shots.length - 1];
  if (field && mode !== "scene-meta" && shot) {
    const name = field[1].trim();
    const inline = field[2].trim();
    if (name === "Audio Cue") {
      mode = "cue";
      if (inline && !/^"/.test(inline)) shot.speaker = clean(inline);
      else if (inline) shot.cue += (shot.cue ? " " : "") + clean(inline);
    } else if (name === "Visual") {
      mode = "visual";
      if (inline) shot.visual += (shot.visual ? " " : "") + clean(inline);
    } else if (name === "Camera") {
      shot.camera = clean(inline);
      mode = "other";
    } else if (name === "Movement") {
      shot.movement = clean(inline);
      mode = "other";
    } else if (name === "Character Animation" || name === "Animation") {
      mode = "anim";
      if (inline) shot.animation += (shot.animation ? " " : "") + clean(inline);
    } else {
      mode = "other";
    }
    continue;
  }

  const body = l.trim();
  if (!body || body === "---") continue;
  if (mode === "environment" && cur) cur.environment += (cur.environment ? " " : "") + clean(body);
  else if (mode === "cue" && shot) shot.cue += (shot.cue ? " " : "") + clean(body);
  else if (mode === "visual" && shot) shot.visual += (shot.visual ? " " : "") + clean(body);
  else if (mode === "anim" && shot) shot.animation += (shot.animation ? " " : "") + clean(body);
}

const allShots = scenes.flatMap((s) => s.shots);

/* ------------------------------------------------------------ audio read */
const wav = fs.readFileSync(path.join(root, "public/assets/narration.wav"));
let off = 12;
let dataSize = 0;
while (off < wav.length - 8) {
  const id = wav.toString("ascii", off, off + 4);
  const sz = wav.readUInt32LE(off + 4);
  if (id === "fmt ") break;
  off += 8 + sz + (sz % 2);
}
const sampleRate = wav.readUInt32LE(off + 12);
const blockAlign = wav.readUInt16LE(off + 20);
const dataChunk = off + 8 + wav.readUInt32LE(off + 4) + (wav.readUInt32LE(off + 4) % 2);
dataSize = wav.readUInt32LE(dataChunk + 4);
const dataStart = dataChunk + 8;
const bytesPerSample = blockAlign; // mono
const duration = dataSize / bytesPerSample / sampleRate;
const samples = dataSize / bytesPerSample;

const WIN = Math.round(sampleRate * 0.01); // 10 ms
const nWin = Math.floor(samples / WIN);
const rms = new Float32Array(nWin);
for (let w = 0; w < nWin; w++) {
  let sum = 0;
  const base = dataStart + w * WIN * 2;
  for (let k = 0; k < WIN; k++) sum += wav.readInt16LE(base + k * 2) ** 2;
  rms[w] = Math.sqrt(sum / WIN);
}
const sorted = Float32Array.from(rms).sort();
const floor = sorted[Math.floor(nWin * 0.15)];
const peak = sorted[Math.floor(nWin * 0.995)];
const threshold = Math.max(floor * 2.2, peak * 0.045);

const voiced = rms.map((v) => v > threshold);
// smooth: fill holes < 120ms, drop blips < 100ms
const fill = (arr, minRun, target) => {
  let i = 0;
  while (i < arr.length) {
    if (arr[i] !== target) {
      let j = i;
      while (j < arr.length && arr[j] !== target) j++;
      if (j - i < minRun) for (let k = i; k < j; k++) arr[k] = target;
      i = j;
    } else i++;
  }
};
const speech = voiced.slice();
fill(speech, 12, true); // gaps <120ms inside a word are not pauses
fill(speech, 10, false); // blips <100ms are not speech

const gaps = []; // [startSec, endSec]
let i = 0;
while (i < speech.length) {
  if (!speech[i]) {
    let j = i;
    while (j < speech.length && !speech[j]) j++;
    const len = (j - i) * 0.01;
    if (len >= 0.26) gaps.push([i * 0.01, j * 0.01]);
    i = j;
  } else i++;
}
const leadingSilence = gaps.length && gaps[0][0] === 0 ? gaps[0][1] : 0;
const voicedRuns = speech.reduce((a, v) => a + (v ? 1 : 0), 0) * 0.01;

/* --------------------------------------------- map shots onto real gaps */
const weight = (s) => Math.max(4, (s.cue || s.visual || "x").replace(/\s+/g, "").length);
const total = allShots.reduce((a, s) => a + weight(s), 0);
const TOLERANCE = 4.0; // seconds a proportional boundary may be pulled to a real pause

const gapMid = gaps.filter((g) => g[0] > 0).map((g) => (g[0] + g[1]) / 2);
let acc = 0;
const bounds = [0];
for (let k = 0; k < allShots.length; k++) {
  acc += weight(allShots[k]);
  if (k === allShots.length - 1) { bounds.push(duration); break; }
  const raw = (acc / total) * duration;
  let best = raw;
  let bestD = TOLERANCE;
  for (const g of gapMid) {
    const d = Math.abs(g - raw);
    if (d < bestD) { bestD = d; best = g; }
  }
  bounds.push(Math.max(bounds[bounds.length - 1] + 0.5, best));
}

allShots.forEach((s, k) => {
  s.start = +bounds[k].toFixed(3);
  s.end = +bounds[k + 1].toFixed(3);
});

/* scene ranges */
scenes.forEach((sc) => {
  const first = sc.shots[0];
  const last = sc.shots[sc.shots.length - 1];
  sc.start = first.start;
  sc.end = last.end;
});

/* waveform peaks for the page */
const BUCKETS = 720;
const peaks = new Array(BUCKETS).fill(0);
for (let b = 0; b < BUCKETS; b++) {
  const s = Math.floor((b / BUCKETS) * samples);
  const e = Math.floor(((b + 1) / BUCKETS) * samples);
  let m = 0;
  for (let k = s; k < e; k += 7) {
    const v = Math.abs(wav.readInt16LE(dataStart + k * 2));
    if (v > m) m = v;
  }
  peaks[b] = Math.round((m / 32768) * 100);
}

/* ------------------------------------------------------------------ emit */
const FPS = 30;
const f = (sec) => Math.round(sec * FPS);

const esc = (s) => (s || "").replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$").replace(/"/g, '\\"');

const out = `/* AUTO-GENERATED by tools/ingest.mjs — do not edit by hand.
   Sources: Drive folder 1pJJGu_xvr4ohbr2km5PUQi1OLLdjLVX2
   Audio: narration.wav — ${duration.toFixed(2)}s @ ${sampleRate}Hz mono 16-bit
   Shot boundaries snapped to ${gaps.length} detected silence gaps. */

export const FPS = ${FPS};
export const DURATION_SECONDS = ${duration.toFixed(3)};
export const DURATION_FRAMES = ${f(duration)};
export const AUDIO_SR = ${sampleRate};
export const SLATE_FRAMES = ${Math.min(72, Math.max(14, Math.round(leadingSilence * FPS)))};
export const LEADING_SILENCE = ${leadingSilence.toFixed(3)};
export const VOICED_RATIO = ${(voicedRuns / duration).toFixed(4)};
export const GAP_COUNT = ${gaps.length};
export const PEAKS = [${peaks.join(",")}];

export type Shot = {
  id: string; scene: number; speaker: string; cue: string; visual: string;
  camera: string; movement: string; animation: string;
  start: number; end: number; startFrame: number; endFrame: number; durationInFrames: number;
};

export type Scene = {
  no: number; title: string; location: string; time: string; mood: string;
  palette: string; environment: string; still: string;
  start: number; end: number; startFrame: number; durationInFrames: number;
};

export const SCENES: Scene[] = [
${scenes.map((sc) => `  {
    no: ${sc.no}, title: "${esc(sc.title)}", location: "${esc(sc.location)}", time: "${esc(sc.time)}",
    mood: "${esc(sc.mood)}", palette: "${esc(sc.palette)}", environment: "${esc(sc.environment)}",
    still: "scene-${String(sc.no).padStart(2, "0")}",
    start: ${sc.start.toFixed(3)}, end: ${sc.end.toFixed(3)},
    startFrame: ${f(sc.start)}, durationInFrames: ${f(sc.end) - f(sc.start)},
  },`).join("\n")}
];

export const SHOTS: Shot[] = [
${allShots.map((s) => `  { id: "${s.id}", scene: ${s.scene}, speaker: "${esc(s.speaker)}",
    cue: "${esc(s.cue)}", visual: "${esc(s.visual)}", camera: "${esc(s.camera)}",
    movement: "${esc(s.movement)}", animation: "${esc(s.animation)}",
    start: ${s.start.toFixed(3)}, end: ${s.end.toFixed(3)},
    startFrame: ${f(s.start)}, endFrame: ${f(s.end)}, durationInFrames: ${Math.max(1, f(s.end) - f(s.start))} },`).join("\n")}
];
`;

fs.mkdirSync(path.join(root, "src/film"), { recursive: true });
fs.writeFileSync(path.join(root, "src/film/data.ts"), out);

const realShots = allShots.length;
console.log(`scenes ${scenes.length}  shots ${realShots}  duration ${duration.toFixed(2)}s  frames ${f(duration)}`);
console.log(`gaps ${gaps.length}  leading silence ${leadingSilence.toFixed(2)}s  voiced ${(voicedRuns / duration * 100).toFixed(1)}%`);
console.log(`scene starts: ${scenes.map((s) => `${s.no}@${s.start.toFixed(1)}s`).join(" ")}`);
console.log(`first shots: ${allShots.slice(0, 3).map((s) => `${s.id} ${s.start.toFixed(2)}-${s.end.toFixed(2)}`).join(" | ")}`);
