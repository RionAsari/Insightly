"use client";

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLoading } from '../contexts/LoadingContext';

export function TransitionLoader() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { isGlobalLoading, setGlobalLoading } = useLoading();
    const [progress, setProgress] = useState(0);

    const [prevPath, setPrevPath] = useState('');
    const [prevQuery, setPrevQuery] = useState('');

    // Trigger loader on route change during render
    if (pathname !== prevPath || searchParams?.toString() !== prevQuery) {
        setPrevPath(pathname || '');
        setPrevQuery(searchParams?.toString() || '');
        setProgress(0);
        // We set global loading slightly delayed to avoid updating another component (Context) during render
        setTimeout(() => setGlobalLoading(true), 0);
    }

    useEffect(() => {
        // Fallback: If a page doesn't explicitly turn off the loader (e.g. static pages),
        // we make sure it doesn't get stuck forever by forcing it off after 1.2 seconds.
        const fallbackTimer = setTimeout(() => {
            setGlobalLoading(false);
        }, 1200);

        return () => clearTimeout(fallbackTimer);
    }, [pathname, searchParams, setGlobalLoading]);

    // Handle the counter logic
    useEffect(() => {
        const intervalTime = 12; // Fast interval

        const timer = setInterval(() => {
            setProgress((prev) => {
                // If data is still loading, pause the counter at 95%
                if (isGlobalLoading && prev >= 95) {
                    return 95;
                }

                if (prev >= 100) {
                    clearInterval(timer);
                    return 100;
                }

                // Accelerate the counter until it hits the pause threshold
                const increment = prev > 80 ? 1 : prev > 50 ? 2 : 4;
                return Math.min(prev + increment, 100);
            });
        }, intervalTime);

        return () => clearInterval(timer);
    }, [isGlobalLoading, pathname, searchParams]);

    const isVisible = progress < 100 || isGlobalLoading;

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    key="global-loader"
                    className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black text-[#CFFF04]"
                    initial={{ y: 0 }}
                    exit={{
                        y: "-100%",
                        transition: {
                            duration: 0.8,
                            ease: [0.76, 0, 0.24, 1] as const // Snappy cinematic custom easing
                        }
                    }}
                >
                    <div className="flex flex-col items-center">
                        <div className="text-[12rem] md:text-[18rem] font-bold font-mono leading-none tracking-tighter">
                            {progress}
                        </div>
                        <div className="text-sm md:text-base uppercase tracking-[0.3em] mt-4 font-bold opacity-80">
                            Loading Protocol
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
