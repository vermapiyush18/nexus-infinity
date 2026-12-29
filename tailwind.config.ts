import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        void: '#03040A',
        abyss: '#080D19',
        surface: '#101B31',
        deepblue: '#101B31',
        electric: '#397BFF',
        cyanenergy: '#56E8FF',
        purpleenergy: '#7655D9',
        violetatmo: '#4D2C91',
        copper: '#A96C4C',
        gold: '#D5B27A',
        ink: '#F2F4F8',
        mist: '#A5AFBF',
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
