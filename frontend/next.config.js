/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { dev }) => {
    // Suppress known webpack cache warning (large string serialization in PackFileCacheStrategy)
    config.ignoreWarnings = [
      ...(config.ignoreWarnings || []),
      { message: /Serializing big strings/ },
    ];
    // Disable webpack cache in dev to avoid "Cannot find module './554.js'" chunk mismatch
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

module.exports = nextConfig;
