import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F6F3EC',
        ink: '#1B2430',
        navy: {
          50: '#EEF1F6',
          100: '#D3DBE8',
          300: '#8CA0C2',
          500: '#3E5C8A',
          700: '#233A5E',
          900: '#12213A',
        },
        ochre: {
          50: '#FCF3E2',
          100: '#F6DFAF',
          300: '#EAB456',
          500: '#D3902A',
          700: '#98671C',
        },
        seal: {
          50: '#FBEAEA',
          500: '#A83A32',
          700: '#7A2A24',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      borderRadius: {
        card: '10px',
      },
    },
  },
  plugins: [],
};

export default config;
