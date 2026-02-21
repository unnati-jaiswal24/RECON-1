'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronRight, Layers, Cpu, Tag, Circle, LocateFixed } from 'lucide-react';
import Link from 'next/link';
import { PROJECTS, SCALE_AU, type Project } from '@/components/canvas/PlanetarySystem';
import { useState, useEffect, useRef, RefObject } from 'react';
import * as THREE from 'three';
import { useMouse } from '@/context/MouseContext';
import { useMission } from '@/context/MissionContext';
import { useSound, SOUNDS } from '@/context/SoundContext';
import InteractiveWrapper from './InteractiveWrapper';

interface ProjectHUDProps {
    focused: string | null;
    onSelect: (id: string | null) => void;
    planetPosRef?: RefObject<THREE.Vector3>;
}

const STATUS_COLOR: Record<Project['status'], string> = {
    ACTIVE: 'text-brand-primary',
    TRANSIT: 'text-brand-cyan',
    PENDING: 'text-brand-muted',
    ARCHIVED: 'text-brand-alert',
};

// Organize projects into Planetary Clusters (PAGE 3)
const CLUSTERS = {
    'INNER SEC': PROJECTS.slice(0, 3),
    'OUTER RIM': PROJECTS.slice(3, 5),
    'DEEP SPACE': PROJECTS.slice(5),
};

