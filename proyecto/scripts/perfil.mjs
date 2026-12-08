// node scripts/perfil.mjs salida.png  -> foto de perfil 1080 x 1080
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const out = process.argv[2] || "out/perfil.png";
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src/index.ts") });
const browserExecutable = process.env.CHROME_PATH || undefined;
const comp = await selectComposition({ serveUrl, id: "Perfil", inputProps: {}, browserExecutable });
await renderStill({ serveUrl, composition: comp, frame: 0, output: out, imageFormat: "png", browserExecutable });
console.log("listo", out);
