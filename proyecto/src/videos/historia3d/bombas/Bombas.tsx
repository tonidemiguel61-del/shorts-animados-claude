import { makeShort } from "../Short";
import { BombasWorld } from "./world";
import { SHOTS, MARKS, W } from "./story";

export const Bombas = makeShort({ shots: SHOTS, marks: MARKS, words: W, audio: "historias/bombas.wav", bg: "#c8d8e8", make: () => new BombasWorld() });
