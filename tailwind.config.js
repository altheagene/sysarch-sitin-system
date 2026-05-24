module.exports = {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
  extend: {
    colors: {
      page: {
        DEFAULT: "#F4F3FF",
        dark: "#0F172A",
      },

      card: {
        DEFAULT: "#FFFFFF",
        dark: "#1a1a22",
      },

      primary: {
        DEFAULT: "#1A1033",
        dark: "#F8FAFC",
      },

      borderDefault: {
        DEFAULT: "#E5E7EB",
        dark: "#334155",
      },

    }
  }
},
  plugins: [],
}