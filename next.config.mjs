import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'] },
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
};
