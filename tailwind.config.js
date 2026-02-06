/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          neon: '#0ff',
          pink: '#f0f',
          dark: '#050505',
          panel: 'rgba(20, 20, 20, 0.8)',
        }
      },
      animation: {
        'glitch': 'glitch 1s infinite linear alternate-reverse',
        'pulse-neon': 'pulse-neon 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        glitch: {
          '0%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-2px, 2px)' },
          '40%': { transform: 'translate(-2px, -2px)' },
          '60%': { transform: 'translate(2px, 2px)' },
          '80%': { transform: 'translate(2px, -2px)' },
          '100%': { transform: 'translate(0)' },
        },
        'pulse-neon': {
          '0%, 100%': { opacity: 1, textShadow: '0 0 10px #0ff, 0 0 20px #0ff' },
          '50%': { opacity: 0.7, textShadow: '0 0 5px #0ff, 0 0 10px #0ff' },
        }
      }
    },
  },
  plugins: [],
}
