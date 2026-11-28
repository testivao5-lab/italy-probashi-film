import scene01 from "../assets/img/scene-01.jpg";
import scene02 from "../assets/img/scene-02.jpg";
import scene03 from "../assets/img/scene-03.jpg";
import scene04 from "../assets/img/scene-04.jpg";
import scene05 from "../assets/img/scene-05.jpg";
import scene06 from "../assets/img/scene-06.jpg";
import scene07 from "../assets/img/scene-07.jpg";
import scene08 from "../assets/img/scene-08.jpg";
import kitchen from "../assets/img/kitchen.jpg";
import roomPhone from "../assets/img/room-phone.jpg";

/** Each scene plays one or two plates; plates are cut on the audio-aligned beat. */
export const STILLS: Record<string, string[]> = {
  "scene-01": [scene01, kitchen],
  "scene-02": [scene02, roomPhone],
  "scene-03": [scene03],
  "scene-04": [scene04],
  "scene-05": [scene05],
  "scene-06": [scene06],
  "scene-07": [scene07],
  "scene-08": [scene08],
};

export const PLATE_ORDER = [
  scene01, kitchen, scene02, roomPhone, scene03, scene04, scene05, scene06, scene07, scene08,
];
