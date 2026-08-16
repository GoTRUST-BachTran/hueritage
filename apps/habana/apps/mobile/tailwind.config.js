/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Primary — Honey Yellow
        primary: {
          50: "#FFF9E6",
          100: "#FFF0C2",
          200: "#FFE08A",
          light: "#FFD166",
          DEFAULT: "#F5B843",
          dark: "#D4922B",
          900: "#8B5E10",
        },
        // Neutrals
        background: "#FFF8F0",
        surface: {
          DEFAULT: "#FFFFFF",
          alt: "#FFF3E8",
        },
        border: {
          DEFAULT: "#F0E6DA",
          dark: "#D9CCBC",
        },
        // Text
        text: {
          DEFAULT: "#2D2D2D",
          secondary: "#8B8178",
          light: "#B8AFA6",
          inverse: "#FFFFFF",
        },
        // Accents
        coral: {
          light: "#FFE0DB",
          DEFAULT: "#FF8A7A",
          dark: "#D4564A",
        },
        sage: {
          light: "#E0F2E0",
          DEFAULT: "#7BC47B",
          dark: "#4A9A4A",
        },
        sky: {
          light: "#DEEEFF",
          DEFAULT: "#6BB5FF",
          dark: "#3A8FE0",
        },
        lilac: {
          light: "#F0E4FF",
          DEFAULT: "#B88AE5",
          dark: "#8B5EBF",
        },
        peach: {
          light: "#FFE8D6",
          DEFAULT: "#FFAD7A",
          dark: "#D4824A",
        },
        mint: {
          light: "#D6F5F0",
          DEFAULT: "#6ECFBE",
          dark: "#3AAA96",
        },
      },
      fontFamily: {
        "heading": ["Nunito_700Bold"],
        "heading-extrabold": ["Nunito_800ExtraBold"],
        "body": ["Inter_400Regular"],
        "body-medium": ["Inter_500Medium"],
        "body-semibold": ["Inter_600SemiBold"],
        "mono": ["JetBrainsMono_600SemiBold"],
      },
      fontSize: {
        display: ["32px", { lineHeight: "40px", letterSpacing: "-0.5px" }],
        h1: ["28px", { lineHeight: "36px", letterSpacing: "-0.3px" }],
        h2: ["22px", { lineHeight: "28px", letterSpacing: "-0.2px" }],
        h3: ["18px", { lineHeight: "24px" }],
        "body-lg": ["17px", { lineHeight: "26px" }],
        body: ["15px", { lineHeight: "22px", letterSpacing: "0.1px" }],
        caption: ["13px", { lineHeight: "18px", letterSpacing: "0.2px" }],
        small: ["11px", { lineHeight: "16px", letterSpacing: "0.3px" }],
        button: ["16px", { lineHeight: "20px", letterSpacing: "0.5px" }],
        "button-sm": ["14px", { lineHeight: "18px", letterSpacing: "0.5px" }],
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        "2xl": "24px",
        card: "20px",
      },
      spacing: {
        4.5: "18px",
        5.5: "22px",
        7: "28px",
        13: "52px",
        15: "60px",
        18: "72px",
        22: "88px",
      },
      boxShadow: {
        sm: "0 1px 2px rgba(45, 45, 45, 0.04)",
        DEFAULT: "0 2px 8px rgba(45, 45, 45, 0.06)",
        md: "0 4px 16px rgba(45, 45, 45, 0.08)",
        lg: "0 8px 24px rgba(45, 45, 45, 0.10)",
        xl: "0 12px 32px rgba(45, 45, 45, 0.12)",
      },
    },
  },
  plugins: [],
};
