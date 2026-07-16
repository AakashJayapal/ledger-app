/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: 'hsl(240, 10%, 3.9%)',
        surface: 'hsl(240, 5.8%, 9%)',
        border: 'hsl(240, 5.9%, 15%)',
        primary: 'hsl(0, 0%, 98%)',
        secondary: 'hsl(240, 5%, 64.9%)',
        emerald: 'hsl(142.1, 76.2%, 36.3%)',
        amber: 'hsl(37.9, 97.2%, 53.9%)',
        destructive: 'hsl(346.8, 77.2%, 49.8%)',
      },
    },
  },
  plugins: [],
}
