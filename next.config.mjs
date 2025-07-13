/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['oaidalleapiprodscus.blob.core.windows.net','pub-static.aiease.ai'],
    remotePatterns:[
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      }
    ]
  },
  webpack(config) {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false, // Prevent Webpack from bundling Node.js fs module
    };
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });
    return config;
  }
};

export default nextConfig;
