/** @type {import('next').NextConfig} */
const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

module.exports = function createNextConfig(phase) {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    outputFileTracingRoot: __dirname,
    transpilePackages: ["react-native-web"],
    images: {
      remotePatterns: [
        {
          protocol: "https",
          hostname: "flagcdn.com",
          pathname: "/**",
        },
        {
          protocol: "https",
          hostname: "res.cloudinary.com",
          pathname: "/**",
        },
        {
          protocol: "https",
          hostname: "img.clerk.com",
          pathname: "/**",
        },
      ],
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
