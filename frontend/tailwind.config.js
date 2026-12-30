/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary Luxury Boutique Palette
        ivory: '#F6F5EF',
        sage: {
          DEFAULT: '#DCE8DF',
          soft: '#EDF4EF',
          deep: '#C4D7C9'
        },
        forest: {
          DEFAULT: '#536F58',
          dark: '#3E5542',
          light: '#6A8870'
        },
        champagne: {
          DEFAULT: '#B49A70',
          dark: '#8E754E',
          soft: '#EFEAE0'
        },
        charcoal: {
          DEFAULT: '#30352F',
          light: '#4B5249',
          muted: '#666D64'
        },
        // Semantic aliases mapped seamlessly across all existing modules
        cream: '#F6F5EF',
        beige: '#EAE7DC',
        brown: {
          DEFAULT: '#30352F',
          light: '#4B5249',
          muted: '#666D64'
        },
        gold: {
          DEFAULT: '#B49A70',
          dark: '#8E754E',
          soft: '#EFEAE0'
        },
        ink: '#30352F'
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Lato"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif']
      }
    }
  },
  plugins: []
};
