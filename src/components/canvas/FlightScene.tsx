/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import { useRef, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { Stars, Environment, Line } from '@react-three/drei';
import * as THREE from 'three';
import { PROJECTS, SCALE_AU, type Project } from '@/components/canvas/PlanetarySystem';

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------
interface FlightState {
    hoveredId: string | null;
    selectedId: string | null;
    planetPos: THREE.Vector3 | null;
}

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------
function orbitRing(r: number, segs = 128): THREE.Vector3[] {
    return Array.from({ length: segs + 1 }, (_, i) => {
        const a = (i / segs) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
    });
}

function hsl(h: number, s: number, l: number) {
    const c = new THREE.Color(); c.setHSL(h / 360, s / 100, l / 100);
    return `#${c.getHexString()}`;
}

// ------------------------------------------------------------------
// Smoothly drifting camera rig (cockpit sway)
// ------------------------------------------------------------------
function CameraRig() {
    const { camera } = useThree();
    const base = useRef(new THREE.Vector3(0, 5, 13));

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime();
        // Breathing / slow drift on all three axes
        camera.position.x = base.current.x + Math.sin(t * 0.18) * 0.22;
        camera.position.y = base.current.y + Math.sin(t * 0.12) * 0.14 + Math.cos(t * 0.07) * 0.08;
        camera.position.z = base.current.z + Math.cos(t * 0.10) * 0.18;
        camera.lookAt(Math.sin(t * 0.08) * 0.3, 0, 0);
    });
    return null;
}

// ------------------------------------------------------------------
// Individual orbiting planet (hover-aware)
// ------------------------------------------------------------------
interface FlyPlanetProps {
    project: Project;
    state: FlightState;
    onHover: (id: string | null) => void;
    onSelect: (id: string | null, pos: THREE.Vector3) => void;
}

function FlyPlanet({ project: p, state, onHover, onSelect }: FlyPlanetProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const angleRef = useRef(p.initialAngle);
    const ring = useMemo(() => orbitRing(p.orbitRadius), [p.orbitRadius]);
    const color = useMemo(() => hsl(p.hue, p.saturation, p.lightness), [p.hue, p.saturation, p.lightness]);
    const emissive = useMemo(() => hsl(p.hue, p.saturation, p.lightness * 0.3), [p.hue, p.saturation, p.lightness]);

    const isHovered = state.hoveredId === p.id;
    const isSelected = state.selectedId === p.id;
    const isActive = isHovered || isSelected;

    useFrame((_, dt) => {
        if (!meshRef.current) return;
        angleRef.current += p.speed * dt * (isSelected ? 0.10 : 1);
        const a = angleRef.current;
        const pos = new THREE.Vector3(
            Math.cos(a) * p.orbitRadius, 0, Math.sin(a) * p.orbitRadius,
        );
        meshRef.current.position.copy(pos);
        meshRef.current.rotation.y += dt * 0.1;

        // Push live position up if selected
        if (isSelected) {
            state.planetPos?.copy(pos);
        }
    });

    const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(p.id);
        document.body.style.cursor = 'crosshair';
    };
    const handlePointerOut = () => {
        onHover(null);
        document.body.style.cursor = 'default';
    };
    const handleClick = (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        const pos = meshRef.current?.position.clone() ?? new THREE.Vector3();
        onSelect(isSelected ? null : p.id, pos);
    };

    return (
        <group>
            {/* Orbit ring */}
            <Line
                points={ring}
                color={isActive ? '#5a9abf' : '#1e3a50'}
                lineWidth={isSelected ? 0.8 : 0.28}
                transparent
                opacity={isActive ? 0.65 : 0.28}
            />

            {/* Hover / selection ring (thin torus around planet) */}
            {isActive && (
                <mesh position={meshRef.current?.position ?? new THREE.Vector3()}>
                    <torusGeometry args={[p.size * 1.7, 0.012, 12, 64]} />
                    <meshBasicMaterial color={isSelected ? '#a0ccee' : '#6a9abc'} transparent opacity={0.7} />
                </mesh>
            )}

            {/* Planet */}
            <mesh
                ref={meshRef}
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
                onClick={handleClick}
            >
                <sphereGeometry args={[p.size, 48, 48]} />
                <meshStandardMaterial
                    color={color}
                    roughness={p.roughness}
                    metalness={0.04}
                    emissive={emissive}
                    emissiveIntensity={isActive ? 0.22 : 0.08}
                />
            </mesh>
        </group>
    );
}

// ------------------------------------------------------------------
// Dust halo
// ------------------------------------------------------------------
function DustHalo() {
    const count = 12000;
    const positions = useMemo(() => {
        const arr = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const r = 10 + Math.random() * 28;
            arr[i * 3] = Math.cos(a) * r;
            arr[i * 3 + 1] = (Math.random() - 0.5) * 1.4;
            arr[i * 3 + 2] = Math.sin(a) * r;
        }
        return arr;
    }, []);
    const ref = useRef<THREE.Points>(null);
    useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.008; });
    return (
        <points ref={ref}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            </bufferGeometry>
            <pointsMaterial size={0.016} sizeAttenuation color="#8aaccf" transparent opacity={0.22} depthWrite={false} />
        </points>
    );
}

// ------------------------------------------------------------------
// Inner scene (needs canvas context)
// ------------------------------------------------------------------
interface InnerProps {
    state: FlightState;
    onHover: (id: string | null) => void;
    onSelect: (id: string | null, pos: THREE.Vector3) => void;
}

function InnerScene({ state, onHover, onSelect }: InnerProps) {
    return (
        <>
            <CameraRig />
            {/* Star */}
            <pointLight position={[0, 0, 0]} intensity={7} color="#fff4d8" distance={45} decay={1.8} />
            <directionalLight position={[-12, 5, -12]} intensity={0.10} color="#a0c4e0" />
            <ambientLight intensity={0.025} />

            {/* Central star mesh */}
            <mesh>
                <sphereGeometry args={[0.62, 48, 48]} />
                <meshStandardMaterial color="#fff4c8" emissive="#ffe8a0" emissiveIntensity={3.2} roughness={1} />
            </mesh>

            <Stars radius={200} depth={70} count={11000} factor={3} saturation={0} fade speed={0.2} />
            <DustHalo />

            {PROJECTS.map(p => (
                <FlyPlanet key={p.id} project={p} state={state} onHover={onHover} onSelect={onSelect} />
            ))}

            <Environment preset="city" background={false} environmentIntensity={0.03} />
        </>
    );
}

// ------------------------------------------------------------------
// Exported canvas wrapper
// ------------------------------------------------------------------
export interface FlightSceneHandles {
    planetPosRef: React.MutableRefObject<THREE.Vector3>;
}

interface FlightSceneProps {
    state: FlightState;
    onHover: (id: string | null) => void;
    onSelect: (id: string | null, pos: THREE.Vector3) => void;
}

export default function FlightScene({ state, onHover, onSelect }: FlightSceneProps) {
    const handleMissedClick = useCallback(() => {
        onSelect(null, new THREE.Vector3());
    }, [onSelect]);

    return (
        <div className="absolute inset-0 w-full h-full z-0">
            <Canvas
                camera={{ position: [0, 5, 13], fov: 55 }}
                onPointerMissed={handleMissedClick}
            >
                <InnerScene state={state} onHover={onHover} onSelect={onSelect} />
            </Canvas>
        </div>
    );
}

export { SCALE_AU };
