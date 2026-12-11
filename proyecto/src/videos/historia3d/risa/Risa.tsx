import { makeShort } from "../Short";
import { RisaWorld } from "./world";
import { SHOTS, MARKS, W } from "./story";

export const Risa = makeShort({ shots: SHOTS, marks: MARKS, words: W, audio: "historias/risa.wav", bg: "#c9d6e6", make: () => new RisaWorld() });
