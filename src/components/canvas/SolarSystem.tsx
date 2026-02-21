'use client';

import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars, Environment, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useMission, MissionTarget } from '@/context/MissionContext';
import { useSound, SOUNDS } from '@/context/SoundContext';

const TEXTURE_URLS = {
    Mercury: 'https://raw.githubusercontent.com/SoumyaEXE/3d-Solar-System-ThreeJS/main/public/textures/mercury.jpg',
    Venus: 'https://raw.githubusercontent.com/SoumyaEXE/3d-Solar-System-ThreeJS/main/public/textures/venus.jpg',
    Earth: 'https://raw.githubusercontent.com/SoumyaEXE/3d-Solar-System-ThreeJS/main/public/textures/earth.jpg',
    Mars: 'https://raw.githubusercontent.com/SoumyaEXE/3d-Solar-System-ThreeJS/main/public/textures/mars.jpg',
    Jupiter: 'https://raw.githubusercontent.com/SoumyaEXE/3d-Solar-System-ThreeJS/main/public/textures/jupiter.jpg',
    Saturn: 'https://raw.githubusercontent.com/SoumyaEXE/3d-Solar-System-ThreeJS/main/public/textures/saturn.jpg',
    SaturnRings: 'https://raw.githubusercontent.com/SoumyaEXE/3d-Solar-System-ThreeJS/main/public/textures/saturn_ring.png',
    Uranus: 'https://raw.githubusercontent.com/SoumyaEXE/3d-Solar-System-ThreeJS/main/public/textures/uranus.jpg',
    Neptune: 'https://raw.githubusercontent.com/SoumyaEXE/3d-Solar-System-ThreeJS/main/public/textures/neptune.jpg',
    Sun: 'https://raw.githubusercontent.com/SoumyaEXE/3d-Solar-System-ThreeJS/main/public/textures/sun.jpg',
};

export const SOLAR_SYSTEM = [
    { name: 'Mercury', radius: 0.1, orbit: 4, speed: 0.8, color: '#A5A5A5', metalness: 0.1, roughness: 0.8, distance: '57.9M KM', texture: TEXTURE_URLS.Mercury, type: 'Terrestrial Planet' },
    { name: 'Venus', radius: 0.25, orbit: 6, speed: 0.6, color: '#E3BB76', metalness: 0.0, roughness: 1.0, distance: '108.2M KM', texture: TEXTURE_URLS.Venus, type: 'Terrestrial Planet' },
    { name: 'Earth', radius: 0.26, orbit: 9, speed: 0.45, color: '#2233FF', metalness: 0.2, roughness: 0.6, hasAtmosphere: true, distance: '149.6M KM', texture: TEXTURE_URLS.Earth, type: 'Terrestrial Planet' },
    { name: 'Mars', radius: 0.14, orbit: 12, speed: 0.35, color: '#E27B58', metalness: 0.0, roughness: 1.0, distance: '227.9M KM', texture: TEXTURE_URLS.Mars, type: 'Terrestrial Planet' },
    { name: 'Jupiter', radius: 1.8, orbit: 22, speed: 0.2, color: '#D39C7E', metalness: 0.0, roughness: 0.7, distance: '778.5M KM', texture: TEXTURE_URLS.Jupiter, type: 'Gas Giant' },
    { name: 'Saturn', radius: 1.5, orbit: 32, speed: 0.15, color: '#C5AB6E', metalness: 0.0, roughness: 0.9, hasRings: true, distance: '1.4B KM', texture: TEXTURE_URLS.Saturn, type: 'Gas Giant' },
    { name: 'Uranus', radius: 0.7, orbit: 42, speed: 0.1, color: '#BBE1E4', metalness: 0.0, roughness: 0.8, distance: '2.8B KM', texture: TEXTURE_URLS.Uranus, type: 'Ice Giant' },
    { name: 'Neptune', radius: 0.68, orbit: 50, speed: 0.08, color: '#6081FF', metalness: 0.0, roughness: 0.8, distance: '4.5B KM', texture: TEXTURE_URLS.Neptune, type: 'Ice Giant' },
];

function SaturnRings({ planetRadius, opacity = 1 }: { planetRadius: number, opacity?: number }) {
    const innerRadius = planetRadius * 1.4;
    const outerRadius = planetRadius * 2.4;
    const texture = useTexture(TEXTURE_URLS.SaturnRings);
    return (
        <mesh rotation={[-Math.PI / 2.2, 0, 0]}>
            <ringGeometry args={[innerRadius, outerRadius, 128]} />
            <meshStandardMaterial map={texture} transparent opacity={0.6 * opacity} side={THREE.DoubleSide} metalness={0.0} roughness={1.0} />
        </mesh>
    );
}

function EarthAtmosphere({ radius, opacity = 1 }: { radius: number, opacity?: number }) {
    return (
        <mesh>
            <sphereGeometry args={[radius * 1.05, 32, 32]} />
            <meshBasicMaterial color="#4B9AFF" transparent opacity={0.15 * opacity} side={THREE.BackSide} />
        </mesh>
    );
}

