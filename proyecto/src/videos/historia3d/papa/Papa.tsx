import { makeShort } from "../Short";
import { PapaWorld } from "./world";
import { SHOTS, MARKS, W } from "./story";

export const Papa = makeShort({ shots: SHOTS, marks: MARKS, words: W, audio: "historias/papa.wav", bg: "#2a2230", make: () => new PapaWorld() });
