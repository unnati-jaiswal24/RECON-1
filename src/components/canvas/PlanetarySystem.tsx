/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import { useRef, useMemo } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';

// Approximate AU mapping: scene-radius → AU (1 AU ≈ 0.6 scene-units based on scale)
const SCALE_AU = 0.6; // scene units per AU

// ------------------------------------------------------------------
// Project data for each planet
// ------------------------------------------------------------------
export interface Project {
    id: string;
    name: string;
    classification: string;
    status: 'ACTIVE' | 'TRANSIT' | 'PENDING' | 'ARCHIVED';
    orbitRadius: number;
    speed: number;
    size: number;
    /** base hue (HSL) for procedural material */
    hue: number;
    saturation: number;
    lightness: number;
    roughness: number;
    initialAngle: number;
    tags: string[];
    description: string;
    data: { label: string; value: string }[];
}

export const PROJECTS: Project[] = [
    {
        id: 'PRJ-001',
        name: 'STELLAR CORE',
        classification: 'WEB APPLICATION',
        status: 'ACTIVE',
        orbitRadius: 2.6,
        speed: 0.22,
        size: 0.22,
        hue: 200, saturation: 35, lightness: 55,
        roughness: 0.75,
        initialAngle: 0.3,
        tags: ['NEXT.JS', 'THREE.JS', 'R3F'],
        description: 'Primary mission interface and cockpit environment.',
        data: [
            { label: 'BUILD', value: 'v2.1.0' },
            { label: 'UPTIME', value: '99.97 %' },
            { label: 'STACK', value: 'Next / R3F' },
            { label: 'DEPLOY', value: 'VERCEL' },
        ],
    },
    {
        id: 'PRJ-002',
        name: 'NEBULA ENGINE',
        classification: 'DATA VISUALISATION',
        status: 'ACTIVE',
        orbitRadius: 3.8,
        speed: 0.15,
        size: 0.18,
        hue: 30, saturation: 45, lightness: 52,
        roughness: 0.82,
        initialAngle: 1.8,
        tags: ['D3.JS', 'PYTHON', 'ML'],
        description: 'Real-time astronomical data pipeline and visualization layer.',
        data: [
            { label: 'RECORDS', value: '4.2 M' },
            { label: 'LATENCY', value: '< 40 ms' },
            { label: 'MODEL', value: 'TRANSFORMER' },
            { label: 'ENV', value: 'CLOUD / GPU' },
        ],
    },
    {
        id: 'PRJ-003',
        name: 'ORBIT STATION',
        classification: 'API PLATFORM',
        status: 'TRANSIT',
        orbitRadius: 5.2,
        speed: 0.10,
        size: 0.20,
        hue: 160, saturation: 25, lightness: 40,
        roughness: 0.88,
        initialAngle: 3.5,
        tags: ['REST', 'GRAPHQL', 'NODE'],
        description: 'Central telemetry API distributing sector data across all modules.',
        data: [
            { label: 'ENDPOINTS', value: '124' },
            { label: 'REQS/S', value: '18 K' },
            { label: 'AUTH', value: 'JWT / OAuth' },
            { label: 'STATUS', value: 'BETA' },
        ],
    },
    {
        id: 'PRJ-004',
        name: 'DEEP SIGNAL',
        classification: 'COMMS PROTOCOL',
        status: 'PENDING',
        orbitRadius: 6.8,
        speed: 0.062,
        size: 0.16,
        hue: 260, saturation: 20, lightness: 38,
        roughness: 0.90,
        initialAngle: 5.0,
        tags: ['WEBSOCKET', 'RUST', 'EMBEDDED'],
        description: 'Long-range communication subsystem for probe synchronisation.',
        data: [
            { label: 'RANGE', value: '2.4 AU' },
            { label: 'BITRATE', value: '1.2 Mbps' },
            { label: 'PROTO', value: 'DSCP-3' },
            { label: 'STATUS', value: 'TESTING' },
        ],
    },
    {
        id: 'PRJ-005',
        name: 'RECON LOG',
        classification: 'RESEARCH ARCHIVE',
        status: 'ARCHIVED',
        orbitRadius: 8.5,
        speed: 0.035,
        size: 0.14,
        hue: 0, saturation: 15, lightness: 45,
        roughness: 0.95,
        initialAngle: 2.2,
        tags: ['POSTGRES', 'SEARCH', 'DOCS'],
        description: 'Immutable mission log database and knowledge repository.',
        data: [
            { label: 'ENTRIES', value: '9,847' },
            { label: 'SIZE', value: '214 GB' },
            { label: 'ACCESS', value: 'READ-ONLY' },
            { label: 'INDEXED', value: '100 %' },
        ],
    },
];

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------
function hslToHex(h: number, s: number, l: number): string {
    const col = new THREE.Color();
    col.setHSL(h / 360, s / 100, l / 100);
    return `#${col.getHexString()}`;
}

function orbitRing(r: number, segs = 128): THREE.Vector3[] {
    return Array.from({ length: segs + 1 }, (_, i) => {
        const a = (i / segs) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
    });
}

// ------------------------------------------------------------------
// Single animated planet
// ------------------------------------------------------------------
interface PlanetProps {
    project: Project;
    focused: string | null;
    onSelect: (id: string | null) => void;
    onPositionUpdate?: (id: string, pos: THREE.Vector3) => void;
}

