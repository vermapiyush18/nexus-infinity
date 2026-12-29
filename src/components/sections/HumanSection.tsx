'use client';

import { useExperience } from '@/lib/store';
import { HumanProfile } from './HumanProfile';

/**
 * Legacy standalone profile wrapper (superseded by the Chapter 09 reveal
 * profile layer in CreatorRevealSection). Kept for compatibility; the real
 * profile is intentionally NOT in the DOM until the Chapter 09 reveal.
 */
export function HumanSection() {
  const revealed = useExperience((s) => s.revealed);
  const chapterIndex = useExperience((s) => s.chapterIndex);

  if (!revealed || chapterIndex < 9) return null;

  return (
    <div className="section-scroll human-scroll" aria-label="The human behind the universe — full profile">
      <HumanProfile />
    </div>
  );
}
