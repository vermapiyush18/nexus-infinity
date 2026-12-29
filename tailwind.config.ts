import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        void: '#030711',
        abyss: '#071426',
        surface: '#0B1E38',
        deepblue: '#0B1E38',
        electric: '#A6E8FF',
        cyanenergy: '#43D9FF',
        purpleenergy: '#A6E8FF',
        violetatmo: '#43D9FF',
        copper: '#D9B77A',
        gold: '#D9B77A',
        ink: '#F4F8FF',
        mist: '#B8C7D8',
        muted: '#B8C7D8',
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
