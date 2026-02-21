'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface MouseContextType {
    x: number;
    y: number;
    isHovering: boolean;
    setIsHovering: (hovering: boolean) => void;
}

const MouseContext = createContext<MouseContextType | undefined>(undefined);

export function MouseProvider({ children }: { children: React.ReactNode }) {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <MouseContext.Provider value={{ ...mousePos, isHovering, setIsHovering }}>
            {children}
        </MouseContext.Provider>
    );
}

export function useMouse() {
    const context = useContext(MouseContext);
    if (!context) throw new Error('useMouse must be used within MouseProvider');
    return context;
}
