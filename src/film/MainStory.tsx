import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SCENES, SHOTS, DURATION_FRAMES, FPS, type Scene, type Shot } from "./data";
import { STILLS } from "./stills";
import { C } from "./theme";
import { FONT_BN, FONT_MONO } from "./fonts";

export type FilmProps = { withAudio?: boolean };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pad2 = (n: number) => String(n).padStart(2, "0");

const BY_SCENE: Record<number, Shot[]> = {};
for (const s of SHOTS) (BY_SCENE[s.scene] ??= []).push(s);

const timecode = (frame: number) => {
  const f = Math.max(0, frame);
  const ff = f % FPS;
  const total = Math.floor(f / FPS);
  return `${pad2(Math.floor(total / 3600))}:${pad2(Math.floor(total / 60) % 60)}:${pad2(total % 60)}:${pad2(ff)}`;
};

/* ------------------------------------------------------------------ plate */
const SceneBlock: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const dur = Math.max(1, scene.durationInFrames);
  const p = frame / dur;
  const plates = STILLS[scene.still] ?? STILLS["scene-01"];

  // Storyboard camera language: most scenes push in, scene 08 pulls back.
  const pushIn = scene.no !== 8;
  const scale = interpolate(p, [0, 1], pushIn ? [1.05, 1.17] : [1.17, 1.05]);
  const dx = interpolate(p, [0, 1], pushIn ? [-16, 12] : [12, -8]);
  const dy = interpolate(p, [0, 1], [10, -10]);

  const cut = plates.length > 1 ? 0.46 : 1;
  const aOp = interpolate(p, [cut - 0.02, cut + 0.02], [1, 0], clamp);
  const shots = BY_SCENE[scene.no] ?? [];

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.gate }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale}) translate(${dx}px, ${dy}px)`,
          transformOrigin: "50% 50%",
        }}
      >
        <Img
          src={plates[0]}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: aOp }}
        />
        {plates[1] ? (
          <Img
            src={plates[1]}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 1 - aOp }}
          />
        ) : null}
      </AbsoluteFill>

      {/* grade: tungsten warmth into the highlights, olive in the shadows */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(120% 90% at 50% 45%, rgba(255,184,28,0.10) 0%, rgba(12,11,9,0.0) 45%, rgba(12,11,9,0.62) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(12,11,9,0.55) 0%, rgba(12,11,9,0) 22%, rgba(12,11,9,0) 62%, rgba(12,11,9,0.78) 100%)",
        }}
      />

      {/* scene stamp, top centre */}
      <div
        style={{
          position: "absolute",
          top: 42,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_MONO,
          fontSize: 17,
          letterSpacing: "0.34em",
          color: C.yellow,
          opacity: interpolate(frame, [0, 10, 64, 84], [0, 0.95, 0.95, 0], clamp),
        }}
      >
        SCENE {pad2(scene.no)}
        <span
          style={{
            fontFamily: FONT_BN,
            color: "rgba(201,196,182,0.78)",
            marginLeft: 18,
            letterSpacing: "0.1em",
            textTransform: "none",
          }}
        >
          {scene.location} · {scene.time}
        </span>
      </div>

      {shots.map((s) => {
        const from = s.startFrame - scene.startFrame;
        if (from + s.durationInFrames <= 0 || from >= dur) return null;
        return (
          <Sequence key={s.id} from={Math.max(0, from)} durationInFrames={Math.min(s.durationInFrames, dur - Math.max(0, from))} name={s.id}>
            <ShotOverlay shot={s} scene={scene} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ shot */
const ShotOverlay: React.FC<{ shot: Shot; scene: Scene }> = ({ shot, scene }) => {
  const frame = useCurrentFrame();
  const dur = shot.durationInFrames;
  const text = shot.cue || shot.visual;
  const len = text.length;
  const revealEnd = Math.max(8, Math.min(dur - 8, len * 1.15));
  const chars = Math.round(interpolate(frame, [3, revealEnd], [0, len], clamp));
  const op = interpolate(frame, [0, 5, Math.max(6, dur - 7), Math.max(7, dur - 1)], [0, 1, 1, 0], clamp);
  const speaking = shot.speaker !== "Narrator" && shot.speaker.length > 0;

  return (
    <AbsoluteFill>
      {/* camera-report burn-in, lower left */}
      <div
        style={{
          position: "absolute",
          left: 56,
          top: 96,
          fontFamily: FONT_MONO,
          fontSize: 17,
          lineHeight: 1.7,
          letterSpacing: "0.18em",
          color: "rgba(201,196,182,0.62)",
          opacity: op,
          textTransform: "uppercase",
        }}
      >
        <div>
          SC{pad2(scene.no)} / {shot.id}
        </div>
        {shot.camera ? (
          <div
            style={{
              fontFamily: FONT_BN,
              maxWidth: 460,
              fontSize: 15,
              letterSpacing: "0.04em",
              color: "rgba(201,196,182,0.42)",
              textTransform: "none",
            }}
          >
            {shot.camera}
          </div>
        ) : null}
      </div>

      {/* subtitle */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 88, display: "flex", justifyContent: "center", opacity: op }}>
        <div
          style={{
            maxWidth: 1420,
            background: "rgba(12,11,9,0.80)",
            borderTop: `3px solid ${C.yellow}`,
            padding: "16px 40px 22px",
            boxShadow: "0 18px 60px rgba(0,0,0,0.55)",
          }}
        >
          {speaking ? (
            <div
              style={{
                display: "inline-block",
                background: C.yellow,
                color: C.ink,
                fontFamily: FONT_MONO,
                fontSize: 15,
                letterSpacing: "0.24em",
                padding: "3px 12px",
                marginBottom: 10,
                textTransform: "uppercase",
              }}
            >
              {shot.speaker}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: FONT_BN,
              fontWeight: 500,
              fontSize: 44,
              lineHeight: 1.5,
              color: "#F6F1E6",
              textShadow: "0 2px 10px rgba(0,0,0,0.8)",
            }}
          >
            {text.slice(0, chars)}
            <span style={{ opacity: chars < len ? 0.7 : 0 }}>|</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- gate: grain etc. */
const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='220' height='220' filter='url(%23n)' opacity='0.55'/></svg>\")";

const FilmGate: React.FC = () => {
  const frame = useCurrentFrame();
  const gx = Math.round((random(`gx${frame}`) - 0.5) * 180);
  const gy = Math.round((random(`gy${frame}`) - 0.5) * 180);
  const weaveX = (random(`wx${Math.floor(frame / 2)}`) - 0.5) * 2.4;
  const weaveY = (random(`wy${Math.floor(frame / 3)}`) - 0.5) * 2.4;
  return (
    <>
      <AbsoluteFill style={{ transform: `translate(${weaveX}px, ${weaveY}px)`, pointerEvents: "none" }}>
        <AbsoluteFill
          style={{
            backgroundImage: NOISE,
            backgroundSize: "220px 220px",
            backgroundPosition: `${gx}px ${gy}px`,
            opacity: 0.13,
            mixBlendMode: "overlay",
          }}
        />
        <AbsoluteFill
          style={{
            background: "radial-gradient(115% 105% at 50% 50%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)",
          }}
        />
        <AbsoluteFill
          style={{
            background: "linear-gradient(90deg, rgba(12,11,9,0.35) 0%, rgba(0,0,0,0) 6%, rgba(0,0,0,0) 94%, rgba(12,11,9,0.35) 100%)",
          }}
        />
      </AbsoluteFill>
    </>
  );
};

/* --------------------------------------------------------- burned-in data */
const BurnIn: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      position: "absolute",
      top: 42,
      right: 56,
      fontFamily: FONT_MONO,
      fontSize: 18,
      letterSpacing: "0.2em",
      color: "rgba(201,196,182,0.7)",
      textShadow: "0 1px 6px rgba(0,0,0,0.9)",
    }}
  >
    {timecode(frame)}
    <span style={{ color: C.red, marginLeft: 14 }}>●</span>
  </div>
);

/* ------------------------------------------------------------------ slate */
const SLATE_FRAMES = 54;

const Slate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame > SLATE_FRAMES) return null;

  const arm = spring({ frame: frame - 7, fps, config: { damping: 13, stiffness: 240, mass: 0.7 } });
  const angle = interpolate(arm, [0, 1], [-27, 0]);
  const back = interpolate(frame, [0, 6, 44, SLATE_FRAMES], [0, 1, 1, 0], clamp);
  const stamp = interpolate(frame, [18, 26], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ opacity: back, background: "rgba(12,11,9,0.90)", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 900, maxWidth: "92%" }}>
        <svg viewBox="0 0 900 250" width="100%" style={{ display: "block" }}>
          <defs>
            <pattern id="clap" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
              <rect width="64" height="64" fill="#F6F1E6" />
              <path d="M0 0 L32 0 L0 64 Z" fill="#17140F" />
              <path d="M64 64 L32 64 L64 0 Z" fill="#17140F" />
            </pattern>
          </defs>
          <g transform={`rotate(${angle} 30 168)`}>
            <rect x="30" y="96" width="840" height="72" fill="url(#clap)" stroke="#F6F1E6" strokeWidth="5" />
          </g>
          <rect x="30" y="168" width="840" height="66" fill="#17140F" stroke="#F6F1E6" strokeWidth="5" />
          <text x="52" y="212" fill="#FFB81C" fontFamily="IBM Plex Mono, monospace" fontSize="30" letterSpacing="6">
            SC 01–08 / TAKE 01 / 30 FPS
          </text>
          <rect x="700" y="182" width="140" height="38" fill="#D2352A" />
          <text x="716" y="209" fill="#F6F1E6" fontFamily="IBM Plex Mono, monospace" fontSize="22" letterSpacing="3">
            ROLL A
          </text>
        </svg>

        <div style={{ marginTop: 34, opacity: stamp, transform: `scale(${interpolate(stamp, [0, 1], [0.97, 1])})` }}>
          <div
            style={{
              fontFamily: FONT_BN,
              fontWeight: 800,
              fontSize: 96,
              lineHeight: 1.05,
              color: "#F6F1E6",
              letterSpacing: "-0.02em",
            }}
          >
            ভাই, আমি ইতালি আসতেছি!
          </div>
          <div
            style={{
              marginTop: 18,
              fontFamily: FONT_MONO,
              fontSize: 20,
              letterSpacing: "0.3em",
              color: C.greige,
              textTransform: "uppercase",
            }}
          >
            ইতালি প্রবাসী · পর্ব ০১ · অডিও-ফার্স্ট
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ film */
export const MainStory: React.FC<FilmProps> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const out = interpolate(frame, [durationInFrames - 72, durationInFrames - 8], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: C.gate, fontFamily: FONT_BN }}>
      {withAudio ? <Audio src={staticFile("assets/narration.wav")} /> : null}

      {SCENES.map((scene) => (
        <Sequence
          key={scene.no}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
          name={`SCENE ${pad2(scene.no)}`}
        >
          <SceneBlock scene={scene} />
        </Sequence>
      ))}

      <BurnIn frame={frame} />
      <FilmGate />
      <Slate />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: out, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export { DURATION_FRAMES };
