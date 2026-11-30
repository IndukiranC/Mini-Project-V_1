import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontSize: {
        // Elderly-first scale: minimum 20px (1.25rem) for readable body text
        xs: ['1.125rem', { lineHeight: '1.75rem' }], // 18px
        sm: ['1.25rem', { lineHeight: '1.875rem' }],  // 20px (standard min body)
        base: ['1.375rem', { lineHeight: '2rem' }],   // 22px
        lg: ['1.5rem', { lineHeight: '2.25rem' }],    // 24px
        xl: ['1.75rem', { lineHeight: '2.5rem' }],    // 28px
        '2xl': ['2rem', { lineHeight: '2.75rem' }],   // 32px
        '3xl': ['2.5rem', { lineHeight: '3.25rem' }], // 40px
      },
      minHeight: {
        // Min touch target: 64px
        touch: '64px',
        touchLarge: '80px',
      },
      minWidth: {
        touch: '64px',
      },
      colors: {
        // WCAG AA compliant calm, high-contrast palette
        elder: {
          bg: '#F8FAF5',         // Soft calming cream-tinted background
          surface: '#FFFFFF',    // Crisp surface
          card: '#F1F5E9',       // Gentle warm herb-tinted card
          primary: '#1B4D3E',    // Assam Tea Forest Green (Deep, AA > 7:1)
          primaryHover: '#13382D',
          secondary: '#C86D2C',  // Warm Terracotta Amber
          secondaryHover: '#A8571F',
          text: '#111827',       // Near black for maximum readability (> 12:1)
          muted: '#374151',      // Dark slate (WCAG AA compliant)
          accent: '#E69500',     // Gentle mustard/gold
          success: '#15803D',    // Forest success
          border: '#D1D5DB',     // Distinct card boundary
        }
      },
      borderRadius: {
        'elder': '1.25rem',
      }
    },
  },
  plugins: [],
};

export default config;
