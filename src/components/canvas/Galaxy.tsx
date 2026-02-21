/* eslint-disable react-hooks/exhaustive-deps, react-hooks/purity */
'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function Galaxy({ opacity = 1 }: { opacity?: number }) {
    const pointsRef = useRef<THREE.Points>(null);

    // Realistic Galaxy configuration
    const parameters = {
        count: 50000,
        size: 0.015,
        radius: 12,
        branches: 3,
        spin: 1.0,
        randomness: 0.3,
        randomnessPower: 4,
        insideColor: '#ffe8c4', // Warm, intense galactic core
        outsideColor: '#5c80bc' // Soft, deep blue outer arms
    };

    const [positions, colors] = useMemo(() => {
        const positions = new Float32Array(parameters.count * 3);
        const colors = new Float32Array(parameters.count * 3);

        const colorInside = new THREE.Color(parameters.insideColor);
        const colorOutside = new THREE.Color(parameters.outsideColor);

        for (let i = 0; i < parameters.count; i++) {
            const i3 = i * 3;

            // Position
            const radius = Math.random() * parameters.radius;
            const spinAngle = radius * parameters.spin;
            const branchAngle = ((i % parameters.branches) / parameters.branches) * Math.PI * 2;

            const randomX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
            const randomY = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
            const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;

            positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
            positions[i3 + 1] = randomY;
            positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

            // Color
            const mixedColor = colorInside.clone();
            mixedColor.lerp(colorOutside, radius / parameters.radius);

            colors[i3] = mixedColor.r;
            colors[i3 + 1] = mixedColor.g;
            colors[i3 + 2] = mixedColor.b;
        }

        return [positions, colors];
    }, []);

    useFrame((state) => {
        if (!pointsRef.current) return;
        const elapsedTime = state.clock.getElapsedTime();
        // Slowly rotate the entire galaxy
        pointsRef.current.rotation.y = elapsedTime * 0.05;
    });

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={parameters.count}
                    args={[positions, 3]}
                />
                <bufferAttribute
                    attach="attributes-color"
                    count={parameters.count}
                    args={[colors, 3]}
                />
            </bufferGeometry>
            <pointsMaterial
                size={parameters.size}
                sizeAttenuation={true}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                vertexColors={true}
                transparent={true}
                opacity={opacity}
            />
        </points>
    );
}
