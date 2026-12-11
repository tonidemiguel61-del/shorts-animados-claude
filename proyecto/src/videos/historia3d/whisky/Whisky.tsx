import { makeShort } from "../Short";
import { WhiskyWorld } from "./world";
import { SHOTS, MARKS, W } from "./story";

export const Whisky = makeShort({ shots: SHOTS, marks: MARKS, words: W, audio: "historias/whisky.wav", bg: "#1a1424", make: () => new WhiskyWorld() });
