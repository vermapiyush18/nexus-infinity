import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NEXUS INFINITY — The Infinite Odyssey',
    short_name: 'NEXUS INFINITY',
    description: 'An interactive cinematic universe — eleven chapters, seven domains, one signal.',
    start_url: '/',
    display: 'standalone',
    background_color: '#030711',
    theme_color: '#030711',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/brand/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  };
}
