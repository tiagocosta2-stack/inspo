/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    VERCEL_BLOB_RETRIES: '0',
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
      },
    ],
  },
};

module.exports = nextConfig;
