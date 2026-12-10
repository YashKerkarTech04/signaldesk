// Production build is a static export that the Express server serves (one service, one URL).
// In development, /api calls are proxied to the Express backend.
const isProd = process.env.NODE_ENV === 'production'
const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000'

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isProd ? { output: 'export' } : {}),
  typescript: { ignoreBuildErrors: true },
  images: { unoptimized: true },
  ...(isProd
    ? {}
    : {
        experimental: { proxyTimeout: 120000 },
        async rewrites() {
          return [{ source: '/api/:path*', destination: `${backendUrl}/api/:path*` }]
        },
      }),
}

export default nextConfig
