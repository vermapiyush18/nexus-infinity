import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NEXUS INFINITY — The Long Meridian',
    short_name: 'NEXUS INFINITY',
    description: 'An interactive cinematic universe — ten chapters, seven domains, one signal.',
    start_url: '/',
    display: 'standalone',
    background_color: '#03040A',
    theme_color: '#03040A',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/brand/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  };
}
