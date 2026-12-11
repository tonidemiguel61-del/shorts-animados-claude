import { makeShort } from "../Short";
import { BaileWorld } from "./world";
import { SHOTS, MARKS, W } from "./story";

export const Baile = makeShort({ shots: SHOTS, marks: MARKS, words: W, audio: "historias/baile.wav", bg: "#c9d6e6", make: () => new BaileWorld() });
