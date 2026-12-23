// Lets theme variables work with opacity modifiers such as bg-primary/10.
const themeColor = (name) => `color-mix(in srgb, var(${name}) calc(<alpha-value> * 100%), transparent)`;

module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'DM Sans', 'ui-sans-serif', 'sans-serif'],
      },
      colors: {
        surface: 'var(--surface)',
        page: 'var(--page)',
        line: 'var(--line)',
        ink: 'var(--ink)',
        // Names used by Lightswind components, mapped to the portal's palette.
        background: themeColor('--page'),
        foreground: themeColor('--ink'),
        border: themeColor('--line'),
        primary: themeColor('--primary'),
        muted: { DEFAULT: themeColor('--surface-muted'), foreground: themeColor('--ink-muted') },
        popover: { DEFAULT: themeColor('--surface'), foreground: themeColor('--ink') },
        // The greys. Tailwind's slate with its lightness kept, and its blue turned down to a trace of the
        // brand's indigo, so the indigo panels and the coloured sheets are the only strong colours.
        slate: {
          50: '#fafafb',
          100: '#f4f4f7',
          200: '#e7e7eb',
          300: '#d3d3da',
          400: '#a0a1ac',
          500: '#71727e',
          600: '#52535d',
          700: '#3f3f49',
          800: '#272831',
          900: '#161720',
          950: '#06060e',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        ai: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
      },
      // One curve for every transition, whether or not a class names one.
      transitionTimingFunction: { DEFAULT: 'var(--ease)', out: 'var(--ease)' },
    },
  },
  plugins: [],
};
