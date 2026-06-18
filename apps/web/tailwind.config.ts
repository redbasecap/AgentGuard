import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#05080c",
        panel: "#0b1218",
        line: "#1d3541",
        signal: "#00c8ff",
        approve: "#36e39b",
        warn: "#f6b84a",
        danger: "#ff5b6d"
      },
      boxShadow: {
        signal: "0 0 0 1px rgba(0,200,255,0.22), 0 24px 70px rgba(0,0,0,0.45)"
      }
    }
  },
  plugins: []
};

export default config;
