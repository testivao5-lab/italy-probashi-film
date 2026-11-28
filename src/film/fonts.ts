import { loadFont as loadAnek } from "@remotion/google-fonts/AnekBangla";
import { loadFont as loadPlex } from "@remotion/google-fonts/IBMPlexMono";

export const anek = loadAnek();
export const plex = loadPlex();

export const FONT_BN = `${anek.fontFamily}, "Noto Sans Bengali", sans-serif`;
export const FONT_MONO = `${plex.fontFamily}, ${anek.fontFamily}, ui-monospace, monospace`;

export const waitForFonts = () => Promise.all([anek.waitUntilDone(), plex.waitUntilDone()]);
