import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const srcDir = path.join(rootDir, "node_modules", "onnxruntime-web", "dist");
const destDir = path.join(rootDir, "public", "ort");

const artifacts = [
  "ort-wasm-simd-threaded.wasm",
  "ort-wasm-simd-threaded.mjs",
  "ort-wasm-simd-threaded.jsep.wasm",
  "ort-wasm-simd-threaded.jsep.mjs",
];

fs.mkdirSync(destDir, { recursive: true });

for (const file of artifacts) {
  const src = path.join(srcDir, file);
  const dest = path.join(destDir, file);
  fs.copyFileSync(src, dest);
}

console.log(`[copy-ort-wasm] Copied ${artifacts.length} runtime files to public/ort/`);
