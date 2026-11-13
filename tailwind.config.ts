import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        mene: {
          orange: "#E86523",
          "orange-dark": "#C84E12",
          "orange-light": "#FF8A4C",
          dark: "#141416",
          darker: "#0C0C0E",
          card: "#1F1F24",
          cream: "#FAF7F2",
          light: "#F4F0EA",
          muted: "#71717A",
          border: "#E4E4E7",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-outfit)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;

