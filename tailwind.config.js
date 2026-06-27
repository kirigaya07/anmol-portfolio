/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode:'class',
  content: [
    "./src/**/*.{html,ts}",
    "./node_modules/flowbite/**/*.js" // add this line
  ],
  theme: {
    extend: {
      colors: {
        // "Rated" design system — grounded in the repo's own #0d1117 + #39d353
        rated: {
          bg: '#0D1117',
          panel: '#161B22',
          panel2: '#1C2229',
          line: '#30363D',
          lineSoft: '#21262D',
          text: '#E6EDF3',
          muted: '#7D8590',
          dim: '#545C66',
          ac: '#39D353',
          acDim: '#1F6F33',
        },
        // Codeforces-style rating tiers used as a structural system
        tier: {
          working: '#3B82F6',
          proficient: '#A855F7',
          advanced: '#F5A623',
          expert: '#E5484D',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [
    require('flowbite/plugin'),
  ],
}

