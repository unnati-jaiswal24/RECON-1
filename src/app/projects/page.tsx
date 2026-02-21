'use client';

import { Suspense, useState, useCallback, useRef } from 'react';
import PlanetScene from '@/components/canvas/PlanetScene';
import ProjectHUD from '@/components/ui/ProjectHUD';
import { Loader2 } from 'lucide-react';
import * as THREE from 'three';

export default function ProjectsPage() {
    const [focused, setFocused] = useState<string | null>(null);
    // Store live planet position (updated at 60fps from canvas, read by HUD)
    const planetPosRef = useRef<THREE.Vector3>(new THREE.Vector3());

    const handlePositionUpdate = useCallback((_id: string, pos: THREE.Vector3) => {
        planetPosRef.current.copy(pos);
    }, []);

    return (
        <main className="relative w-screen h-screen overflow-hidden bg-brand-dark">
            <Suspense
                fallback={
                    <div className="absolute inset-0 flex items-center justify-center text-brand-muted">
                        <div className="flex flex-col items-center gap-4">
                            <Loader2 className="w-8 h-8 animate-spin" />
                            <p className="font-mono tracking-[0.3em] uppercase text-xs">SCANNING PLANETARY SYSTEM…</p>
                        </div>
                    </div>
                }
            >
                <PlanetScene focused={focused} onSelect={setFocused} onPositionUpdate={handlePositionUpdate} />
                <ProjectHUD focused={focused} onSelect={setFocused} planetPosRef={planetPosRef} />
            </Suspense>
        </main>
    );
}
