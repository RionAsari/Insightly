"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { WalletButton } from './WalletButton';
import { ButtonPrimary, ButtonSecondary, ButtonDark } from './Button';

export function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [headerVisible, setHeaderVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            // Capsule mode if scrolled down slightly past the utility bar
            if (currentScrollY > 40) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }

            // Hide/show logic based on scroll direction
            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                // Scrolling down
                setHeaderVisible(false);
            } else {
                // Scrolling up
                setHeaderVisible(true);
            }

            setLastScrollY(currentScrollY);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [lastScrollY]);

    // Cubic bezier for premium feel
    const transitionStyle = {
        transition: "all 0.6s cubic-bezier(0.19, 1, 0.22, 1)",
    };

    return (
        <>
            {/* Invisible spacer to prevent content jumping since header is fixed */}
            <header
                className="fixed w-full z-50 top-0 left-0 rounded"
                style={{
                    ...transitionStyle,
                    transform: headerVisible ? "translateY(0)" : "translateY(-100%)",
                }}
            >

                {/* Main Navbar Capsule */}
                <div
                    className="w-full mt-4 px-4 sm:px-6 lg:px-8"
                    style={transitionStyle}
                >
                    <nav
                        className="mx-auto rounded bg-black text-white dark:bg-white dark:text-black flex justify-between items-center h-20 px-6 sm:px-10 transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]"
                        style={{
                            maxWidth: isScrolled ? "80rem" : "80rem",
                            boxShadow: isScrolled
                                ? "0 10px 40px -10px rgba(0,0,0,0.15)"
                                : "none",
                            border: isScrolled
                                ? "1px solid rgba(156, 163, 175, 0.2)"
                                : "1px solid transparent",
                        }}
                    >
                        {/* Logo */}
                        <div className="flex items-center space-x-8">
                            <Link href="/" className="flex-shrink-0 flex items-center">
                                <div className="flex items-center gap-2">
                                    <span className="text-xl font-bold tracking-tight display-font italic text-white dark:text-black">
                                        INSIGHTLY
                                    </span>
                                </div>
                            </Link>

                            {/* Links */}
                            <div className="hidden md:flex space-x-8 text-sm font-medium">
                                <Link
                                    className="text-gray-300 dark:text-gray-600 hover:text-primary dark:hover:text-primary flex items-center gap-1"
                                    href="/markets"
                                >
                                    Markets{" "}
                                    <span className="material-icons-outlined text-sm">
                                        expand_more
                                    </span>
                                </Link>
                                <Link
                                    className="text-gray-300 dark:text-gray-600 hover:text-primary dark:hover:text-primary flex items-center gap-1"
                                    href="/dashboard"
                                >
                                    Dashboard{" "}
                                    <span className="material-icons-outlined text-sm">
                                        expand_more
                                    </span>
                                </Link>
                                <Link
                                    className="text-gray-300 dark:text-gray-600 hover:text-primary dark:hover:text-primary flex items-center gap-1"
                                    href="https://docs.somnia.network/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Docs{" "}
                                    <span className="material-icons-outlined text-sm">
                                        open_in_new
                                    </span>
                                </Link>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center space-x-4">
                            <WalletButton className="hidden sm:flex" />
                        </div>
                    </nav>
                </div>
            </header>
        </>
    );
}
