import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Don't bundle the Sanity stack into the RSC chunk — its transitive
  // @edge-runtime/vm and friends are large and the package is server-only.
  serverExternalPackages: ['@sanity/client', '@sanity/image-url'],
  // Allow Pexels + Sanity asset CDN for any future next/image usage.
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.pexels.com' },
      { protocol: 'https', hostname: 'cdn.sanity.io' },
    ],
  },
}

export default nextConfig
