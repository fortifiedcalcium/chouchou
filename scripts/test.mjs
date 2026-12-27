// Runs the checks in tests/. `npm run build` starts with them, so a site with a mistake is never published.
import { spawnSync } from "node:child_process";
import { readdir, rm } from "node:fs/promises";
import { build } from "esbuild";

const out = ".next/checks"; // Not saved in the project.
await rm(out, { recursive: true, force: true });
const files = (await readdir("tests")).filter((f) => f.endsWith(".test.ts"));
const options = { outdir: out, outExtension: { ".js": ".cjs" }, bundle: true, external: ["cloudflare:*"], platform: "node", format: "cjs", jsx: "automatic", tsconfig: "tsconfig.json", logLevel: "warning" };
const routes = "routes.test.ts"; // The only one with a stand-in for the sign-in.
await Promise.all([
  build({ ...options, entryPoints: files.filter((f) => f !== routes).map((f) => `tests/${f}`) }),
  build({ ...options, entryPoints: [`tests/${routes}`], alias: { "@/lib/auth": "./tests/stand-ins/auth.ts" } }),
]);
const { status } = spawnSync(process.execPath, ["--test", "--test-reporter=spec", ...files.map((f) => `${out}/${f.replace(".ts", ".cjs")}`)], { stdio: "inherit" });
process.exit(status ?? 1);
