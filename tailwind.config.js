/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          warm: '#fafafa', // neutral-50
        },
        text: {
          main: '#262626', // neutral-800
        },
        accent: {
          DEFAULT: '#0f766e', // teal-700
          hover: '#115e59', // teal-800
          light: '#0d9488', // teal-600 (for selections)
        },
        highlight: '#fef3c7', // amber-100
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
