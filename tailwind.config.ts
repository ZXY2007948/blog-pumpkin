import type { Config } from "tailwindcss";

/**
 * 冬日科技极简设计系统
 * - 深色为默认主题（html 上固定携带 dark 类）
 * - 所有页面共用一套圆角、阴影、间距 token
 * - 颜色只使用藏青 / 冰蓝 / 冷青 / 霜灰 / 银灰，不包含暖色
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        night: {
          950: "#040a14",
          900: "#06111f",
          850: "#081727",
          800: "#0b1d31",
          750: "#0e243c",
          700: "#132c48",
        },
        ice: {
          50: "#f3fbff",
          100: "#e3f7ff",
          200: "#c4eeff",
          300: "#94e0ff",
          400: "#5fcdf8",
          500: "#31b5e8",
          600: "#1b94c7",
          700: "#1a769f",
          800: "#1d617f",
          900: "#1d526b",
        },
        cyan: {
          300: "#8ff0ea",
          400: "#5ee6dd",
          500: "#34d3cb",
          600: "#22b3ae",
          700: "#1d8f8d",
        },
        frost: {
          50: "#f7fafc",
          100: "#edf2f7",
          200: "#dfe7ef",
          300: "#c9d5e1",
          400: "#9fb1c2",
          500: "#7890a5",
        },
        steel: {
          400: "#93a7bd",
          500: "#72879d",
          600: "#586d83",
          700: "#41546a",
          800: "#2c3d51",
        },
      },
      borderRadius: {
        card: "1.5rem",
        panel: "2rem",
        pill: "9999px",
      },
      boxShadow: {
        glass:
          "0 24px 70px -32px rgba(2, 12, 27, 0.75), inset 0 1px 0 rgba(255,255,255,0.06)",
        lift:
          "0 30px 80px -34px rgba(10, 82, 125, 0.55), 0 12px 32px -24px rgba(2, 10, 20, 0.6)",
        glow: "0 0 48px -14px rgba(95, 205, 248, 0.38)",
        "inner-line": "inset 0 1px 0 0 rgba(255,255,255,0.07)",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Noto Sans SC",
          "Microsoft YaHei",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Cascadia Code",
          "Consolas",
          "Liberation Mono",
          "monospace",
        ],
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "soft-pulse": {
          "0%, 100%": { opacity: "0.45" },
          "50%": { opacity: "0.8" },
        },
        "slow-float": {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -8px, 0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.65s cubic-bezier(0.22, 1, 0.36, 1) both",
        "soft-pulse": "soft-pulse 5s ease-in-out infinite",
        "slow-float": "slow-float 9s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