function OrbitPath({ radius, opacity = 1 }: { radius: number, opacity?: number }) {
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius - 0.015, radius + 0.015, 128]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.08 * opacity} side={THREE.DoubleSide} />
        </mesh>
    );
}

function HolographicSelector({ radius, color }: { radius: number, color: string }) {
    const ref = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.rotation.z = clock.getElapsedTime() * 0.5;
            ref.current.rotation.y = clock.getElapsedTime() * 0.2;
        }
    });
    return (
        <group ref={ref}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[radius * 1.2, radius * 1.22, 64]} />
                <meshBasicMaterial color={color} transparent opacity={0.4} side={THREE.DoubleSide} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
                <ringGeometry args={[radius * 1.25, radius * 1.27, 64]} />
                <meshBasicMaterial color={color} transparent opacity={0.2} side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
}

function Planet({
    data,
    onAim,
    opacity = 1,
    isSelected = false,
    onSelect,
    onReportPosition
}: {
    data: typeof SOLAR_SYSTEM[0] & { texture: string },
    onAim: (name: string | null) => void,
    opacity?: number,
    isSelected?: boolean,
    onSelect: (name: string) => void,
    onReportPosition: (pos: THREE.Vector3) => void
}) {
    const meshRef = useRef<THREE.Mesh>(null);
    const groupRef = useRef<THREE.Group>(null);
    const [hovered, setHovered] = useState(false);
    const { playSound } = useSound();
    const texture = useTexture(data.texture);
    const initialAngle = useMemo(() => Math.random() * Math.PI * 2, []);

    useFrame(({ clock, camera }) => {
        if (!groupRef.current) return;
        const t = clock.getElapsedTime() * data.speed * 0.03;
        const angle = initialAngle + t;
        groupRef.current.position.set(Math.cos(angle) * data.orbit, 0, Math.sin(angle) * data.orbit);
        if (meshRef.current) {
            meshRef.current.rotation.y += 0.003;
            const worldPos = new THREE.Vector3();
            meshRef.current.getWorldPosition(worldPos);
            if (isSelected) onReportPosition(worldPos);
            if (opacity > 0.5) {
                const directionToPlanet = worldPos.clone().sub(camera.position).normalize();
                const cameraDirection = new THREE.Vector3();
                camera.getWorldDirection(cameraDirection);
                const dot = cameraDirection.dot(directionToPlanet);
                if (dot > 0.9995 && worldPos.distanceTo(camera.position) < 50) onAim(data.name.toUpperCase());
            }
        }
    });

    return (
        <group ref={groupRef}>
            <mesh
                ref={meshRef}
                onPointerOver={() => { setHovered(true); playSound(SOUNDS.UI_SELECT, 0.1); }}
                onPointerOut={() => setHovered(false)}
                onClick={(e) => { e.stopPropagation(); onSelect(data.name); }}
            >
                <sphereGeometry args={[data.radius, 64, 64]} />
                <meshStandardMaterial
                    map={texture}
                    roughness={data.roughness}
                    metalness={data.metalness}
                    emissive={hovered || isSelected ? data.color : "#000000"}
                    emissiveIntensity={hovered ? 0.3 : isSelected ? 0.15 : 0}
                    transparent
                    opacity={opacity}
                />
                {data.hasRings && <SaturnRings planetRadius={data.radius} opacity={opacity} />}
                {data.hasAtmosphere && <EarthAtmosphere radius={data.radius} opacity={opacity} />}
            </mesh>
            {(hovered || isSelected) && <HolographicSelector radius={data.radius} color={data.color} />}
        </group>
    );
}

function Sun({ opacity = 1 }: { opacity?: number }) {
    const ref = useRef<THREE.Mesh>(null);
    const texture = useTexture(TEXTURE_URLS.Sun);
    useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.02; });
    return (
        <group>
            <pointLight intensity={25 * opacity} distance={150} decay={1.5} color="#FFFAEA" castShadow />
            <mesh ref={ref}>
                <sphereGeometry args={[2, 64, 64]} />
                <meshBasicMaterial map={texture} color="#FFF5B1" transparent opacity={opacity} />
            </mesh>
            <mesh scale={[1.2, 1.2, 1.2]}>
                <sphereGeometry args={[2, 64, 64]} />
                <meshBasicMaterial color="#FFCC33" transparent opacity={0.15 * opacity} />
            </mesh>
        </group>
    );
}

function SpaceDust({ count = 500 }: { count?: number }) {
    const meshRef = useRef<THREE.Points>(null);
    const [positions] = useMemo(() => {
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 100;
            pos[i * 3 + 1] = (Math.random() - 0.5) * 60;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 100;
        }
        return [pos];
    }, [count]);
    useFrame((state) => {
        if (!meshRef.current) return;
        meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.01;
        meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.005;
    });
    return (
        <points ref={meshRef}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} args={[positions, 3]} />
            </bufferGeometry>
            <pointsMaterial size={0.02} color="#ffffff" transparent opacity={0.2} depthWrite={false} />
        </points>
    );
}

