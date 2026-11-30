import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        'dm-sans': ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'space-grotesk': ['"Space Grotesk"', 'ui-monospace', 'monospace'],
      },
      colors: {
        'bg-base': 'hsl(var(--bg-base) / <alpha-value>)',
        'bg-elevated': 'hsl(var(--bg-elevated) / <alpha-value>)',
        'bg-card': 'hsl(var(--bg-card) / <alpha-value>)',
        'bg-input': 'hsl(var(--bg-input) / <alpha-value>)',
        brand: 'hsl(var(--brand) / <alpha-value>)',
        'brand-dim': 'hsl(var(--brand-dim) / <alpha-value>)',
        'brand-glow': 'hsl(var(--brand-glow) / <alpha-value>)',
        success: 'hsl(var(--success) / <alpha-value>)',
        warning: 'hsl(var(--warning) / <alpha-value>)',
        error: 'hsl(var(--error) / <alpha-value>)',
        'text-primary': 'hsl(var(--text-primary) / <alpha-value>)',
        'text-secondary': 'hsl(var(--text-secondary) / <alpha-value>)',
        'text-muted': 'hsl(var(--text-muted) / <alpha-value>)',
        'mic-idle': 'hsl(var(--mic-idle) / <alpha-value>)',
        'mic-listening': 'hsl(var(--mic-listening) / <alpha-value>)',
        'mic-processing': 'hsl(var(--mic-processing) / <alpha-value>)',
        'mic-speaking': 'hsl(var(--mic-speaking) / <alpha-value>)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      keyframes: {
        'mic-pulse': {
          '0%, 100%': { boxShadow: '0 0 0 0px hsl(0 80% 60% / 0.6)' },
          '50%': { boxShadow: '0 0 0 20px hsl(0 80% 60% / 0)' },
        },
        'mic-spin': {
          to: { transform: 'rotate(360deg)' },
        },
        'mic-breathe': {
          '0%, 100%': { boxShadow: '0 0 0 0px hsl(210 80% 60% / 0.5)' },
          '50%': { boxShadow: '0 0 0 16px hsl(210 80% 60% / 0)' },
        },
        fadeSlideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
      animation: {
        'mic-pulse': 'mic-pulse 1.4s ease-in-out infinite',
        'mic-spin': 'mic-spin 0.8s linear infinite',
        'mic-breathe': 'mic-breathe 2s ease-in-out infinite',
        'fade-slide-up': 'fadeSlideUp 0.25s ease-out forwards',
        'slide-in-right': 'slideInRight 0.2s ease-out forwards',
        shimmer: 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
