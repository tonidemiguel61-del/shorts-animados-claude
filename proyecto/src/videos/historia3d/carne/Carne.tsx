import { makeShort } from "../Short";
import { CarneWorld } from "./world";
import { SHOTS, MARKS, W } from "./story";

export const Carne = makeShort({ shots: SHOTS, marks: MARKS, words: W, audio: "historias/carne.wav", bg: "#8cbbe6", make: () => new CarneWorld() });
