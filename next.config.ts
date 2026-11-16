import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactCompiler: true,
  staticPageGenerationTimeout: 300,
  experimental: {
    // Notion's public API rate limits bursts from parallel prerender workers.
    cpus: 1,
    staticGenerationMaxConcurrency: 1,
    staticGenerationMinPagesPerWorker: 1_000,
  },
  allowedDevOrigins: ['127.0.0.1', '192.168.1.1'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'app.notion.com' },
      { protocol: 'https', hostname: 'www.notion.so' },
      { protocol: 'https', hostname: 'notion.so' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'pbs.twimg.com' },
      { protocol: 'https', hostname: 'abs.twimg.com' },
      { protocol: 'https', hostname: 's3.us-west-2.amazonaws.com' },
      { protocol: 'https', hostname: 'raw.githubusercontent.com' },
      { protocol: 'https', hostname: 'media.giphy.com' },
    ],
    formats: ['image/avif', 'image/webp'],
    qualities: [60, 70, 75],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
}

export default nextConfig
