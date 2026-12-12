import { makeShort } from "../Short";
import { HedorWorld } from "./world";
import { SHOTS, MARKS, W } from "./story";

export const Hedor = makeShort({ shots: SHOTS, marks: MARKS, words: W, audio: "historias/hedor.wav", bg: "#c9b98a", make: () => new HedorWorld() });
