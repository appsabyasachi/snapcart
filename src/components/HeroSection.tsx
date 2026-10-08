"use client";

import React, { useState, useEffect } from 'react';
import { Leaf, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { getSocket } from '@/lib/socket';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';

function HeroSection({ userId }: { userId: string }) {

const { userData } = useSelector((state: RootState) => state.user);
   console.log(userData)
const sliderImages = [
        {
            id: 1,
            icon: <Leaf className="w-5 h-5 text-emerald-400" />,
            badge: "100% Organic & Fresh",
            title: "Fresh Harvest Delivered Directly to Your Doorstep",
            subtitle: "Experience farm-fresh produce picked daily with zero preservatives. Healthy living starts here.",
            btnText: "Shop Fresh Today",
            img: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80",
        },
        {
            id: 2,
            icon: <Leaf className="w-5 h-5 text-emerald-400" />,
            badge: "Eco-Friendly & Sustainable",
            title: "Sustainably Sourced from Local Independent Farms",
            subtitle: "Every order supports small local growers and reduces your carbon footprint significantly.",
            btnText: "Explore Collection",
            img: "https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=1600&q=80",
        },
        {
            id: 3,
            icon: <Leaf className="w-5 h-5 text-emerald-400" />,
            badge: "Express Same-Day Delivery",
            title: "Premium Groceries & Essentials in Under an Hour",
            subtitle: "Order before 3 PM and get your fresh grocery bag right at your doorstep before dinner.",
            btnText: "Start Ordering",
            img: "https://images.unsplash.com/photo-1543083477-4f785aeafaa9?auto=format&fit=crop&w=1600&q=80",
        },
    ];

    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    const nextSlide = () => {
        setCurrentIndex((prev) => (prev + 1) % sliderImages.length);
    };

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + sliderImages.length) % sliderImages.length);
    };

    // Auto-advance slides every 5s unless hovered
    useEffect(() => {
        if (isHovered) return;

        const timer = setInterval(() => {
            nextSlide();
        }, 5000);

        return () => clearInterval(timer);
    }, [currentIndex, isHovered]);

    return (
        <section
            className="relative w-full h-[150px] sm:h-[220px] md:h-[300px] overflow-hidden bg-gray-900 group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            aria-label="Hero Carousel"
        >
            {/* Slide Items */}
            {sliderImages.map((slide, index) => {
                const isActive = index === currentIndex;

                return (
                    <div
                        key={slide.id}
                        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                            }`}
                    >
                        {/* Background Image with Zoom Effect */}
                        <div
                            className={`w-full h-full bg-cover bg-center transform transition-transform duration-[6000ms] ease-out ${isActive ? 'scale-105' : 'scale-100'
                                }`}
                            style={{ backgroundImage: `url(${slide.img})` }}
                        >
                            {/* Gradient Overlay for Text Readability */}
                            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
                        </div>

                        {/* Slide Content */}
                        <div className="absolute inset-0 flex items-center">
                            <div className="max-w-7xl mx-auto px-6 sm:px-12 w-full">
                                <div className="max-w-xl text-white space-y-5">
                                    {/* Badge */}
                                    <div
                                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-medium transition-all duration-700 delay-100 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                                            }`}
                                    >
                                        {slide.icon}
                                        <span>{slide.badge}</span>
                                    </div>

                                    {/* Title */}
                                    <h1
                                        className={`text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight sm:leading-[1.15] transition-all duration-700 delay-200 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                                            }`}
                                    >
                                        {slide.title}
                                    </h1>

                                    {/* Subtitle */}
                                    <p
                                        className={`text-sm sm:text-lg text-gray-200/90 leading-relaxed font-light transition-all duration-700 delay-300 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                                            }`}
                                    >
                                        {slide.subtitle}
                                    </p>

                                    {/* CTA Button */}
                                    <div
                                        className={`pt-2 transition-all duration-700 delay-400 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                                            }`}
                                    >
                                        <button className="inline-flex items-center gap-2 px-7 py-3.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-medium text-sm sm:text-base rounded-full shadow-lg shadow-emerald-900/30 transition-all">
                                            {slide.btnText}
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}

            {/* Navigation Buttons (Prev / Next) */}
            <button
                onClick={prevSlide}
                aria-label="Previous slide"
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/30 hover:bg-black/60 text-white backdrop-blur-sm border border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <button
                onClick={nextSlide}
                aria-label="Next slide"
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/30 hover:bg-black/60 text-white backdrop-blur-sm border border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Indicator Dots */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
                {sliderImages.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => setCurrentIndex(idx)}
                        aria-label={`Go to slide ${idx + 1}`}
                        className={`h-2.5 rounded-full transition-all duration-300 ${idx === currentIndex
                            ? 'w-8 bg-emerald-500'
                            : 'w-2.5 bg-white/50 hover:bg-white/80'
                            }`}
                    />
                ))}
            </div>
        </section>
    );
}

export default HeroSection;
