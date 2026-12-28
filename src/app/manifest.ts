import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NEXUS INFINITY — A Living Universe',
    short_name: 'NEXUS INFINITY',
    description: 'An interactive cinematic universe — ten chapters, seven domains, one signal.',
    start_url: '/',
    display: 'standalone',
    background_color: '#05060A',
    theme_color: '#05060A',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  };
}
