import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // Demo mode reads the texts from content/ while the site runs. Hosts such as
  // Vercel copy only the files a page is seen to use, so name the folder here.
  outputFileTracingIncludes: { "/*": ["./content/**/*.json"] },
};
export default config;
