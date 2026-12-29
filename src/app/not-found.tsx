import Link from 'next/link';
import { Insignia } from '@/components/identity/Insignia';

export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(700px 420px at 50% 35%, rgba(86,232,255,0.14), transparent 65%), radial-gradient(600px 400px at 70% 80%, rgba(213,178,122,0.08), transparent 70%), #03040A',
        }}
      />
      <div className="relative z-10 flex flex-col items-center">
        <Insignia size={72} variant="mono" className="text-ink/70" />
        <p className="eyebrow mt-8">Signal lost</p>
        <h1 className="display mt-4 text-[clamp(2.6rem,8vw,5.4rem)] text-ink">
          This coordinate
          <br />
          holds no signal.
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-mist">
          The page you tried to reach does not exist in this universe. Return to First Contact and follow the
          signal from the beginning.
        </p>
        <Link href="/" className="btn btn-cyan mt-8">
          Return to First Contact
        </Link>
      </div>
    </main>
  );
}
