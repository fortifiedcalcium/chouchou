import type { NextConfig } from "next";
import { execSync } from "node:child_process";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Tells one published version from the next, so an open tab can notice it is old (src/lib/recover.ts).
const build = () => {
  if (process.env.WORKERS_CI_COMMIT_SHA) return process.env.WORKERS_CI_COMMIT_SHA;
  try { return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return "local"; }
};

const nextConfig: NextConfig = {
  env: { SITE_BUILD: build() },
  // English, and Korean with Japanese, have separate root layouts, so "not found" needs its own page.
  experimental: { globalNotFound: true },
  // Login only works on the main address, so the first one sends people there.
  redirects: async () => [
    { source: "/:path*", has: [{ type: "host", value: "chouchou.chouchou-app.workers.dev" }], destination: "https://mychouchou.pages.dev/:path*", permanent: false },
  ],
};

export default nextConfig;

initOpenNextCloudflareForDev();
