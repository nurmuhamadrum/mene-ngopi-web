import type { Config } from "tailwindcss";
import designTokens from "./tailwind.design.json";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ...designTokens.colors,
        "mene-bean": "#ed7222",
        "mene-cream-ink": "#f5e9d3",
        "mene-espresso": "#241610",
        "mene-terracotta": "#c45113",
        "mene-terracotta-deep": "#a3410d",
        // Legacy aliases remapped to Roasted Mene Orange tokens (preserves Admin CMS compatibility)
        mene: {
          orange: "#b84b10",
          "orange-dark": "#963b0a",
          "orange-light": "#f4d4ac",
          dark: "#241610",
          darker: "#190e09",
          card: "#ffffff",
          cream: "#faf6f0",
          light: "#f3eae0",
          muted: "#6b574c",
          border: "#e8dcd0",
        },
      },
      fontFamily: {
        ...designTokens.fontFamily,
        sans: ["var(--font-geist-sans)", "Geist", "system-ui", "sans-serif"],
        display: ["var(--font-geist-sans)", "Geist", "system-ui", "sans-serif"],
        ui: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "Geist Mono", "monospace"],
        poster: ["var(--font-poster)", "Fraunces", "Georgia", "serif"],
        editorial: ["var(--font-editorial)", "Lora", "Georgia", "serif"],
      },
      fontSize: {
        ...(designTokens.fontSize as unknown as Record<string, [string, Record<string, string>]>),
      },
      borderRadius: {
        ...designTokens.borderRadius,
      },
      spacing: {
        ...designTokens.spacing,
      },
    },
  },
  plugins: [],
};

export default config;
