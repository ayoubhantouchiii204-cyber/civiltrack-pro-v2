/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        info: '#3B82F6',
        dark: {
          bg: '#121212',
          secondary: '#1B1B1B',
          surface: '#1E1E1E',
          card: '#252525',
          dialog: '#1E1E1E',
          sidebar: '#181818',
          topbar: '#1A1A1A',
          menu: '#202020',
          input: '#2A2A2A',
          border: '#404040',
          'border-input': '#4A4A4A',
          text: {
            primary: '#FFFFFF',
            secondary: '#E5E7EB',
            muted: '#B0B0B0',
            disabled: '#6B7280',
            placeholder: '#9CA3AF'
          }
        }
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "Liberation Mono", "Courier New", "monospace"],
      },
    },
  },
  plugins: [],
}
