/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#08060a',
        cyan: '#ffb020',
        pink: '#ff6b35',
        purple: '#e8590c',
        amber: '#ffd580',
        ink: '#fff3e6',
        dim: '#b8a892',
      },
      fontFamily: {
        display: ['Unbounded', 'Bricolage Grotesque', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
