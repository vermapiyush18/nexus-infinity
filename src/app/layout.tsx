import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './v2.css';

const display = localFont({
  src: '../../public/fonts/SpaceGrotesk-Variable.woff2',
  variable: '--font-display',
  weight: '300 700',
  display: 'swap',
  preload: true,
  fallback: ['Space Grotesk', 'system-ui', 'sans-serif'],
});

const sans = localFont({
  src: '../../public/fonts/Inter-Variable.woff2',
  variable: '--font-sans',
  weight: '100 900',
  display: 'swap',
  preload: true,
  fallback: ['Inter', 'system-ui', 'sans-serif'],
});

const mono = localFont({
  src: '../../public/fonts/JetBrainsMono-Variable.woff2',
  variable: '--font-mono',
  weight: '100 800',
  display: 'swap',
  preload: true,
  fallback: ['JetBrains Mono', 'ui-monospace', 'monospace'],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://nexus-infinity.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'NEXUS INFINITY — The Infinite Odyssey',
    template: '%s · NEXUS INFINITY',
  },
  description:
    'NEXUS INFINITY — The Infinite Odyssey is an interactive cinematic experience: one continuous WebGL universe descending through eleven chapters and seven domains, real built projects and a story that reveals itself chapter by chapter.',
  applicationName: 'NEXUS INFINITY',
  keywords: [
    'NEXUS INFINITY',
    'interactive portfolio',
    'cinematic web experience',
    'React Three Fiber',
    'Three.js',
    'creative developer',
    'AI & ML student',
    'VEYRA STUDIO',
    'VoxAlarm',
  ],
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'NEXUS INFINITY',
    title: 'NEXUS INFINITY — The Infinite Odyssey',
    description:
      'An interactive cinematic universe. Travel through eleven chapters, explore seven domains and discover the creator behind the signal.',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'NEXUS INFINITY — The Infinite Odyssey. One persistent universe. Eleven chapters.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NEXUS INFINITY — The Infinite Odyssey',
    description: 'An interactive cinematic universe — eleven chapters, seven domains, one signal.',
    images: ['/og.jpg'],
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#030711',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="bg-void font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
