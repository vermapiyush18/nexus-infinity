'use client';

import { useExperience } from '@/lib/store';
import { HumanProfile } from './HumanProfile';

/**
 * Chapter 08 wrapper. The real profile is intentionally NOT in the DOM until
 * the Chapter 07 reveal has happened (`revealed`) — this keeps every trace of
 * the creator's identity out of the page source during the story.
 */
export function HumanSection() {
  const revealed = useExperience((s) => s.revealed);
  const chapterIndex = useExperience((s) => s.chapterIndex);

  if (!revealed || chapterIndex < 7) return null;

  return (
    <div className="section-scroll human-scroll" aria-label="The human behind the universe — full profile">
      <HumanProfile />
    </div>
  );
}
