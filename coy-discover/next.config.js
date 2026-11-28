/** @type {import('next').NextConfig} */
const nextConfig = {
  // Expose the assignment's exact endpoint paths (/feed, /swipe, /matches)
  // alongside the namespaced /api/* routes.
  async rewrites() {
    return [
      { source: '/feed', destination: '/api/feed' },
      { source: '/swipe', destination: '/api/swipe' },
      { source: '/matches', destination: '/api/matches' },
    ];
  },
};
module.exports = nextConfig;
