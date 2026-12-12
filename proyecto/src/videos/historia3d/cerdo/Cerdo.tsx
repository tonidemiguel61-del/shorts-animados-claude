import { makeShort } from "../Short";
import { CerdoWorld } from "./world";
import { SHOTS, MARKS, W } from "./story";

export const Cerdo = makeShort({ shots: SHOTS, marks: MARKS, words: W, audio: "historias/cerdo.wav", bg: "#9ec4e8", make: () => new CerdoWorld() });
