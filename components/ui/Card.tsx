'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'glass' | 'accent' | 'flush';
}

export const Card = ({ className, children, variant = 'glass', ...props }: CardProps) => {
    const variants = {
        default: 'bg-slate-900 border-white/[0.05] shadow-2xl shadow-black/40',
        glass: 'elevated-glass',
        accent: 'bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20 shadow-xl shadow-primary/5',
        flush: 'border-none p-0 bg-transparent',
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
                'rounded-[1rem] border p-6 relative overflow-hidden',
                variants[variant],
                className
            )}
            {...props as any}
        >
            {children}
        </motion.div>
    );
};
