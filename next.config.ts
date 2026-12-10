import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',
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
    unoptimized: true,
  },
}

export default nextConfig
