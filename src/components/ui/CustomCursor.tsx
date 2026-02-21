'use client';

import { motion, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useMouse } from '@/context/MouseContext';

export default function CustomCursor() {
    const { x, y, isHovering } = useMouse();
    const [isVisible, setIsVisible] = useState(false);

    const springConfig = { damping: 25, stiffness: 200 };
    const cursorX = useSpring(x, springConfig);
    const cursorY = useSpring(y, springConfig);

    useEffect(() => {
        cursorX.set(x);
        cursorY.set(y);
    }, [x, y, cursorX, cursorY]);

    useEffect(() => {
        const handleMouseEnter = () => setIsVisible(true);
        const handleMouseLeave = () => setIsVisible(false);
        document.body.addEventListener('mouseenter', handleMouseEnter);
        document.body.addEventListener('mouseleave', handleMouseLeave);
        setIsVisible(true); // Initial state
        return () => {
            document.body.removeEventListener('mouseenter', handleMouseEnter);
            document.body.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, []);

    if (!isVisible) return null;

    return (
        <motion.div
            className="fixed top-0 left-0 z-[9999] pointer-events-none mix-blend-difference"
            style={{
                x: cursorX,
                y: cursorY,
                translateX: '-50%',
                translateY: '-50%',
            }}
        >
            {/* Outer Ring */}
            <motion.div
                animate={{
                    scale: isHovering ? 1.5 : 1,
                    rotate: isHovering ? 90 : 0
                }}
                className="w-8 h-8 border border-brand-primary rounded-full flex items-center justify-center opacity-80"
            >
                <div className="absolute w-[2px] h-[6px] bg-brand-primary top-0" />
                <div className="absolute w-[2px] h-[6px] bg-brand-primary bottom-0" />
                <div className="absolute w-[6px] h-[2px] bg-brand-primary left-0" />
                <div className="absolute w-[6px] h-[2px] bg-brand-primary right-0" />
            </motion.div>

            {/* Inner Dot/Crosshair */}
            <motion.div
                animate={{
                    scale: isHovering ? 0 : 1
                }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-brand-cyan rounded-full"
            />

            {/* Corner Brackets (Tactical Feel) */}
            <motion.div
                animate={{ opacity: isHovering ? 1 : 0, scale: isHovering ? 1 : 0.8 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12"
            >
                <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-brand-cyan" />
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-brand-cyan" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-brand-cyan" />
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-brand-cyan" />
            </motion.div>
        </motion.div>
    );
}
