'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Environment } from '@react-three/drei';
import PlanetarySystem from './PlanetarySystem';
import * as THREE from 'three';
import { Suspense } from 'react';

interface PlanetSceneProps {
    focused: string | null;
    onSelect: (id: string | null) => void;
    onPositionUpdate?: (id: string, pos: THREE.Vector3) => void;
}

export default function PlanetScene({ focused, onSelect, onPositionUpdate }: PlanetSceneProps) {
    return (
        <div className="absolute inset-0 w-full h-full z-0">
            <Canvas>
                {/* Slightly elevated for a cinematic system view */}
                <PerspectiveCamera makeDefault position={[0, 6, 14]} fov={52} />
                <OrbitControls
                    enableZoom
                    enablePan={false}
                    maxDistance={30}
                    minDistance={3}
                    maxPolarAngle={Math.PI / 2.1}
                    autoRotate={!focused}
                    autoRotateSpeed={0.12}
                />

                {/* Central star — warm point light radiating from origin */}
                <pointLight position={[0, 0, 0]} intensity={6} color="#fff4d8" distance={40} decay={1.8} />
                {/* Fill from behind for atmosphere depth */}
                <directionalLight position={[-10, 4, -10]} intensity={0.12} color="#a0c4e0" />
                <ambientLight intensity={0.03} />

                {/* Central star mesh */}
                <mesh>
                    <sphereGeometry args={[0.62, 48, 48]} />
                    <meshStandardMaterial
                        color="#fff4c8"
                        emissive="#ffe8a0"
                        emissiveIntensity={2.8}
                        roughness={1}
                    />
                </mesh>

                <Suspense fallback={null}>
                    <Stars radius={180} depth={60} count={9000} factor={3} saturation={0} fade speed={0.25} />
                    <PlanetarySystem focused={focused} onSelect={onSelect} onPositionUpdate={onPositionUpdate} />
                    <Environment preset="city" background={false} environmentIntensity={0.04} />
                </Suspense>
            </Canvas>
        </div>
    );
}
