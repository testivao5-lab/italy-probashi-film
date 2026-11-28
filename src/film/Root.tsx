import React from "react";
import { Composition } from "remotion";
import { MainStory } from "./MainStory";
import { DURATION_FRAMES, FPS } from "./data";
import { continueRender, delayRender } from "remotion";

// Fonts must be resolved before the first frame is captured, otherwise the
// headless browser burns Bengali text in a fallback face. Guarded with a
// timeout so a blocked font CDN can never hang the render or the page player.
let settled = false;
if (typeof window !== "undefined") {
  const handle = delayRender("film-fonts");
  const finish = () => {
    if (settled) return;
    settled = true;
    continueRender(handle);
  };
  const timer = setTimeout(finish, 8000);
  import("./fonts")
    .then((m) => m.waitForFonts())
    .catch(() => undefined)
    .then(() => {
      clearTimeout(timer);
      finish();
    });
}

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MainStory"
      component={MainStory}
      durationInFrames={DURATION_FRAMES}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{ withAudio: true }}
    />
  );
};
