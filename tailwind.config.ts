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
        // ブランドカラー：ロゴと同じ黒と白。steel は金属のグレー
        ink: {
          50:  "#f3f3f4",
          100: "#e3e3e5",
          200: "#cbcbce",
          300: "#8e8e94",
          400: "#6c6c72",
          500: "#54545a",
          600: "#424247",
          700: "#2b2b2f",
          800: "#19191b",
          900: "#0d0d0e",
          950: "#050506",
        },
        steel: {
          400: "#f1f1f3",
          500: "#85858c",
          600: "#19191b",
        },
        cream: "#f6f6f7",
      },
      fontFamily: {
        sans: ["var(--font-noto-sans-jp)", "Hiragino Sans", "sans-serif"],
        display: ["var(--font-archivo)", "var(--font-noto-sans-jp)", "sans-serif"],
      },
      backgroundImage: {
        "gradient-brand":
          "radial-gradient(80% 110% at 50% 145%, #6c6c72 0%, #19191b 50%, #050506 85%)",
      },
    },
  },
  plugins: [],
};

export default config;
