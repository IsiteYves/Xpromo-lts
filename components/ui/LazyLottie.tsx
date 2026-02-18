"use client";

import React, { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";

// Dynamically import Lottie with SSR disabled
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

interface LazyLottieProps {
    animationData: any;
    loop?: boolean;
    className?: string;
}

const LazyLottie: React.FC<LazyLottieProps> = ({ animationData, loop = true, className }) => {
    const [isVisible, setIsVisible] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect(); // Load once and stay loaded
                }
            },
            { threshold: 0.1 } // Trigger when 10% visible
        );

        if (containerRef.current) {
            observer.observe(containerRef.current);
        }

        return () => {
            observer.disconnect();
        };
    }, []);

    return (
        <div ref={containerRef} className={className}>
            {isVisible ? (
                <Lottie animationData={animationData} loop={loop} />
            ) : (
                // Placeholder to maintain layout stability
                <div className="w-full h-full bg-gray-100/10 animate-pulse rounded-lg" />
            )}
        </div>
    );
};

export default LazyLottie;
