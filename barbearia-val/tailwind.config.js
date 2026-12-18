/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        val: {
          noir: "#090807",
          noir2: "#12100E",
          noir3: "#1A1714",
          marfim: "#EFECE6",
          marfim2: "#E4DFD5",
          tinta: "#11100E",
          branco: "#F4F1EA",
          latao: "#C29B61",
          couro: "#421316",
          cinza1: "#C7C2B8",
          cinza2: "#8E897F",
          cinza3: "#5C574F",
        },
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        serif: ["Fraunces", "Georgia", "Cambria", "serif"],
        sans: ["Satoshi", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
