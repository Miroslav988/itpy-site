import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produces .next/standalone with a minimal server.js for the Docker image.
  output: "standalone",
  poweredByHeader: false,
  // Loaded from node_modules at run time (blog sync through a proxy), not bundled.
  serverExternalPackages: ["undici"],
  // Blog articles are read from content/blog at runtime; make sure they ship with the server.
  outputFileTracingIncludes: {
    "/**": ["./content/blog/**/*"],
  },
  // Files in public/ go out with «max-age=0» by default, so a browser asks again for every photo on
  // every visit. The photos rarely change: they are kept for a week. A replaced photo takes a new
  // file name, or visitors may see the old one for up to a week.
  async headers() {
    const week = [{ key: "Cache-Control", value: "public, max-age=604800" }];
    return ["/media/:path*", "/reviews/:path*", "/course-cover-stepik.jpg"].map((source) => ({ source, headers: week }));
  },
};

export default nextConfig;
