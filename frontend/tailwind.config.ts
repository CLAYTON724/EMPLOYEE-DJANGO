import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        sidebar: '#0f172a',
        primary: '#22c55e',
        accent: '#16a34a',
        success: '#10b981',
      },
    },
  },
  plugins: [],
}

export default config
