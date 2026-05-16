'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';

interface PhotoCarouselProps {
    images: string[];
    autoPlayInterval?: number;
}

export function PhotoCarousel({ images, autoPlayInterval = 5000 }: PhotoCarouselProps) {
    // Start at images.length so we are in the middle of our triple-cloned array
    const [currentIndex, setCurrentIndex] = useState(images?.length || 0);
    const [isTransitioning, setIsTransitioning] = useState(true);
    const [itemsPerView, setItemsPerView] = useState(1);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const handleResize = () => {
            if (window.innerWidth >= 1024) {
                setItemsPerView(3);
            } else if (window.innerWidth >= 768) {
                setItemsPerView(2);
            } else {
                setItemsPerView(1);
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const nextSlide = useCallback(() => {
        setIsTransitioning(true);
        setCurrentIndex((prev) => prev + 1);
    }, []);

    const prevSlide = useCallback(() => {
        setIsTransitioning(true);
        setCurrentIndex((prev) => prev - 1);
    }, []);

    useEffect(() => {
        const timer = setInterval(nextSlide, autoPlayInterval);
        return () => clearInterval(timer);
    }, [nextSlide, autoPlayInterval]);

    // Handle seamless loop trick
    useEffect(() => {
        if (!images || images.length === 0) return;
        // If we reached the clone threshold at the right
        if (currentIndex === images.length * 2) {
            const timeout = setTimeout(() => {
                setIsTransitioning(false);
                setCurrentIndex(images.length); // silently jump back to the middle clone
            }, 500); // 500ms is the duration of our CSS transition
            return () => clearTimeout(timeout);
        }
        // If we reached the clone threshold at the left
        if (currentIndex === 0) {
            const timeout = setTimeout(() => {
                setIsTransitioning(false);
                setCurrentIndex(images.length); // silently jump back to the middle clone
            }, 500);
            return () => clearTimeout(timeout);
        }
    }, [currentIndex, images?.length]);

    if (!images || images.length === 0) return null;

    // We clone the array 3 times: [ ...leftClone, ...original, ...rightClone ]
    const displayImages = [...images, ...images, ...images];

    const getTranslateX = () => {
        let percentage = 100;
        if (itemsPerView === 2) percentage = 50;
        if (itemsPerView === 3) percentage = 33.333333; // Precise to avoid gaps
        return currentIndex * percentage;
    };

    // Calculate real index for dots
    const realIndex = currentIndex % images.length;

    if (!mounted) {
        return <div className="w-full h-[400px] md:h-[500px] rounded-2xl bg-petrol-50 border border-petrol-100" />;
    }

    return (
        <div className="relative w-full group">
            {/* Main Container */}
            <div className="overflow-hidden rounded-2xl h-[400px] md:h-[500px]">
                {/* Sliding Strip */}
                <div
                    className={`flex h-full will-change-transform ${isTransitioning ? 'transition-transform duration-500 ease-out' : ''}`}
                    style={{ transform: `translateX(-${getTranslateX()}%)` }}
                >
                    {displayImages.map((src, index) => (
                        <div
                            key={`${src}-${index}`}
                            className="relative h-full flex-shrink-0 border-r-4 border-white last:border-0 w-full md:w-1/2 lg:w-1/3"
                        >
                            <Image
                                src={src}
                                alt={`Galeria ${index}`}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Navigation Buttons */}
            <button
                onClick={(e) => { e.preventDefault(); prevSlide(); }}
                className="absolute left-2 md:-left-5 top-1/2 -translate-y-1/2 bg-white/90 text-petrol-900 p-3 rounded-full shadow-lg z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all hover:scale-110 active:scale-95"
                aria-label="Anterior"
            >
                <ChevronLeft size={24} />
            </button>

            <button
                onClick={(e) => { e.preventDefault(); nextSlide(); }}
                className="absolute right-2 md:-right-5 top-1/2 -translate-y-1/2 bg-white/90 text-petrol-900 p-3 rounded-full shadow-lg z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all hover:scale-110 active:scale-95"
                aria-label="Próximo"
            >
                <ChevronRight size={24} />
            </button>

            {/* Pagination Indicators (Mobile Only) */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 md:hidden">
                {images.map((_, idx) => (
                    <div
                        key={idx}
                        className={`w-2 h-2 rounded-full transition-all ${idx === realIndex ? 'bg-white w-4' : 'bg-white/50'}`}
                    />
                ))}
            </div>
        </div>
    );
}
