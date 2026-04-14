import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{vue,ts}"],
  theme: {
    extend: {
      colors: {
        success: { DEFAULT: "#10b981" },
        warning: { DEFAULT: "#fbbf24" },
        danger: { DEFAULT: "#e11d48" }
      },
      boxShadow: {
        glass: "0 0 0 1px rgba(255,255,255,0.08) inset, 0 10px 30px rgba(0,0,0,0.35)"
      }
    }
  }
} satisfies Config;

