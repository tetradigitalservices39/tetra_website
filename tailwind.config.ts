import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Brand palette from the Tetra Digital logo: sky blue (brand) + sunny yellow (sun).
        // "violetx" is kept as a name for older classes and now means the yellow accent.
        brand: {
          50: "#eaf7ff",
          // 100–300 are "ink" shades used for text: dark teal on the white
          // theme, light cyan on the dark theme (see globals.css).
          100: "rgb(var(--brand-100) / <alpha-value>)",
          200: "rgb(var(--brand-200) / <alpha-value>)",
          300: "rgb(var(--brand-300) / <alpha-value>)",
          400: "#38b6ff",
          500: "#17a2f5",
          600: "#0a8ad8",
          700: "#0870b0",
          800: "#0a5a8a",
          900: "#0b3f61",
        },
        violetx: {
          400: "rgb(var(--violetx-400) / <alpha-value>)",
          500: "#ffcf00",
          600: "#f2b705",
        },
        sun: {
          300: "#ffe266",
          400: "#ffd83d",
          500: "#ffcf00",
          600: "#f2b705",
        },
        ink: "#0b2540",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        glow: "0 0 0 1px hsl(var(--border)), 0 10px 40px -10px rgba(56,182,255,0.45)",
        "glow-violet": "0 0 0 1px hsl(var(--border)), 0 10px 40px -10px rgba(255,207,0,0.55)",
        sun: "0 10px 30px -8px rgba(242,183,5,0.55)",
        soft: "0 1px 2px rgba(11,37,64,0.04), 0 8px 24px -12px rgba(11,37,64,0.12)",
      },
      backgroundImage: {
        "aurora": "radial-gradient(55% 55% at 15% 0%, rgba(56,182,255,0.16) 0%, transparent 60%), radial-gradient(45% 45% at 100% 5%, rgba(255,207,0,0.18) 0%, transparent 55%)",
        "grid": "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.9) translateY(8px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        marquee: "marquee 30s linear infinite",
        float: "float 6s ease-in-out infinite",
        wiggle: "wiggle 2.4s ease-in-out infinite",
        "pop-in": "pop-in 0.5s cubic-bezier(.2,.9,.3,1.2) both",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
