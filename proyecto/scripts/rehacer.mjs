// Vuelve a sacar cuadros sueltos a tamaño completo (PNG) para sustituir cuadros fallidos del render:
// node scripts/rehacer.mjs <carpeta> <cuadros,separados>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
const [,, dir, frames] = process.argv;
fs.mkdirSync(dir, { recursive: true });
const root = process.cwd();
const BROWSER = process.env.CHROME_PATH || undefined;
const chromiumOptions = { gl: process.env.CHROME_GL || "angle" };
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const inputProps = { mute: true };
const comp = await selectComposition({ serveUrl, id: process.env.COMP || "Melaza", inputProps, browserExecutable: BROWSER, chromiumOptions });
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ serveUrl, composition: comp, frame: f, output: path.join(dir, `${String(f).padStart(4, "0")}.png`), imageFormat: "png",
    inputProps, browserExecutable: BROWSER, chromiumOptions, timeoutInMilliseconds: 240000 });
  console.log(f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
