/**
 * VOXALARM — authored system schematic (NOT a device screenshot).
 * Shows how a scheduled alarm travels from the Compose UI through
 * AlarmManager, the broadcast receiver, the foreground service and the
 * TextToSpeech / MediaPlayer engines, then logs its outcome and re-arms.
 * Every element is derived from the verified VoxAlarm documentation.
 */
const MONO = 'var(--font-mono), ui-monospace, monospace';
const SANS = 'var(--font-sans), system-ui, sans-serif';

interface NodeProps {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines: string[];
  accent: string;
  icon?: 'phone' | 'db' | 'clock' | 'bolt' | 'wave' | 'speaker' | 'bell' | 'log' | 'repeat' | 'sliders' | 'shield' | 'power';
}

function Node({ x, y, w, h, title, lines, accent }: NodeProps) {
  const cx = x + w / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="12" fill="#071426" stroke={accent} strokeOpacity="0.45" />
      <rect x={x} y={y} width={w} height={h} rx="12" fill={accent} fillOpacity="0.05" />
      <rect x={x + 12} y={y - 1} width="34" height="2.5" rx="1.2" fill={accent} />
      <text x={cx} y={y + 25} textAnchor="middle" fontFamily={MONO} fontSize="9.2" fontWeight="600" letterSpacing="1.2" fill={accent}>
        {title}
      </text>
      {lines.map((line, i) => (
        <text
          key={i}
          x={cx}
          y={y + 43 + i * 14}
          textAnchor="middle"
          fontFamily={SANS}
          fontSize="10.2"
          fill="#F4F8FF"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function Arrow({ d, color = '#43D9FF', dashed = false, markerId = 'arrow-cyan' }: { d: string; color?: string; dashed?: boolean; markerId?: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dashed ? '4 5' : undefined}
      markerEnd={`url(#${markerId})`}
      opacity="0.9"
    />
  );
}

export function VoxAlarmSchematic({ className }: { className?: string }) {
  const c0 = 12;
  const c1 = 176;
  const c2 = 340;
  const c3 = 504;
  const c4 = 668;
  const w = 140;
  const y1 = 38;
  const h1 = 96;
  const y2 = 210;
  const h2 = 96;
  const y3 = 378;
  const h3 = 74;

  return (
    <svg viewBox="0 0 820 470" className={className} role="img" aria-label="VoxAlarm system schematic: Compose UI creates an alarm stored in Room, scheduled with AlarmManager setAlarmClock, fired through a broadcast receiver into a mediaPlayback foreground service that drives TextToSpeech and MediaPlayer, shows the ringing UI, logs the outcome and re-arms. Offline by design with no internet permission.">
      <defs>
        <marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 1 L8 5 L0 9 z" fill="#43D9FF" />
        </marker>
        <marker id="arrow-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 1 L8 5 L0 9 z" fill="#D9B77A" />
        </marker>
        <marker id="arrow-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 1 L8 5 L0 9 z" fill="#A6E8FF" />
        </marker>
        <linearGradient id="vox-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#071426" />
          <stop offset="1" stopColor="#030711" />
        </linearGradient>
        <pattern id="vox-grid" width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M26 0H0V26" fill="none" stroke="#F4F8FF" strokeOpacity="0.035" strokeWidth="1" />
        </pattern>
      </defs>

      <rect x="0" y="0" width="820" height="470" rx="14" fill="url(#vox-bg)" />
      <rect x="0" y="0" width="820" height="470" rx="14" fill="url(#vox-grid)" />

      {/* header */}
      <text x="18" y="24" fontFamily={MONO} fontSize="8.6" letterSpacing="2" fill="#A6E8FF">
        VOXALARM v1.0 · SYSTEM FLOW · AUTHORED SCHEMATIC
      </text>
      <text x="802" y="24" textAnchor="end" fontFamily={MONO} fontSize="8.6" letterSpacing="1.6" fill="#D9B77A">
        KOTLIN · JETPACK COMPOSE · ANDROID
      </text>

      {/* row 1 */}
      <Node x={c0} y={y1} w={w} h={h1} title="COMPOSE UI" lines={['Create / edit alarm', 'one-time · weekdays']} accent="#D9B77A" />
      <Node x={c1} y={y1} w={w} h={h1} title="ROOM DB" lines={['Alarm rules +', 'occurrence history']} accent="#43D9FF" />
      <Node x={c2} y={y1} w={w} h={h1} title="ALARMMANAGER" lines={['setAlarmClock()', 'exact-alarm check ·', 'inexact fallback']} accent="#43D9FF" />
      <Node x={c3} y={y1} w={w} h={h1} title="RECEIVER" lines={['Alarm fires on', 'schedule · duplicate', 'triggers guarded']} accent="#D9B77A" />
      <Node x={c4} y={y1} w={w} h={h1} title="FOREGROUND SERVICE" lines={['typed mediaPlayback', 'foreground service', 'owns playback']} accent="#A6E8FF" />

      {/* row 2 */}
      <Node x={c4} y={y2} w={w} h={h2} title="AUDIO ENGINES" lines={['TextToSpeech — speaks', 'the exact reminder', 'MediaPlayer — tone']} accent="#A6E8FF" />
      <Node x={c3} y={y2} w={w} h={h2} title="RINGING UI" lines={['Full screen over', 'the lock screen', 'Stop · Snooze']} accent="#D9B77A" />
      <Node x={c2} y={y2} w={w} h={h2} title="OUTCOME LOG" lines={['Room history:', 'rung · snoozed', 'stopped']} accent="#43D9FF" />
      <Node x={c1} y={y2} w={w} h={h2} title="RESCHEDULE" lines={['Next occurrence', 'or snooze re-arm']} accent="#43D9FF" />
      <Node x={c0} y={y2} w={w} h={h2} title="DATASTORE" lines={['Voice · language', 'speed · pitch', 'sound mode · limits']} accent="#A6E8FF" />

      {/* row 3 */}
      <Node x={12} y={y3} w={304} h={h3} title="OFFLINE BY DESIGN" lines={['No account · no backend · no analytics', 'No INTERNET permission declared']} accent="#D9B77A" />
      <Node x={340} y={y3} w={304} h={h3} title="RE-ARM HOOKS" lines={['BOOT_COMPLETED · APP_UPDATED', 'TIMEZONE_CHANGED · TIME_SET']} accent="#43D9FF" />

      {/* arrows: pipeline */}
      <Arrow d="M152 86 H170" />
      <Arrow d="M316 86 H334" />
      <Arrow d="M480 86 H498" />
      <Arrow d="M644 86 H662" />
      <Arrow d="M738 134 V204" />
      <Arrow d="M668 258 H650" color="#A6E8FF" markerId="arrow-violet" />
      <Arrow d="M504 258 H486" color="#D9B77A" markerId="arrow-gold" />
      <Arrow d="M340 258 H322" />
      <Arrow d="M176 258 H158" />
      <Arrow d="M82 210 V140" color="#A6E8FF" dashed markerId="arrow-cyan" />
      <text x="90" y="178" fontFamily={MONO} fontSize="7.4" letterSpacing="1.2" fill="#A6E8FF">
        settings
      </text>

      {/* re-arm path up the gap to AlarmManager */}
      <Arrow d="M486 378 V150 L464 140" color="#D9B77A" dashed markerId="arrow-gold" />
      <text x="492" y="368" fontFamily={MONO} fontSize="7.4" letterSpacing="1.2" fill="#D9B77A">
        re-arm
      </text>

      {/* footer caption */}
      <text x="12" y="462" fontFamily={MONO} fontSize="7.6" letterSpacing="1.4" fill="#B8C7D8">
        SOURCE: VOXALARM PROJECT DOCUMENTATION · 63 JVM UNIT TESTS PASSING · RELEASE BUILD SIGNED · NOT YET PUBLISHED
      </text>
    </svg>
  );
}
