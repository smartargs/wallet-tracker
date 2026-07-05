import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        'bg-tint': 'var(--bg-tint)',
        card: 'var(--card)',
        border: 'var(--border)',
        'border-strong': 'var(--border-strong)',
        hairline: 'var(--hairline)',
        ink: {
          DEFAULT: 'var(--ink)',
          2: 'var(--ink-2)',
          3: 'var(--ink-3)',
          4: 'var(--ink-4)',
        },
        neo: {
          DEFAULT: 'var(--neo)',
          2: 'var(--neo-2)',
          soft: 'var(--neo-soft)',
        },
        in: {
          DEFAULT: 'var(--in)',
          soft: 'var(--in-soft)',
        },
        out: {
          DEFAULT: 'var(--out)',
          soft: 'var(--out-soft)',
        },
        warn: {
          DEFAULT: 'var(--warn)',
          soft: 'var(--warn-soft)',
        },
        danger: {
          DEFAULT: 'var(--danger)',
          soft: 'var(--danger-soft)',
        },
        cat: {
          exchange: 'var(--cat-exchange)',
          contract: 'var(--cat-contract)',
          bridge: 'var(--cat-bridge)',
          dapp: 'var(--cat-dapp)',
          foundation: 'var(--cat-foundation)',
          scam: 'var(--cat-scam)',
          user: 'var(--cat-user)',
        },
      },
      fontFamily: {
        sans: ['var(--sans)'],
        mono: ['var(--mono)'],
      },
      borderRadius: {
        card: 'var(--r-card)',
        chip: 'var(--r-chip)',
        pill: 'var(--r-pill)',
      },
      boxShadow: {
        rest: 'var(--shadow-rest)',
        hover: 'var(--shadow-hover)',
        pop: 'var(--shadow-pop)',
      },
      maxWidth: {
        page: '1280px',
      },
    },
  },
  plugins: [],
};

export default config;
