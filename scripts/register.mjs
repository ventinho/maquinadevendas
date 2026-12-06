// Node >= 22.15 loader hook: resolves the "@/..." alias (tsconfig paths) to ./src so scripts can import src/lib
// with plain `node --experimental-strip-types --import ./scripts/register.mjs`. No tsx, no extra dependencies.
import { registerHooks } from "node:module";
import { existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const src = fileURLToPath(new URL("../src/", import.meta.url));
const isFile = (f) => existsSync(f) && statSync(f).isFile();

registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith("@/")) return next(specifier, context);
    const base = src + specifier.slice(2);
    const file = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find(isFile);
    return next(file ? pathToFileURL(file).href : specifier, context);
  },
});
