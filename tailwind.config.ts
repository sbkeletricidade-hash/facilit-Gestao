import type { Config } from 'tailwindcss';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#0057FF',
          orange: '#FF6B00',
          red: '#E53935',
          light: '#F5F5F5',
        }
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
        heading: ["Space Grotesk", "sans-serif"],
      }
    },
  },
  plugins: [],
} satisfies Config;
