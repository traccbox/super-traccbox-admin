/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { brand: { DEFAULT: "#1658E5", dark: "#0F46BC", soft: "#EAF1FE" }, night: "#0B1736" },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"], display: ["Outfit", "Inter", "sans-serif"] },
      boxShadow: {
        card: "0 1px 2px rgba(15,23,42,.06), 0 10px 28px -8px rgba(15,23,42,.16)",
        pop: "0 2px 4px rgba(15,23,42,.06), 0 22px 40px -12px rgba(22,88,229,.30)",
        glow: "0 8px 20px -6px rgba(22,88,229,.55)",
        inset: "inset 0 1px 0 rgba(255,255,255,.12)",
      },
    },
  },
  plugins: [],
};
