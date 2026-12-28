import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        void: '#05060A',
        abyss: '#080B14',
        surface: '#0D1220',
        deepblue: '#111D38',
        electric: '#397BFF',
        cyanenergy: '#53E8FF',
        purpleenergy: '#8555FF',
        violetatmo: '#4D2C91',
        copper: '#D78A55',
        gold: '#F0C58A',
        ink: '#F3F5FA',
        mist: '#A4ADC0',
        muted: '#6D778B',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Space Grotesk', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      screens: {
        xs: '420px',
      },
    },
  },
  plugins: [],
};

export default config;
