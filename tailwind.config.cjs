/** @type {import('tailwindcss').Config} */
const withMT = require("@material-tailwind/react/utils/withMT");
const tailwindColors = require("tailwindcss/colors");

module.exports = withMT({
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Roboto",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      colors: {
        slate: tailwindColors.slate,
        emerald: tailwindColors.emerald,
        rose: tailwindColors.rose,
        zinc: tailwindColors.zinc,
        neutral: tailwindColors.neutral,
        stone: tailwindColors.stone,
        sky: tailwindColors.sky,
        violet: tailwindColors.violet,
        // Theme Primary: #6F4E37 (Espresso Brown)
        brand: {
          50: "var(--color-primary-50, #FAF6F2)",
          100: "var(--color-primary-100, #F2EAE2)",
          200: "var(--color-primary-200, #E5D5C6)",
          300: "var(--color-primary-300, #D4BCA7)",
          400: "var(--color-primary-400, #9A7152)",
          500: "var(--color-primary-500, #825C41)",
          600: "var(--color-primary-600, #6F4E37)",
          700: "var(--color-primary-700, #593E2B)",
          800: "var(--color-primary-800, #453022)",
          900: "var(--color-primary-900, #312218)",
        },
        primary: {
          50: "var(--color-primary-50, #FAF6F2)",
          100: "var(--color-primary-100, #F2EAE2)",
          200: "var(--color-primary-200, #E5D5C6)",
          300: "var(--color-primary-300, #D4BCA7)",
          400: "var(--color-primary-400, #9A7152)",
          500: "var(--color-primary-500, #825C41)",
          600: "var(--color-primary-600, #6F4E37)",
          700: "var(--color-primary-700, #593E2B)",
          800: "var(--color-primary-800, #453022)",
          900: "var(--color-primary-900, #312218)",
        },
        // Theme Secondary: #A67C52 (Warm Roast / Caramel)
        secondary: {
          50: "var(--color-secondary-50, #FAF7F3)",
          100: "var(--color-secondary-100, #F4EDE3)",
          200: "var(--color-secondary-200, #E6D8C7)",
          300: "var(--color-secondary-300, #D6C0A6)",
          400: "var(--color-secondary-400, #BF9B74)",
          500: "var(--color-secondary-500, #A67C52)",
          600: "var(--color-secondary-600, #916942)",
          700: "var(--color-secondary-700, #785433)",
        },
        // Theme Accent: #D4A373 (Golden Sand / Latte)
        accent: {
          50: "var(--color-accent-50, #FDFBF7)",
          100: "var(--color-accent-100, #FAF3E8)",
          200: "var(--color-accent-200, #F4E5D1)",
          300: "var(--color-accent-300, #ECD4B6)",
          400: "var(--color-accent-400, #DFB98E)",
          500: "var(--color-accent-500, #D4A373)",
          600: "var(--color-accent-600, #C08B57)",
          700: "var(--color-accent-700, #A1703F)",
        },
        // Commerce Action (Harmonized Forest Emerald)
        commerce: {
          50: "var(--color-commerce-50, #f0fdf4)",
          100: "var(--color-commerce-100, #dcfce7)",
          500: "var(--color-commerce-500, #22c55e)",
          600: "var(--color-commerce-600, #16a34a)",
          700: "var(--color-commerce-700, #15803d)",
        },
        // Background, Surface & Card Tokens
        canvas: {
          DEFAULT: "var(--bg-canvas, #F8F5F0)",
          subtle: "var(--bg-canvas-subtle, #F4EFEA)",
        },
        surface: {
          DEFAULT: "var(--bg-surface, #FFFFFF)",
          elevated: "var(--bg-surface-elevated, #F4EFEA)",
        },
        card: "var(--bg-card, #FFFFFF)",
        border: {
          subtle: "var(--border-subtle, #EAE3D9)",
          DEFAULT: "var(--border-default, #DDD3C5)",
          strong: "var(--border-strong, #C4B4A0)",
        },
        content: {
          heading: "var(--text-heading, #1E1815)",
          primary: "var(--text-primary, #29231F)",
          secondary: "var(--text-secondary, #5E534B)",
          muted: "var(--text-muted, #73685F)",
          link: "var(--text-link, #6F4E37)",
          inverse: "var(--text-inverse, #FFFFFF)",
        },
        status: {
          success: "var(--status-success, #15803D)",
          "success-bg": "var(--status-success-bg, #F0FDF4)",
          "success-border": "var(--status-success-border, #BBF7D0)",
          warning: "var(--status-warning, #B45309)",
          "warning-bg": "var(--status-warning-bg, #FFFBEB)",
          "warning-border": "var(--status-warning-border, #FDE68A)",
          danger: "var(--status-danger, #B91C1C)",
          "danger-bg": "var(--status-danger-bg, #FEF2F2)",
          "danger-border": "var(--status-danger-border, #FECACA)",
          info: "var(--status-info, #825C41)",
          "info-bg": "var(--status-info-bg, #FAF6F2)",
          "info-border": "var(--status-info-border, #E5D5C6)",
        },
      },
      boxShadow: {
        "pos-card": "0 1px 3px 0 rgba(41, 35, 31, 0.06), 0 1px 2px 0 rgba(41, 35, 31, 0.04)",
        "pos-modal": "0 20px 25px -5px rgba(41, 35, 31, 0.18), 0 10px 10px -5px rgba(41, 35, 31, 0.08)",
        "pos-action": "0 4px 14px 0 rgba(111, 78, 55, 0.35)",
        "pos-dropdown": "0 10px 15px -3px rgba(41, 35, 31, 0.1), 0 4px 6px -2px rgba(41, 35, 31, 0.05)",
      },
    },
  },
  plugins: [],
});
