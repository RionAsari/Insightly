"use client";

import React, { useState } from 'react';
import { ButtonDark } from './Button';

const testimonials = [
    {
        author: "Active Trader",
        text: "Sub-500ms updates changed everything. I place 5+ bets daily and need instant feedback that my orders went through. With Insightly, my positions appear in the portfolio within milliseconds—no manual refreshes, no lag. The Streams integration means I'm always in sync with the actual on-chain state.",
        icon: "fa-bolt"
    },
    {
        author: "Portfolio Watcher",
        text: "I love setting and forgetting. I place my bet, close the app, and when a market resolves, Insightly notifies me instantly. The localStorage caching means I never lose my positions even if I clear my browser. When I return, everything is synced automatically. No more missing claim deadlines.",
        icon: "fa-clock"
    },
    {
        author: "Market Creator",
        text: "As someone who creates markets, seeing live activity is invaluable. I can watch the bet flow stream in real-time, see odds update as participants commit, and understand community sentiment instantly. The permissionless market creation on Somnia makes it effortless to launch new prediction opportunities.",
        icon: "fa-chart-line"
    }
];

export function TestimonialSlider() {
    const [currentSlide, setCurrentSlide] = useState(0);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % testimonials.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    };

    return (
        <section className="bg-black pb-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row gap-16 items-start">
                    <div className="md:w-1/3">
                        <h2 className="text-4xl md:text-5xl font-black text-white uppercase display-font leading-none mb-12">
                            Why Businesses Love INSIGHTLY
                        </h2>
                        <div className="flex space-x-4">
                            <ButtonDark
                                onClick={prevSlide}
                                className="!p-0 w-12 h-12 !rounded-full border-gray-600 flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                            >
                                <span className="material-icons-outlined">arrow_back</span>
                            </ButtonDark>
                            <ButtonDark
                                onClick={nextSlide}
                                className="!p-0 w-12 h-12 !rounded-full border-gray-600 flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                            >
                                <span className="material-icons-outlined">arrow_forward</span>
                            </ButtonDark>
                        </div>
                    </div>
                    <div className="md:w-2/3 overflow-hidden relative min-h-[400px]">
                        <div
                            className="flex transition-transform duration-500 ease-custom-spring h-full absolute w-full"
                            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                        >
                            {testimonials.map((testimonial, index) => (
                                <div key={index} className="w-full flex-shrink-0 px-4 h-full">
                                    <div className="bg-white rounded-3xl p-8 md:p-12 h-full flex flex-col justify-between shadow-xl">
                                        <div>
                                            <div className="mb-8">
                                                <i className={`fa-brands ${testimonial.icon} text-4xl text-black`}></i>
                                            </div>
                                            <div className="mb-4">
                                                <h4 className="text-xl font-bold text-black">{testimonial.author}</h4>
                                            </div>
                                            <p className="text-text-secondary text-sm leading-relaxed">
                                                &quot;{testimonial.text}&quot;
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination dots */}
                        <div className="absolute bottom-0 left-0 right-0 flex justify-center space-x-2 pb-4">
                            {testimonials.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setCurrentSlide(index)}
                                    className={`w-2 h-2 rounded-full transition-all duration-300 ${currentSlide === index ? 'bg-black w-6' : 'bg-gray-400'
                                        }`}
                                    aria-label={`Go to slide ${index + 1}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
