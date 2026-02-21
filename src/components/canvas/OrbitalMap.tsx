/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html, Line } from '@react-three/drei';

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------
interface PlanetData {
    label: string;
    sector: string;
    orbitRadius: number;
    speed: number;
    size: number;
    color: string;
    initialAngle: number;
    href: string;
}

// ------------------------------------------------------------------
// Planet definitions (each represents a site section)
// ------------------------------------------------------------------
const PLANETS: PlanetData[] = [
    { label: 'HOME', sector: 'SGR-A', orbitRadius: 2.0, speed: 0.25, size: 0.18, color: '#d4e8ff', initialAngle: 0, href: '/' },
    { label: 'ABOUT', sector: 'ORT-4', orbitRadius: 3.2, speed: 0.18, size: 0.14, color: '#aac4e0', initialAngle: 1.2, href: '/about' },
    { label: 'EXPLORE', sector: 'PER-7', orbitRadius: 4.6, speed: 0.11, size: 0.20, color: '#e8d5b0', initialAngle: 2.5, href: '/explore' },
    { label: 'MAP', sector: 'CYG-2', orbitRadius: 6.0, speed: 0.07, size: 0.16, color: '#b4c8e0', initialAngle: 4.0, href: '/navigate' },
    { label: 'LOG', sector: 'AQL-1', orbitRadius: 7.5, speed: 0.04, size: 0.12, color: '#c8c8d8', initialAngle: 0.8, href: '/log' },
];

// ------------------------------------------------------------------
// Helper: generate orbit ring points
// ------------------------------------------------------------------
function orbitPoints(radius: number, segments = 128): THREE.Vector3[] {
    return Array.from({ length: segments + 1 }, (_, i) => {
        const a = (i / segments) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    });
}

// ------------------------------------------------------------------
// Individual planet
// ------------------------------------------------------------------
function Planet({ data }: { data: PlanetData }) {
    const ref = useRef<THREE.Mesh>(null);
    const angleRef = useRef(data.initialAngle);
    const points = useMemo(() => orbitPoints(data.orbitRadius), [data.orbitRadius]);

    useFrame((_, delta) => {
        if (!ref.current) return;
        angleRef.current += data.speed * delta;
        const a = angleRef.current;
        ref.current.position.set(
            Math.cos(a) * data.orbitRadius,
            0,
            Math.sin(a) * data.orbitRadius
        );
        ref.current.rotation.y += delta * 0.3;
    });

    return (
        <group>
            {/* Orbit line */}
            <Line
                points={points}
                color="#4a6a8a"
                lineWidth={0.4}
                transparent
                opacity={0.4}
            />

            {/* Planet mesh */}
            <mesh ref={ref}>
                <sphereGeometry args={[data.size, 32, 32]} />
                <meshStandardMaterial
                    color={data.color}
                    roughness={0.85}
                    metalness={0.05}
                    emissive={data.color}
                    emissiveIntensity={0.08}
                />

                {/* Label rendered as HTML */}
                <Html
                    distanceFactor={12}
                    style={{ pointerEvents: 'none' }}
                >
                    <div
                        style={{
                            fontFamily: 'var(--font-mono), monospace',
                            color: '#c8ddf0',
                            fontSize: '9px',
                            letterSpacing: '0.25em',
                            textTransform: 'uppercase',
                            whiteSpace: 'nowrap',
                            transform: 'translateY(18px)',
                            opacity: 0.85,
                        }}
                    >
                        <div style={{ color: '#ffffff', marginBottom: 2 }}>{data.label}</div>
                        <div style={{ color: '#7a9ab8', fontSize: '7px' }}>{data.sector}</div>
                    </div>
                </Html>
            </mesh>
        </group>
    );
}

// ------------------------------------------------------------------
// Galactic core glow reference object
// ------------------------------------------------------------------
function GalacticCore() {
    const ref = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        if (!ref.current) return;
        const mat = ref.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.3 + Math.sin(clock.getElapsedTime() * 0.4) * 0.05;
    });

    return (
        <mesh ref={ref}>
            <sphereGeometry args={[0.35, 32, 32]} />
            <meshStandardMaterial
                color="#ffe8c4"
                emissive="#ffe8c4"
                emissiveIntensity={0.3}
                roughness={1}
                transparent
                opacity={0.9}
            />
        </mesh>
    );
}

// ------------------------------------------------------------------
// Background galaxy particle disc (viewed from above / side)
// ------------------------------------------------------------------
function GalaxyDisc() {
    const count = 30000;
    const [positions, colors] = useMemo(() => {
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);
        const inner = new THREE.Color('#ffe8c4');
        const outer = new THREE.Color('#3a5a8a');

        for (let i = 0; i < count; i++) {
            const r = Math.pow(Math.random(), 1.5) * 14;
            const branch = (Math.floor(Math.random() * 3) / 3) * Math.PI * 2;
            const spin = r * 0.9;
            const rx = (Math.pow(Math.random(), 3) * (Math.random() > 0.5 ? 1 : -1)) * 0.25 * r;
            const ry = (Math.pow(Math.random(), 4) * (Math.random() > 0.5 ? 1 : -1)) * 0.08;
            const rz = (Math.pow(Math.random(), 3) * (Math.random() > 0.5 ? 1 : -1)) * 0.25 * r;

            pos[i * 3] = Math.cos(branch + spin) * r + rx;
            pos[i * 3 + 1] = ry;
            pos[i * 3 + 2] = Math.sin(branch + spin) * r + rz;

            const c = inner.clone().lerp(outer, r / 14);
            col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
        }
        return [pos, col];
    }, []);

    const ref = useRef<THREE.Points>(null);
    useFrame(({ clock }) => {
        if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.02;
    });

    return (
        <points ref={ref}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
                <bufferAttribute attach="attributes-color" args={[colors, 3]} />
            </bufferGeometry>
            <pointsMaterial
                size={0.012}
                sizeAttenuation
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                vertexColors
                transparent
            />
        </points>
    );
}

// ------------------------------------------------------------------
// Exported composite
// ------------------------------------------------------------------
export default function OrbitalMap() {
    return (
        <group>
            <GalaxyDisc />
            <GalacticCore />
            {PLANETS.map(p => <Planet key={p.label} data={p} />)}
        </group>
    );
}
