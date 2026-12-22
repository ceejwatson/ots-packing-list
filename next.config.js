/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: false,
  async redirects() {
    return [{ source: '/dashboard', destination: '/reporting', permanent: true }];
  },
  async headers() {
    const headers = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];
    return [{ source: '/admin/:path*', headers }, { source: '/api/admin/:path*', headers }];
  },
  images: {
    imageSizes: [32, 48, 68, 88, 96, 128, 192, 256, 384],
    formats: ['image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'm.media-amazon.com',
      },
    ],
  },
}

module.exports = nextConfig
