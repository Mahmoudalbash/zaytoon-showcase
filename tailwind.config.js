/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: {
          DEFAULT: "var(--primary)",
          medium: "var(--primary-medium)",
          light: "var(--primary-light)",
          dark: "var(--primary-dark)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          light: "var(--secondary-light)",
          dark: "var(--secondary-dark)",
        },
        accent: "var(--accent)",
        muted: "var(--muted)",
        brand: {
          success: "var(--success)",
          warning: "var(--warning)",
          error: "var(--error)",
          info: "var(--info)",
        },
        text: {
          dark: "var(--text-dark)",
          mid: "var(--text-mid)",
          light: "var(--text-light)",
        }
      },
      fontFamily: {
        heading: ["var(--font-alexandria)", "var(--font-cairo)", "sans-serif"],
      },
      keyframes: {
        slide: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'calc(translateX(-50%) - 16px)' }, // Move left by half the width to loop the duplicated items
        }
      },
      animation: {
        'slide': 'slide 30s linear infinite',
      },
    },
  },
  plugins: [],
};
