import path from "node:path";
import type { NextConfig } from "next";
import { IMMERSIVE_ENABLED } from "./src/lib/features";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isProd ? "/portfolio" : "",
  assetPrefix: isProd ? "/portfolio/" : "",
  experimental: {
    esmExternals: "loose",
  },
  webpack: (config, { webpack }) => {
    // pdfjs-dist tries to resolve `canvas` for Node.js use, which breaks in the browser bundle
    config.resolve.alias.canvas = false;
    // When the immersive mode is hidden at build time, swap its entry for an
    // empty module so its dynamic chunks (shell, three, postprocessing) are
    // not emitted at all.
    if (!IMMERSIVE_ENABLED) {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(
          /components[\\/]immersive[\\/]ImmersiveEntry$/,
          path.join(
            process.cwd(),
            "src/components/immersive/ImmersiveEntryDisabled.tsx",
          ),
        ),
      );
    }
    return config;
  },
};

export default nextConfig;
