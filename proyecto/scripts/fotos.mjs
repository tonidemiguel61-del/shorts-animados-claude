// Saca fotos sueltas: node stills.mjs <salida_prefijo> <cuadros,separados> [escala]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [,, prefix, frames, scale = "0.5"] = process.argv;
const root = process.cwd();
const BROWSER = process.env.CHROME_PATH || undefined;
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const inputProps = { mute: true, ...(process.env.NOSUBS ? { nosubs: true } : {}) };
const comp = await selectComposition({ serveUrl, id: process.env.COMP || "Melaza", inputProps, browserExecutable: BROWSER, chromiumOptions: { gl: process.env.CHROME_GL || "angle" } });
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ serveUrl, composition: comp, frame: f, output: `${prefix}${String(f).padStart(4, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 85, scale: Number(scale), inputProps,
    browserExecutable: BROWSER, chromiumOptions: { gl: process.env.CHROME_GL || "angle" }, timeoutInMilliseconds: 240000 });
  console.log(f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
