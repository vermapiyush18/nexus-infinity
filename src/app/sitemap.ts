import type { MetadataRoute } from 'next';
import { CHAPTERS } from '@/data/story';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://nexus-infinity.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    ...CHAPTERS.map((c) => ({
      url: `${SITE_URL}/?chapter=${c.id}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    })),
  ];
}
