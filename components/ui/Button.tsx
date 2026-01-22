'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'glass';
    size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
        const variants = {
            primary: 'bg-primary text-slate-900 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] font-black',
            secondary: 'bg-white/[0.05] text-white hover:bg-white/[0.1] border border-white/[0.05]',
            outline: 'border border-white/[0.1] hover:border-primary/50 text-foreground backdrop-blur-sm',
            ghost: 'hover:bg-white/[0.05] text-foreground/70 hover:text-foreground',
            glass: 'elevated-glass text-white hover:bg-white/[0.1]',
        };

        const sizes = {
            sm: 'px-4 py-2 text-xs',
            md: 'px-6 py-3 text-sm',
            lg: 'px-8 py-4 text-base',
            icon: 'p-3',
        };

        return (
            <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                className={cn(
                    'inline-flex items-center justify-center rounded-[1rem] transition-all disabled:opacity-50 disabled:pointer-events-none uppercase tracking-widest text-[10px] font-black',
                    variants[variant],
                    sizes[size],
                    className
                )}
                {...props as any}
            />
        );
    }
);
Button.displayName = 'Button';
