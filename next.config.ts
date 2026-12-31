import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  typedRoutes: true,
  experimental: {
    // next/root-params, used in src/i18n/request.ts. Stable from Next.js 16.3; remove the flag then.
    rootParams: true,
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
