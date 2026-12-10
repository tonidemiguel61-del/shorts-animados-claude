// Renderiza el short a MP4: node scripts/render.mjs [salida.mp4] [desde-hasta] [concurrencia]
// Ejemplo: node scripts/render.mjs out/melaza.mp4            (todo)
//          node scripts/render.mjs out/prueba.mp4 880-1040 2  (solo un tramo)
// Variables opcionales: CHROME_PATH (navegador), CHROME_GL (angle | swangle | egl), SCALE (1 = 1080x1920)
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [,, out = "out/melaza.mp4", range, conc = "2"] = process.argv;
const browserExecutable = process.env.CHROME_PATH || undefined;
const chromiumOptions = { gl: process.env.CHROME_GL || "angle" };
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src/index.ts") });
const inputProps = { ...(process.env.MUTE ? { mute: true } : {}), ...(process.env.NOSUBS ? { nosubs: true } : {}) };
const composition = await selectComposition({ serveUrl, id: process.env.COMP || "Melaza", inputProps, browserExecutable, chromiumOptions });
const frameRange = range ? range.split("-").map(Number) : undefined;
let last = 0;
const t0 = Date.now();
await renderMedia({
  serveUrl, composition, codec: "h264", crf: 18, outputLocation: out, inputProps, browserExecutable, chromiumOptions,
  frameRange, concurrency: Number(conc), scale: Number(process.env.SCALE || 1), timeoutInMilliseconds: 300000,
  onProgress: ({ renderedFrames, progress }) => {
    if (renderedFrames - last >= 30 || progress === 1) {
      last = renderedFrames;
      const s = (Date.now() - t0) / 1000;
      console.log(`${renderedFrames} cuadros · ${(progress * 100).toFixed(0)} % · ${(s / Math.max(1, renderedFrames)).toFixed(1)} s/cuadro`);
    }
  },
});
console.log("listo:", out, ((Date.now() - t0) / 60000).toFixed(1), "min");
