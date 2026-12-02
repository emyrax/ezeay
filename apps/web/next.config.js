/** @type {import('next').NextConfig} */
const path = require("path");
const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

module.exports = function createNextConfig(phase) {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    outputFileTracingRoot: path.join(__dirname, "../../"),
    transpilePackages: ["react-native-web", "@yuinx/core", "@yuinx/ui"],
    eslint: {
      ignoreDuringBuilds: true,
    },
    webpack: (config) => {
      config.resolve.alias = {
        ...(config.resolve.alias || {}),
        "react-native$": "react-native-web",
      };
      config.resolve.extensions = [
        ".web.tsx",
        ".web.ts",
        ".web.js",
        ...config.resolve.extensions,
      ];
      return config;
    },
  };
};
