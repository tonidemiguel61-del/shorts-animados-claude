import { makeShort } from "../Short";
import { VeranoWorld } from "./world";
import { SHOTS, MARKS, W } from "./story";

export const Verano = makeShort({ shots: SHOTS, marks: MARKS, words: W, audio: "historias/verano.wav", bg: "#b9bec6", make: () => new VeranoWorld() });
