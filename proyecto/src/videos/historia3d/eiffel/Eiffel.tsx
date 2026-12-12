import { makeShort } from "../Short";
import { EiffelWorld } from "./world";
import { SHOTS, MARKS, W } from "./story";

export const Eiffel = makeShort({ shots: SHOTS, marks: MARKS, words: W, audio: "historias/eiffel.wav", bg: "#9ec4e8", make: () => new EiffelWorld() });
