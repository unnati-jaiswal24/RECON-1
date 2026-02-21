/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Environment, PerspectiveCamera } from '@react-three/drei';
import SolarSystem from './SolarSystem';
import Galaxy from './Galaxy';
import { Suspense, useEffect, useState } from 'react';
import { Howl } from 'howler';

export default function Scene({ onAim }: { onAim: (name: string | null) => void }) {
    const [mounted, setMounted] = useState(false);
    const [transitionProgress, setTransitionProgress] = useState(0);

    useEffect(() => {
        setMounted(true);

        // Transition animation: Galaxy -> Solar System (5 seconds)
        const duration = 5000; // ms
        const startTime = Date.now();

        const animateTransition = () => {
            const now = Date.now();
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / duration);

            setTransitionProgress(progress);

            if (progress < 1) {
                requestAnimationFrame(animateTransition);
            }
        };

        requestAnimationFrame(animateTransition);
        // Ambient space sound
        const bgm = new Howl({
            src: ['https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'], // Placeholder ambient sound
            loop: true,
            volume: 0.1,
        });

        bgm.play();

        return () => {
            bgm.unload();
        };
    }, []);

    if (!mounted) return null;

    return (
        <div className="absolute inset-0 w-full h-full z-0 pointer-events-auto">
            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[0, 10, 25]} fov={50} />
                <OrbitControls
                    enableZoom={true}
                    enablePan={false}
                    maxDistance={60}
                    minDistance={5}
                    autoRotate
                    autoRotateSpeed={0.1}
                />

                <Suspense fallback={null}>
                    {transitionProgress < 1 && (
                        <Galaxy opacity={1 - transitionProgress} />
                    )}
                    {transitionProgress > 0 && (
                        <SolarSystem onAim={onAim} progress={transitionProgress} />
                    )}
                </Suspense>
            </Canvas>
        </div>
    );
}
