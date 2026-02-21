'use client';

import { motion, useSpring, useTransform } from 'framer-motion';
import { useMouse } from '@/context/MouseContext';
import { ReactNode, useRef, useEffect, useState } from 'react';

export default function InteractiveWrapper({
    children,
    intensity = 10,
    className = ""
}: {
    children: ReactNode,
    intensity?: number,
    className?: string
}) {
    const { x, y } = useMouse();
    const containerRef = useRef<HTMLDivElement>(null);
    const [bounds, setBounds] = useState({ width: 0, height: 0, top: 0, left: 0 });

    useEffect(() => {
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setBounds({
                width: rect.width,
                height: rect.height,
                top: rect.top,
                left: rect.left,
            });
        }
    }, []);

    // Spring configuration for smooth tilt
    const springConfig = { damping: 20, stiffness: 100 };
    const springX = useSpring(0, springConfig);
    const springY = useSpring(0, springConfig);

    useEffect(() => {
        // Calculate normalized mouse position (-0.5 to 0.5)
        const mouseRelX = (x - window.innerWidth / 2) / (window.innerWidth / 2);
        const mouseRelY = (y - window.innerHeight / 2) / (window.innerHeight / 2);

        springX.set(mouseRelX * intensity);
        springY.set(mouseRelY * intensity);
    }, [x, y, intensity, springX, springY]);

    const rotateX = useTransform(springY, (v) => v * -1);
    const rotateY = useTransform(springX, (v) => v);

    return (
        <motion.div
            ref={containerRef}
            style={{
                perspective: 1000,
                rotateX,
                rotateY,
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
