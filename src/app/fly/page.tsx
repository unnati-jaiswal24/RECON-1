'use client';

import { useState, useCallback, useRef } from 'react';
import FlightScene from '@/components/canvas/FlightScene';
import FlightHUD from '@/components/ui/FlightHUD';
import '@/components/ui/cockpit-glass.css';
import * as THREE from 'three';

export default function FlyPage() {
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    // We use a stable ref for the planet position so we avoid React re-renders at 60fps
    const selectedPosRef = useRef(new THREE.Vector3());
    const [selectedPos, setSelectedPos] = useState<THREE.Vector3 | null>(null);

    const handleHover = useCallback((id: string | null) => {
        setHoveredId(id);
    }, []);

    const handleSelect = useCallback((id: string | null, pos: THREE.Vector3) => {
        setSelectedId(id);
        if (id) {
            selectedPosRef.current.copy(pos);
            setSelectedPos(selectedPosRef.current);
        } else {
            setSelectedPos(null);
        }
    }, []);

    // Build flight state object — stable reference to avoid re-creating in canvas
    const flightState = {
        hoveredId,
        selectedId,
        planetPos: selectedPos,
    };

    return (
        <main className="relative w-screen h-screen overflow-hidden bg-brand-dark">
            {/* Cockpit glass overlay */}
            <div className="cockpit-glass" />

            {/* 3D scene */}
            <FlightScene
                state={flightState}
                onHover={handleHover}
                onSelect={handleSelect}
            />

            {/* 2D HUD */}
            <FlightHUD
                hoveredId={hoveredId}
                selectedId={selectedId}
                selectedPos={selectedPos}
            />
        </main>
    );
}
