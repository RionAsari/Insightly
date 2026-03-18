"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    // Prevent hydration mismatch
    useEffect(() => {
        setTimeout(() => setMounted(true), 0);
    }, []);

    if (!mounted) {
        return null;
    }

    return (
        <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="fixed bottom-6 right-6 p-3 rounded-full relative overflow-hidden group bg-white dark:bg-neutral-800 border border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-200 z-50 text-gray-800 dark:text-gray-200 hover:scale-110 active:scale-95 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-black"
            aria-label="Toggle dark mode"
        >
            <span className="absolute top-full left-0 w-[250%] aspect-square -translate-x-1/2 -translate-y-1/2 bg-gray-200 dark:bg-gray-700 rounded-full scale-0 transition-transform duration-500 ease-out group-hover:scale-100"></span>
            <span className="relative z-10">
                {theme === "dark" ? (
                    <Sun className="w-6 h-6" />
                ) : (
                    <Moon className="w-6 h-6" />
                )}
            </span>
        </button>
    );
}