export default function ProjectHUD({ focused, onSelect, planetPosRef }: ProjectHUDProps) {
    const { setIsHovering } = useMouse();
    const { setActiveTarget } = useMission();
    const { playSound } = useSound();
    const [time, setTime] = useState('');
    const [distAU, setDistAU] = useState<string | null>(null);
    const [distKm, setDistKm] = useState<string | null>(null);
    const [approach, setApproach] = useState('4.2');
    const prevDist = useRef<number | null>(null);
    const project = PROJECTS.find(p => p.id === focused) ?? null;

    useEffect(() => {
        const tick = () => {
            const n = new Date();
            setTime(n.toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        if (!focused || !planetPosRef) {
            setDistAU(null);
            setDistKm(null);
            prevDist.current = null;
            return;
        }
        const id = setInterval(() => {
            const pos = planetPosRef.current;
            if (!pos) return;
            const sceneDist = pos.length();
            const au = sceneDist / SCALE_AU;
            const km = au * 1.496e8;
            if (prevDist.current !== null) {
                const delta = Math.abs(sceneDist - prevDist.current);
                const kmDelta = (delta / SCALE_AU) * 1.496e8;
                setApproach((kmDelta * 400 + 3.8).toFixed(1));
            }
            prevDist.current = sceneDist;
            setDistAU(au.toFixed(3));
            setDistKm(
                km >= 1e6
                    ? (km / 1e6).toFixed(2) + ' M km'
                    : km.toFixed(0) + ' km'
            );
        }, 100);
        return () => clearInterval(id);
    }, [focused, planetPosRef]);

    const handleProjectSelect = (p: Project | null) => {
        playSound(p ? SOUNDS.TARGET_ACQUIRE : SOUNDS.UI_SELECT, 0.15); // Lowered from 0.4
        onSelect(p ? p.id : null);
        if (p) {
            setActiveTarget({
                id: p.id,
                name: p.name,
                type: 'PLANET',
                classification: p.classification,
                description: p.description,
                facts: p.data.map(d => `${d.label}: ${d.value}`)
            });
        } else {
            setActiveTarget(null);
        }
    };

    return (
        <div className="absolute inset-0 z-10 pointer-events-none p-10 flex flex-col overflow-hidden">

            {/* ── Top bar ── */}
            <header className="flex items-start justify-between">
                <InteractiveWrapper intensity={4}>
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}
                        className="flex flex-col gap-6"
                    >
                        <Link
                            href="/navigate"
                            onMouseEnter={() => setIsHovering(true)}
                            onMouseLeave={() => setIsHovering(false)}
                            className="pointer-events-auto flex items-center gap-2 label-text text-brand-muted hover:text-brand-primary transition-colors w-fit group"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> GALAXY NAV
                        </Link>

                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-4">
                                <div className="w-3 h-3 rounded-full bg-brand-primary/80 animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.4)]" />
                                <h1 className="cinematic-title text-2xl">RECON-1</h1>
                                <span className="font-mono text-brand-muted text-[10px] tracking-widest border border-brand-subtle px-3 py-1 rounded-sm uppercase">PLANETARY SCAN</span>
                            </div>
                            <span className="cinematic-subtitle">Local System Analysis</span>
                        </div>

                        <div className="flex gap-12 mt-2">
                            <div className="flex flex-col">
                                <span className="label-text uppercase text-[8px]">Chrono Log</span>
                                <span className="data-text">{time.split(' ')[1]}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="label-text uppercase text-[8px]">Stellar Class</span>
                                <span className="data-text uppercase">G2V // MAIN SEQUENCE</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="label-text uppercase text-[8px]">Targets</span>
                                <span className="data-text text-brand-cyan uppercase">{PROJECTS.length} PLANETARIES</span>
                            </div>
                        </div>
                    </motion.div>
                </InteractiveWrapper>

                <InteractiveWrapper intensity={4}>
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="flex flex-col items-end gap-3 pointer-events-auto"
                        onMouseEnter={() => setIsHovering(true)}
                        onMouseLeave={() => setIsHovering(false)}
                    >
                        <div className="cinematic-title text-xl opacity-90 tracking-[0.2em] drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">
                            {time.split(' ')[0]}
                        </div>
                        <span className="label-text uppercase text-[9px]">SECTOR: PER-7 // STELLAR SYS #4412</span>
                    </motion.div>
                </InteractiveWrapper>
            </header>

            {/* ── Centre ── */}
            <div className="flex flex-1 items-center justify-between mt-12 pointer-events-auto">

                {/* Left — project index (Structured into Clusters for PAGE 3) */}
                <InteractiveWrapper intensity={6}>
                    <motion.aside
                        initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1, delay: 0.3 }}
                        className="flex flex-col gap-3 w-72 h-[500px] overflow-y-auto no-scrollbar pr-2"
                    >
                        <span className="label-text border-b border-brand-subtle pb-2 mb-4 uppercase">Project Index</span>

                        {Object.entries(CLUSTERS).map(([clusterName, clusterProjects]) => (
                            <div key={clusterName} className="flex flex-col gap-2 mb-4">
                                <span className="label-text text-[9px] text-brand-cyan/60 tracking-[0.2em] mb-1">{clusterName}</span>
                                {clusterProjects.map(p => (
                                    <button
                                        key={p.id}
                                        onClick={() => handleProjectSelect(focused === p.id ? null : p)}
                                        onMouseEnter={() => setIsHovering(true)}
                                        onMouseLeave={() => setIsHovering(false)}
                                        className={`text-left flex justify-between items-center px-4 py-3 rounded-sm transition-all group ${focused === p.id
                                            ? 'border border-brand-subtle bg-white/5 shadow-2xl scale-[1.02]'
                                            : 'hover:bg-white/5 border border-transparent hover:translate-x-1'
                                            }`}
                                    >
                                        <div className="flex flex-col gap-1">
                                            <span className="data-text text-brand-primary group-hover:text-white uppercase">{p.id}</span>
                                            <span className="font-outfit text-[10px] text-brand-muted/70 uppercase tracking-widest">{p.name}</span>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <span className={`label-text font-black uppercase ${STATUS_COLOR[p.status]}`}>{p.status}</span>
                                            {focused === p.id && <ChevronRight className="w-4 h-4 text-brand-cyan animate-pulse" />}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ))}

                        <AnimatePresence>
                            {focused && distAU && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                                    className="mt-4 aerospace-panel p-5 rounded-sm flex flex-col gap-3 overflow-hidden shadow-[0_0_30px_rgba(0,240,255,0.05)] border-brand-cyan/20 bg-brand-cyan/5"
                                >
                                    <div className="flex items-center gap-3 mb-2">
                                        <LocateFixed className="w-5 h-5 text-brand-cyan" />
                                        <span className="cinematic-subtitle text-brand-cyan uppercase">Nav Targeting</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="label-text uppercase text-[8px]">Range (AU)</span>
                                        <span className="data-text">{distAU} AU</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="label-text uppercase text-[8px]">Range (KM)</span>
                                        <span className="data-text text-brand-cyan uppercase">{distKm}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="label-text uppercase text-[8px]">Approach V</span>
                                        <span className="data-text uppercase">{approach} KM/S</span>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.aside>
                </InteractiveWrapper>

                {/* Spacer — 3D canvas */}
                <div className="flex-1" />

                {/* Right Panel (Simplified - detailed data shifted to InfoPanel) */}
                <InteractiveWrapper intensity={6}>
                    <AnimatePresence mode="wait">
                        {!project && (
                            <motion.aside
                                key="idle"
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                transition={{ duration: 0.4 }}
                                className="flex flex-col gap-4 w-80"
                            >
                                <span className="label-text border-b border-brand-subtle pb-2 mb-4 uppercase">System Scan Stability</span>
                                {[
                                    { label: 'STAR LUMINOSITY', value: '3.83 × 10²⁶ W' },
                                    { label: 'SYSTEM MASS', value: '1.99 × 10³⁰ KG' },
                                    { label: 'HABITABLE ZONE', value: '0.95 – 1.37 AU' },
                                    { label: 'ORBITAL DRIFT', value: 'STABLE // NOMINAL' },
                                ].map(r => (
                                    <div key={r.label} className="flex justify-between items-center py-1 hover:translate-x-1 transition-transform">
                                        <span className="label-text opacity-60 uppercase">{r.label}</span>
                                        <span className="data-text uppercase">{r.value}</span>
                                    </div>
                                ))}
                                <div className="mt-8 flex flex-col items-center gap-4 opacity-40 p-10 border-2 border-dashed border-brand-subtle/30 rounded-lg">
                                    <Circle className="w-6 h-6 text-brand-muted animate-pulse" />
                                    <span className="label-text text-center text-[9px] uppercase">Ready for target acquisition<br />Select planet to sync telemetry</span>
                                </div>
                            </motion.aside>
                        )}
                        {project && (
                            <motion.aside
                                key="active"
                                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                                className="flex flex-col gap-4 w-80 aerospace-panel p-6 border-brand-primary/20 bg-brand-primary/5"
                            >
                                <div className="flex justify-between items-center mb-4">
                                    <span className="label-text text-brand-primary uppercase">Sector analysis active</span>
                                    <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
                                </div>
                                <p className="label-text text-[10px] leading-relaxed opacity-70 uppercase tracking-widest text-center">
                                    Full telemetry data redirected to main information panel.
                                    Synchronizing multispectral imaging and spectroscopic samples.
                                </p>
                                <button
                                    onClick={() => handleProjectSelect(null)}
                                    className="mt-4 cinematic-subtitle text-[9px] text-brand-muted hover:text-white transition-colors uppercase text-center w-full py-2 border border-brand-subtle/30"
                                >
                                    Unlock target
                                </button>
                            </motion.aside>
                        )}
                    </AnimatePresence>
                </InteractiveWrapper>
            </div>

            {/* ── Bottom bar ── */}
            <footer className="flex justify-between items-end border-t border-brand-subtle pt-6">
                <InteractiveWrapper intensity={3}>
                    <motion.div
                        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.5 }}
                        className="flex gap-12"
                    >
                        {[
                            { l: 'PROXIMITY', v: distAU ? `${distAU} AU` : '0.400 AU' },
                            { l: 'RADIATION', v: '0.08 mSv/h' },
                            { l: 'APPROACH', v: `${approach} KM/S` },
                            { l: 'SHIELDS', v: 'NOMINAL' },
                        ].map(r => (
                            <div key={r.l} className="flex flex-col group">
                                <span className="label-text group-hover:text-brand-primary transition-colors uppercase">{r.l}</span>
                                <span className="data-text group-hover:translate-x-1 transition-transform uppercase">{r.v}</span>
                            </div>
                        ))}
                    </motion.div>
                </InteractiveWrapper>

                <InteractiveWrapper intensity={3}>
                    <div className="flex items-center gap-8 pointer-events-auto">
                        <Link
                            href="/fly"
                            onMouseEnter={() => setIsHovering(true)}
                            onMouseLeave={() => setIsHovering(false)}
                            className="flex items-center gap-3 cinematic-subtitle text-brand-cyan border-2 border-brand-cyan/30 px-6 py-2 hover:bg-brand-cyan/10 hover:border-brand-cyan transition-all font-black group uppercase"
                        >
                            FLIGHT MODE <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <div className="flex flex-col items-end">
                            <span className="label-text text-brand-muted/40 uppercase">Planetary Analysis Unit</span>
                            <span className="cinematic-subtitle text-[8px] uppercase">RECON-1 DEEP SPACE V2.3</span>
                        </div>
                    </div>
                </InteractiveWrapper>
            </footer>

        </div>
    );
}
