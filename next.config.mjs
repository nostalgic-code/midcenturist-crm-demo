const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL || 'https://midcenturist-api.onrender.com')

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.amazonaws.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      // The API this build points at, including http://localhost while testing
      {
        protocol: apiUrl.protocol.slice(0, -1),
        hostname: apiUrl.hostname,
        port: apiUrl.port,
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/proxy/:path*',
        destination: `${apiUrl.origin}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
