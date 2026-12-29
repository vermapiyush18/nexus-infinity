import { Insignia } from './Insignia';

interface MarkProps {
  size?: number;
  className?: string;
  title?: string;
}

/**
 * ORIGIN SIGIL — the letter-less pre-reveal mark. Now the same Nexus Helm
 * geometry used everywhere else, rendered in its minimal monochrome cut so the
 * universe feels like one consistent identity before the Creator Reveal.
 */
export function OriginSigil({ size = 32, className, title = 'NEXUS origin insignia' }: MarkProps) {
  return <Insignia size={size} variant="minimal" className={className} title={title} />;
}

interface MonogramProps extends MarkProps {
  variant?: 'full' | 'mono' | 'gold';
}

/**
 * Legacy alias retained for compatibility. The 3.0 identity retires the P/V
 * monogram entirely: every call renders The Nexus Helm.
 */
export function PVMonogram({ size = 32, className, title = 'NEXUS insignia', variant = 'full' }: MonogramProps) {
  return (
    <Insignia
      size={size}
      className={className}
      title={title}
      variant={variant === 'mono' ? 'mono' : 'primary'}
    />
  );
}
