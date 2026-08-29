/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#050507',
        cyan: '#00f0ff',
        pink: '#ff00aa',
        purple: '#9d00ff',
        amber: '#ff9d00',
        ink: '#eef6ff',
        dim: '#9aa5c0',
      },
      fontFamily: {
        display: ['Unbounded', 'Bricolage Grotesque', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
