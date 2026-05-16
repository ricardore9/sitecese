import { ButtonHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
        const baseStyles = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-500 disabled:pointer-events-none disabled:opacity-50';

        const variants = {
            primary: 'bg-petrol-900 text-white hover:bg-petrol-800 shadow-sm',
            secondary: 'bg-earth-clay text-white hover:bg-[#A0462A] shadow-sm',
            outline: 'border border-current bg-transparent hover:bg-petrol-50 text-petrol-900',
            ghost: 'hover:bg-petrol-50 text-petrol-900',
        };

        const sizes = {
            sm: 'min-h-[44px] md:min-h-0 h-11 md:h-8 px-4 md:px-3 text-sm md:text-xs', 
            md: 'min-h-[48px] md:min-h-0 h-12 md:h-10 px-6 py-3 md:px-4 md:py-2 text-base md:text-sm',
            lg: 'min-h-[56px] md:min-h-0 h-14 md:h-12 px-8 text-lg md:text-base',
        };

        return (
            <button
                ref={ref}
                className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))}
                {...props}
            />
        );
    }
);

Button.displayName = "Button";