function CameraRig({ targetPos, approachLevel }: { targetPos: THREE.Vector3 | null, approachLevel: number }) {
    const { camera, mouse } = useThree();
    const basePos = useMemo(() => new THREE.Vector3(0, 5, 18), []);
    const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        const driftX = Math.sin(t * 0.1) * 0.15 + (1 - approachLevel) * Math.cos(t * 0.4) * 0.05;
        const driftY = Math.cos(t * 0.12) * 0.1 + (1 - approachLevel) * Math.sin(t * 0.3) * 0.03;
        const driftZ = Math.sin(t * 0.08) * 0.08;
        const idealCamPos = new THREE.Vector3().copy(basePos);
        const lookTarget = new THREE.Vector3(0, 0, 0);
        if (targetPos && approachLevel > 0) {
            const approachOffset = new THREE.Vector3(0, 1, 4).multiplyScalar(1.0);
            const planetApproachPos = targetPos.clone().add(approachOffset);
            idealCamPos.lerp(planetApproachPos, approachLevel);
            lookTarget.lerp(targetPos, approachLevel);
        }
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, idealCamPos.x + driftX, 0.05);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, idealCamPos.y + driftY, 0.05);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, idealCamPos.z + driftZ, 0.05);
        const lookX = mouse.x * (2.0 * (1 - approachLevel * 0.5));
        const lookY = mouse.y * (1.2 * (1 - approachLevel * 0.5));
        const finalLookAt = lookTarget.clone().add(new THREE.Vector3(lookX, lookY, 0));
        targetLookAt.current.lerp(finalLookAt, 0.06);
        camera.lookAt(targetLookAt.current);
        camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, mouse.x * -0.02 * (1 - approachLevel * 0.8), 0.04);
    });
    return null;
}

export default function SolarSystem({ onAim, progress = 1 }: { onAim: (name: string | null) => void, progress?: number }) {
    const { activeTarget, setActiveTarget } = useMission();
    const { playSound, setVolume } = useSound();
    const [targetWorldPos, setTargetWorldPos] = useState<THREE.Vector3 | null>(null);
    const [approachLevel, setApproachLevel] = useState(0);

    const selectedPlanetName = activeTarget?.type === 'PLANET' ? activeTarget.name : null;

    useFrame((state, delta) => {
        const targetApproach = selectedPlanetName ? 1 : 0;
        const nextLevel = THREE.MathUtils.lerp(approachLevel, targetApproach, 0.03);
        setApproachLevel(nextLevel);

        // Contextual Audio Shift
        // Increase bass and focus swell as we approach a planet
        setVolume(SOUNDS.ZOOM_BASS, nextLevel * 0.4);
        setVolume(SOUNDS.FOCUS_SWELL, nextLevel * 0.3);
    });

    const handleSelect = (name: string) => {
        if (selectedPlanetName === name) {
            setActiveTarget(null);
            onAim(null);
        } else {
            const p = SOLAR_SYSTEM.find(p => p.name === name);
            if (p) {
                setActiveTarget({
                    id: p.name.toUpperCase(),
                    name: p.name,
                    type: 'PLANET',
                    classification: (p as any).type || 'Celestial Body',
                    description: `Deep space reconnaissance of ${p.name}. Analyzing gravitational anomalies and atmospheric composition.`,
                    facts: [
                        `Orbit: ${p.distance}`,
                        `Status: Nominal`,
                        `Telemetry: Verified`
                    ]
                });
                onAim(name.toUpperCase());
                playSound(SOUNDS.TARGET_ACQUIRE, 0.2);
            }
        }
    };

    const sunOpacity = Math.min(1, Math.max(0, (progress - 0.1) / 0.3));
    const orbitOpacity = Math.min(1, Math.max(0, (progress - 0.4) / 0.4)) * (1 - approachLevel * 0.9);
    const planetOpacity = Math.min(1, Math.max(0, (progress - 0.7) / 0.3));

    useEffect(() => {
        if (!activeTarget) setTargetWorldPos(null);
    }, [activeTarget]);

    return (
        <>
            <CameraRig targetPos={targetWorldPos} approachLevel={approachLevel} />
            <ambientLight intensity={0.02 * sunOpacity} />
            <Sun opacity={sunOpacity} />
            <SpaceDust />
            {SOLAR_SYSTEM.map((planet) => (
                <group key={planet.name}>
                    <OrbitPath radius={planet.orbit} opacity={orbitOpacity} />
                    <Planet
                        data={planet as any}
                        onAim={onAim}
                        opacity={planetOpacity}
                        isSelected={selectedPlanetName === planet.name}
                        onSelect={handleSelect}
                        onReportPosition={(pos) => {
                            if (selectedPlanetName === planet.name) {
                                setTargetWorldPos(pos.clone());
                            }
                        }}
                    />
                </group>
            ))}
            <Stars radius={200} depth={100} count={10000} factor={4} saturation={0} fade speed={0.5} />
            <Environment preset="night" environmentIntensity={0.05 * sunOpacity} />
        </>
    );
}
