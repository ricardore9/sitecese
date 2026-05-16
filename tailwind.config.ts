import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                petrol: {
                    50: '#eff6ff', // blue-50
                    100: '#dbeafe', // blue-100
                    200: '#bfdbfe', // blue-200
                    500: '#3b82f6', // blue-500
                    700: '#1d4ed8', // blue-700
                    800: '#1e40af', // blue-800
                    900: '#1e3a8a', // blue-900 (Navy)
                    950: '#172554', // blue-950
                },
                earth: {
                    sand: '#E0C9A6',
                    clay: '#C75B39',
                    stone: '#A8A29E',
                    ground: '#44403C',
                }
            },
            fontFamily: {
                sans: ['var(--font-inter)', 'sans-serif'],
                serif: ['var(--font-serif)', 'serif'],
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out forwards',
                'slide-up': 'slideUp 0.7s ease-out forwards',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                }
            }
        },
    },
    plugins: [
        require('@tailwindcss/typography'),
    ],
};
export default config;
