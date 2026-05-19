import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#171717",
        paper: "#fbfaf7",
        coral: "#ff6f61",
        mint: "#2fbf9b",
        plum: "#7c3aed"
      },
      boxShadow: {
        soft: "0 18px 60px rgba(23, 23, 23, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
