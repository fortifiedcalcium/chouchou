// Runs the checks in tests/. `npm run build` starts with them, so a site with a mistake is never published.
import { spawnSync } from "node:child_process";
import { readdir, rm } from "node:fs/promises";
import { build } from "esbuild";

const out = ".next/checks"; // Not saved in the project.
await rm(out, { recursive: true, force: true });
const files = (await readdir("tests")).filter((f) => f.endsWith(".test.ts"));
await build({ entryPoints: files.map((f) => `tests/${f}`), outdir: out, outExtension: { ".js": ".cjs" }, bundle: true, external: ["cloudflare:*"], platform: "node", format: "cjs", jsx: "automatic", tsconfig: "tsconfig.json", logLevel: "warning" });
const { status } = spawnSync(process.execPath, ["--test", "--test-reporter=spec", ...files.map((f) => `${out}/${f.replace(".ts", ".cjs")}`)], { stdio: "inherit" });
process.exit(status ?? 1);
