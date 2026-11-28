/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F8F7F2",
        surface: "#FFFFFF",
        primary: {
          DEFAULT: "#142B4A",
          hover: "#1C3859",
        },
        secondary: "#24476B",
        "text-primary": "#142B4A",
        "text-secondary": "#64748B",
        "text-muted": "#8492A6",
        border: "#E2E7ED",
        "surface-muted": "#F0F2F5",
        selected: "#EAF0F7",
        success: "#287A58",
        warning: "#A86B24",
        error: "#B54747",
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "8px",
        lg: "12px",
      },
    },
  },
  plugins: [],
};
