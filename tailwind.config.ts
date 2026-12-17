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
        "mene-espresso": "#2a150b",
        "mene-terracotta": "#b5502b",
        "mene-terracotta-deep": "#9e4323",
        // Legacy aliases remapped to v0 near-monochrome tokens (preserves Admin CMS compatibility)
        mene: {
          orange: "#171717",
          "orange-dark": "#000000",
          "orange-light": "#f2f2f2",
          dark: "#171717",
          darker: "#000000",
          card: "#ffffff",
          cream: "#fafafa",
          light: "#f2f2f2",
          muted: "#4d4d4d",
          border: "#ebebeb",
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
