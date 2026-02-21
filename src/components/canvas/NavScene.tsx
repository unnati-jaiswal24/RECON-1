'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Environment } from '@react-three/drei';
import OrbitalMap from './OrbitalMap';
import { Suspense } from 'react';

export default function NavScene() {
    return (
        <div className="absolute inset-0 w-full h-full z-0">
            <Canvas>
                {/* Slightly top-down tilt to see orbital plane */}
                <PerspectiveCamera makeDefault position={[0, 9, 14]} fov={48} />
                <OrbitControls
                    enableZoom
                    enablePan={false}
                    maxDistance={28}
                    minDistance={4}
                    maxPolarAngle={Math.PI / 2.2}
                    autoRotate
                    autoRotateSpeed={0.15}
                />

                {/* Cinematic but restrained lighting */}
                <ambientLight intensity={0.04} />
                <pointLight position={[0, 0, 0]} intensity={2.5} color="#fff5e8" distance={25} decay={2} />
                <directionalLight position={[8, 6, 8]} intensity={0.4} color="#cce0ff" />
                <directionalLight position={[-8, -4, -8]} intensity={0.15} color="#e8f0ff" />

                <Suspense fallback={null}>
                    <Stars radius={160} depth={60} count={8000} factor={3} saturation={0} fade speed={0.3} />
                    <OrbitalMap />
                    <Environment preset="city" background={false} environmentIntensity={0.05} />
                </Suspense>
            </Canvas>
        </div>
    );
}
