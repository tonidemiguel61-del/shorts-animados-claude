// Vuelve a renderizar cuadros sueltos (los que salieron «en mosaico») como PNG, reintentando si vuelven a salir mal.
// Uso: COMP=Whisky MUTE=1 node scripts/reparar.mjs lista.txt carpeta_salida
// lista.txt: números de cuadro (base 0) separados por espacios o saltos de línea.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const [,, list, outDir] = process.argv;
const frames = fs.readFileSync(list, "utf8").split(/\s+/).filter(Boolean).map(Number);
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = process.env.CHROME_PATH || undefined;
const chromiumOptions = { gl: process.env.CHROME_GL || "angle" };
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src/index.ts") });
const inputProps = { ...(process.env.MUTE ? { mute: true } : {}) };
const puppeteerInstance = await openBrowser("chrome", { chromiumOptions, browserExecutable });
const composition = await selectComposition({ serveUrl, id: process.env.COMP, inputProps, puppeteerInstance, chromiumOptions, browserExecutable });
const check = path.join(path.dirname(new URL(import.meta.url).pathname), "mosaico.py");
for (const f of frames) {
  const out = path.join(outDir, `${String(f).padStart(5, "0")}.png`);
  for (let k = 0; k < 5; k++) {
    await renderStill({ serveUrl, composition, frame: f, output: out, inputProps, puppeteerInstance, chromiumOptions, browserExecutable, timeoutInMilliseconds: 300000 });
    const bad = execFileSync("python3", [check, "--png", out]).toString().trim();
    if (bad === "ok") break;
    console.log("cuadro", f, "otra vez en mosaico, reintento");
  }
  console.log("cuadro", f, "listo");
}
await puppeteerInstance.close({ silent: true });
