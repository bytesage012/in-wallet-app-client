import React from 'react';
import { cn } from '@/lib/utils';


export const Card = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
    return (
        <div
            className={cn(
                'rounded-2xl border border-slate-100 bg-white/80 backdrop-blur-xl shadow-xl shadow-slate-200/50 p-6',
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
};
