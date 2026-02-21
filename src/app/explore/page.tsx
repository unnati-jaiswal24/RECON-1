'use client';

import { useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import SolarSystem from '@/components/canvas/SolarSystem';
import ExploreCockpit from '@/components/ui/ExploreCockpit';
import '@/components/ui/explore-cockpit.css';

export default function ExplorePage() {
    const [aimedAt, setAimedAt] = useState<string | null>(null);

    const handleAim = useCallback((name: string | null) => {
        setAimedAt(name);
    }, []);

    return (
        <main className="relative w-screen h-screen overflow-hidden bg-brand-dark cursor-crosshair">

            {/* 2D Immersive HUD & Glass Overlay */}
            <ExploreCockpit aimedAt={aimedAt} />

            {/* 3D Scene */}
            <div className="absolute inset-0 z-0">
                <Canvas
                    camera={{ position: [0, 3, 12], fov: 45 }}
                >
                    <SolarSystem onAim={handleAim} />
                </Canvas>
            </div>

        </main>
    );
}
