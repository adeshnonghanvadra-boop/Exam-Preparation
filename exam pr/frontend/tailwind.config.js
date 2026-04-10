export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        display: ["Outfit", "sans-serif"],
        body: ["Inter", "sans-serif"]
      },
      colors: {
        background: "#030712",
        surface: "#0f172a",
        surfaceElevated: "#1e293b"
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(59, 130, 246, 0.4)",
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.3)"
      },
      backgroundImage: {
        "hero-mesh":
          "radial-gradient(ellipse at 50% -20%, rgba(59, 130, 246, 0.15), transparent 60%), radial-gradient(ellipse at 100% 100%, rgba(139, 92, 246, 0.1), transparent 50%), linear-gradient(135deg, #030712, #020617)",
        "glass-gradient": "linear-gradient(145deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)"
      }
    }
  },
  plugins: []
};
