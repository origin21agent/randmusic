/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.archive.org' },
      { protocol: 'https', hostname: 'coverartarchive.org' },
    ],
  },
};

export default nextConfig;