function Planet({ project: p, focused, onSelect, onPositionUpdate }: PlanetProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const angleRef = useRef(p.initialAngle);
    const ring = useMemo(() => orbitRing(p.orbitRadius), [p.orbitRadius]);
    const color = useMemo(() => hslToHex(p.hue, p.saturation, p.lightness), [p.hue, p.saturation, p.lightness]);
    const darkened = useMemo(() => hslToHex(p.hue, p.saturation, p.lightness * 0.35), [p.hue, p.saturation, p.lightness]);

    const isFocused = focused === p.id;

    useFrame((_, delta) => {
        if (!meshRef.current) return;
        angleRef.current += p.speed * delta * (isFocused ? 0.15 : 1);
        const a = angleRef.current;
        const pos = new THREE.Vector3(
            Math.cos(a) * p.orbitRadius,
            0,
            Math.sin(a) * p.orbitRadius,
        );
        meshRef.current.position.copy(pos);
        meshRef.current.rotation.y += delta * 0.12;
        // Report live position for distance telemetry
        if (isFocused && onPositionUpdate) onPositionUpdate(p.id, pos);
    });

    const handleClick = (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect(isFocused ? null : p.id);
    };

    return (
        <group>
            {/* Orbit ring */}
            <Line
                points={ring}
                color={isFocused ? '#7fb4cc' : '#2e4a60'}
                lineWidth={isFocused ? 0.7 : 0.3}
                transparent
                opacity={isFocused ? 0.7 : 0.35}
            />

            {/* Planet */}
            <mesh ref={meshRef} onClick={handleClick}>
                <sphereGeometry args={[p.size, 48, 48]} />
                <meshStandardMaterial
                    color={color}
                    roughness={p.roughness}
                    metalness={0.04}
                    emissive={darkened}
                    emissiveIntensity={0.12}
                />

                {/* Floating ID label */}
                <Html distanceFactor={isFocused ? 8 : 12} style={{ pointerEvents: 'none' }}>
                    <div style={{
                        fontFamily: 'var(--font-mono), monospace',
                        transform: 'translateY(16px)',
                        textAlign: 'center',
                    }}>
                        <div style={{
                            color: isFocused ? '#d4e8ff' : '#7a96b0',
                            fontSize: '8px',
                            letterSpacing: '0.22em',
                            textTransform: 'uppercase',
                        }}>
                            {p.id}
                        </div>
                        {isFocused && (
                            <div style={{
                                color: '#ffffff',
                                fontSize: '10px',
                                letterSpacing: '0.18em',
                                marginTop: 3,
                                whiteSpace: 'nowrap',
                            }}>
                                {p.name}
                            </div>
                        )}
                    </div>
                </Html>
            </mesh>
        </group>
    );
}

// ------------------------------------------------------------------
// Orbit distance scale labels (placed at the +X axis of each ring)
// ------------------------------------------------------------------
function OrbitScaleLabel({ project }: { project: Project }) {
    const au = (project.orbitRadius / SCALE_AU).toFixed(2);
    return (
        <Html
            position={[project.orbitRadius, 0, 0]}
            distanceFactor={18}
            style={{ pointerEvents: 'none' }}
        >
            <div style={{
                fontFamily: 'var(--font-mono), monospace',
                textTransform: 'uppercase',
                letterSpacing: '0.18em',
                textAlign: 'center',
                whiteSpace: 'nowrap',
            }}>
                <div style={{ color: '#4a7090', fontSize: '7px' }}>{au} AU</div>
                <div style={{
                    width: '1px',
                    height: '6px',
                    background: '#3a6080',
                    margin: '2px auto 0',
                }} />
            </div>
        </Html>
    );
}

// ------------------------------------------------------------------
// Ring structures around the central star (visual detail)
// ------------------------------------------------------------------
function StarRings() {
    const ref = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.04;
    });
    return (
        <group ref={ref}>
            {[1.0, 1.35, 1.7].map((r, i) => {
                const pts = orbitRing(r, 64);
                return (
                    <Line key={i} points={pts} color="#5a7a90" lineWidth={0.4} transparent opacity={0.3 - i * 0.08} />
                );
            })}
        </group>
    );
}

// ------------------------------------------------------------------
// Background dust lane (thin particle halo)
// ------------------------------------------------------------------
function DustHalo() {
    const count = 8000;
    const positions = useMemo(() => {
        const arr = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const r = 10 + Math.random() * 22;
            const y = (Math.random() - 0.5) * 1.2;
            arr[i * 3] = Math.cos(a) * r;
            arr[i * 3 + 1] = y;
            arr[i * 3 + 2] = Math.sin(a) * r;
        }
        return arr;
    }, []);

    return (
        <points>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            </bufferGeometry>
            <pointsMaterial
                size={0.018}
                sizeAttenuation
                color="#8aaccf"
                transparent
                opacity={0.25}
                depthWrite={false}
            />
        </points>
    );
}

// ------------------------------------------------------------------
// Exported composite
// ------------------------------------------------------------------
interface PlanetarySystemProps {
    focused: string | null;
    onSelect: (id: string | null) => void;
    onPositionUpdate?: (id: string, pos: THREE.Vector3) => void;
}

export { SCALE_AU };

export default function PlanetarySystem({ focused, onSelect, onPositionUpdate }: PlanetarySystemProps) {
    return (
        <group>
            <DustHalo />
            <StarRings />
            {PROJECTS.map(p => (
                <group key={p.id}>
                    <Planet project={p} focused={focused} onSelect={onSelect} onPositionUpdate={onPositionUpdate} />
                    <OrbitScaleLabel project={p} />
                </group>
            ))}
        </group>
    );
}
