/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    // Suppress known webpack cache warning (large string serialization in PackFileCacheStrategy)
    config.ignoreWarnings = [
      ...(config.ignoreWarnings || []),
      { message: /Serializing big strings.*PackFileCacheStrategy/ },
    ];
    return config;
  },
};

module.exports = nextConfig;
