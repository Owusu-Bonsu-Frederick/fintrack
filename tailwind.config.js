export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
      },
      fontSize: {
        xs:   ['0.8rem',  { lineHeight: '1.2rem'  }],
        sm:   ['0.9rem',  { lineHeight: '1.35rem' }],
        base: ['1rem',    { lineHeight: '1.6rem'  }],
        lg:   ['1.125rem',{ lineHeight: '1.75rem' }],
        xl:   ['1.25rem', { lineHeight: '1.85rem' }],
        '2xl':['1.5rem',  { lineHeight: '2rem'    }],
        '3xl':['1.875rem',{ lineHeight: '2.25rem' }],
      },
    },
  },
  plugins: [],
}