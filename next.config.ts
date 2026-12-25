import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // Login only works on the main address, so the first one sends people there.
  redirects: async () => [
    { source: "/:path*", has: [{ type: "host", value: "chouchou.chouchou-app.workers.dev" }], destination: "https://mychouchou.pages.dev/:path*", permanent: false },
  ],
};

export default nextConfig;

initOpenNextCloudflareForDev();
