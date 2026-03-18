import React, { ButtonHTMLAttributes } from 'react';

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export function ButtonPrimary({ className = '', children, ...props }: ButtonProps) {
    return (
        <button
            className={`relative overflow-hidden group bg-primary text-black px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed rounded cursor-pointer ${className}`}
            {...props}
        >
            <span className="absolute top-full left-0 w-[250%] aspect-square -translate-x-1/2 -translate-y-1/2 bg-[#FFFFFF] rounded-full scale-0 transition-transform duration-500 ease-out group-hover:scale-100"></span>
            <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
        </button>
    );
}

export function ButtonSecondary({ className = '', children, ...props }: ButtonProps) {
    return (
        <button
            className={`relative overflow-hidden group bg-[#FFFFFF] text-black px-6 py-2 border border-border disabled:opacity-50 disabled:cursor-not-allowed rounded cursor-pointer ${className}`}
            {...props}
        >
            <span className="absolute top-full left-0 w-[250%] aspect-square -translate-x-1/2 -translate-y-1/2 bg-primary rounded-full scale-0 transition-transform duration-500 ease-out group-hover:scale-100"></span>
            <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
        </button>
    );
}

export function ButtonDark({ className = '', children, ...props }: ButtonProps) {
    return (
        <button
            className={`relative overflow-hidden group bg-black text-white px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-500 hover:text-black rounded cursor-pointer ${className}`}
            {...props}
        >
            <span className="absolute top-full left-0 w-[250%] aspect-square -translate-x-1/2 -translate-y-1/2 bg-primary rounded-full scale-0 transition-transform duration-500 ease-out group-hover:scale-100"></span>
            <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
        </button>
    );
}
