import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { meta: { DEFAULT: "#0866FF", dark: "#0652CC", ink: "#0B1B33" }, canvas: "#F2F5FA" },
    },
  },
  plugins: [],
} satisfies Config;
