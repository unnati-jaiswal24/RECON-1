'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Zap, Radio } from 'lucide-react';
import Link from 'next/link';
import { PROJECTS, SCALE_AU } from '@/components/canvas/PlanetarySystem';
import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useMouse } from '@/context/MouseContext';
import { useSound, SOUNDS } from '@/context/SoundContext';
import InteractiveWrapper from './InteractiveWrapper';

interface FlightHUDProps {
    hoveredId: string | null;
    selectedId: string | null;
    selectedPos: THREE.Vector3 | null;
}

export default function FlightHUD({ hoveredId, selectedId, selectedPos }: FlightHUDProps) {
    const { setIsHovering } = useMouse();
    const { playSound } = useSound();
    const [speed, setSpeed] = useState(28843.0);
    const [dist, setDist] = useState<string | null>(null);
    const [time, setTime] = useState('');
    const prevLen = useRef<number | null>(null);

    const hovered = PROJECTS.find(p => p.id === hoveredId) ?? null;
    const selected = PROJECTS.find(p => p.id === selectedId) ?? null;

    /* Clock */
    useEffect(() => {
        const id = setInterval(() => {
            setTime(new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
        }, 1000);
        setTime(new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
        return () => clearInterval(id);
    }, []);

    /* Speed fluctuation */
    useEffect(() => {
        const id = setInterval(() => {
            setSpeed(v => parseFloat((v + (Math.random() * 12 - 6)).toFixed(1)));
        }, 120);
        return () => clearInterval(id);
    }, []);

    /* Live distance to selected planet */
    useEffect(() => {
        if (!selectedPos) { setDist(null); prevLen.current = null; return; }
        const id = setInterval(() => {
            const len = selectedPos.length();
            const au = len / SCALE_AU;
            const km = au * 1.496e8;
            setDist(km >= 1e6 ? `${(km / 1e6).toFixed(2)} M km` : `${km.toFixed(0)} km`);
            prevLen.current = len;
        }, 80);
        return () => clearInterval(id);
    }, [selectedPos]);

    const activeLabel = hovered ?? selected;

    return (
        <div className="absolute inset-0 z-20 pointer-events-none select-none p-10 overflow-hidden">

            {/* ── Top-left: Mission Marker ── */}
            <InteractiveWrapper intensity={4}>
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}
                    className="flex flex-col gap-6"
                >
                    <Link
                        href="/projects"
                        onMouseEnter={() => setIsHovering(true)}
                        onMouseLeave={() => setIsHovering(false)}
                        className="pointer-events-auto flex items-center gap-2 label-text text-brand-muted hover:text-brand-primary transition-colors w-fit group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> PLANETARY SYS
                    </Link>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-brand-primary/80 animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.4)]" />
                            <h1 className="cinematic-title text-2xl">RECON-1</h1>
                            <span className="font-mono text-brand-muted text-[10px] tracking-widest border border-brand-subtle px-3 py-1 rounded-sm uppercase">FLIGHT MODE</span>
                        </div>
                        <span className="cinematic-subtitle">Manual Interstellar Navigation</span>
                    </div>

                    <div className="flex gap-12 mt-2">
                        <div className="flex flex-col">
                            <span className="label-text">CHRONO LOG</span>
                            <span className="data-text">{time.split(' ')[1]}</span>
                        </div>
                    </div>
                </motion.div>
            </InteractiveWrapper>

            {/* ── Top-right: speed + uplink ── */}
            <InteractiveWrapper intensity={4} className="absolute top-10 right-10">
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 0.2 }}
                    className="flex flex-col items-end gap-6 pointer-events-auto"
                    onMouseEnter={() => setIsHovering(true)}
                    onMouseLeave={() => setIsHovering(false)}
                >
                    <Link
                        href="/explore"
                        onClick={() => playSound(SOUNDS.NAV_TRANSITION, 0.4)}
                        className="flex items-center gap-2 cinematic-subtitle text-brand-cyan hover:text-brand-primary transition-colors mb-4 border-b border-brand-cyan/20 pb-1 group"
                    >
                        [ GOTO ] SOLAR SYSTEM <ArrowLeft className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <div className="flex flex-col items-end gap-1">
                        <span className="label-text">LINEAR VELOCITY</span>
                        <div className="flex items-baseline gap-2">
                            <span className="cinematic-title text-4xl text-brand-primary drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]">{speed.toFixed(0)}</span>
                            <span className="label-text text-brand-muted">KM/H</span>
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-3 mt-2">
                        <div className="flex items-center gap-3 text-brand-cyan">
                            <Radio className="w-4 h-4 animate-pulse" />
                            <span className="label-text">UPLINK SECURE // NOMINAL</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Zap className="w-4 h-4 text-brand-muted" />
                            <span className="label-text">DRIVE: STANDBY</span>
                        </div>
                    </div>
                </motion.div>
            </InteractiveWrapper>

            {/* ── Centre: targeting reticle ── */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <motion.div
                    animate={{
                        scale: activeLabel ? 1.3 : 1,
                    }}
                    transition={{ duration: 0.5 }}
                >
                    <svg
                        width="160" height="160"
                        viewBox="0 0 120 120"
                        className="opacity-70"
                        style={{ filter: activeLabel ? 'drop-shadow(0 0 12px rgba(160,200,240,0.8))' : 'none', transition: 'filter 0.3s' }}
                    >
                        {/* Corner brackets */}
                        {[
                            [10, 10, 'M10,25 L10,10 L25,10'],
                            [110, 10, 'M110,25 L110,10 L95,10'],
                            [10, 110, 'M10,95 L10,110 L25,110'],
                            [110, 110, 'M110,95 L110,110 L95,110'],
                        ].map(([, , d], i) => (
                            <path key={i} d={d as string} stroke={activeLabel ? '#00f0ff' : '#5a8aaa'} strokeWidth="1.5" fill="none" />
                        ))}

                        {/* Centre cross */}
                        <line x1="60" y1="50" x2="60" y2="56" stroke={activeLabel ? '#00f0ff' : '#4a8aaa'} strokeWidth="1.2" />
                        <line x1="60" y1="64" x2="60" y2="70" stroke={activeLabel ? '#00f0ff' : '#4a8aaa'} strokeWidth="1.2" />
                        <line x1="50" y1="60" x2="56" y2="60" stroke={activeLabel ? '#00f0ff' : '#4a8aaa'} strokeWidth="1.2" />
                        <line x1="64" y1="60" x2="70" y2="60" stroke={activeLabel ? '#00f0ff' : '#4a8aaa'} strokeWidth="1.2" />

                        {/* Selection ring */}
                        {activeLabel && (
                            <motion.circle
                                cx="60" cy="60" r="28"
                                stroke="#00f0ff" strokeWidth="1" fill="none"
                                strokeDasharray="6 8"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                                style={{ transformOrigin: 'center' }}
                            />
                        )}
                    </svg>
                </motion.div>

                {/* Planet name tag below reticle */}
                <AnimatePresence>
                    {activeLabel && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.9 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            className="absolute flex flex-col items-center gap-2"
                            style={{ top: 'calc(50% + 100px)' }}
                        >
                            <span className="cinematic-title text-2xl text-brand-primary tracking-[0.3em] font-black drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]">{activeLabel.name}</span>
                            <div className="flex items-center gap-4 bg-brand-primary/10 px-6 py-1 border border-brand-primary/20 backdrop-blur-md rounded-full">
                                <span className="label-text text-brand-primary/70">{activeLabel.id}</span>
                                <div className="w-1 h-1 rounded-full bg-brand-primary/40" />
                                <span className="label-text tracking-[0.2em]">{activeLabel.classification}</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ── Bottom-left: proximity radar ── */}
            <InteractiveWrapper intensity={6} className="absolute bottom-10 left-10">
                <motion.div
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.4 }}
                    className="flex flex-col gap-3 group"
                >
                    <span className="label-text border-b border-brand-subtle pb-2 mb-2 w-48 font-black group-hover:text-brand-primary transition-colors">PROXIMITY RADAR</span>
                    {PROJECTS.map((p, i) => {
                        const isActive = p.id === selectedId || p.id === hoveredId;
                        return (
                            <div key={p.id} className={`flex items-center gap-4 transition-all duration-300 ${isActive ? 'opacity-100 translate-x-2' : 'opacity-30 group-hover:opacity-50'}`} style={{ transitionDelay: `${i * 50}ms` }}>
                                <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-brand-cyan shadow-[0_0_8px_#00f0ff]' : 'bg-brand-muted'}`} />
                                <span className="data-text text-[11px]">{p.id}</span>
                                <span className="font-outfit text-[10px] text-brand-muted uppercase tracking-widest">{p.name}</span>
                            </div>
                        );
                    })}
                </motion.div>
            </InteractiveWrapper>

            {/* ── Bottom-right: telemetry ── */}
            <InteractiveWrapper intensity={6} className="absolute bottom-10 right-10">
                <AnimatePresence>
                    {selected && (
                        <motion.div
                            key={selected.id}
                            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.4 }}
                            className="flex flex-col gap-6 w-80 aerospace-panel p-6 shadow-2xl border-brand-cyan/20 group hover:shadow-[0_0_30px_rgba(0,240,255,0.05)] transition-all"
                        >
                            <div className="flex items-center gap-3 border-b border-brand-subtle pb-4">
                                <div className="w-3 h-3 rounded-full bg-brand-cyan animate-pulse shadow-[0_0_10px_#00f0ff]" />
                                <span className="cinematic-subtitle text-brand-cyan font-black">TARGET LOCKED</span>
                            </div>

                            <div className="flex flex-col gap-1">
                                <span className="label-text text-brand-muted">{selected.id}</span>
                                <h2 className="cinematic-title text-xl text-brand-primary group-hover:translate-x-1 transition-transform">{selected.name}</h2>
                                <span className="label-text tracking-[0.2em]">{selected.classification}</span>
                            </div>

                            <div className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-brand-subtle/30 pt-4">
                                <div className="flex flex-col group-hover:translate-x-1 transition-transform">
                                    <span className="label-text">RANGE</span>
                                    <span className="data-text text-brand-cyan">{dist?.toUpperCase() ?? 'CALCULATING'}</span>
                                </div>
                                <div className="flex flex-col items-end group-hover:-translate-x-1 transition-transform">
                                    <span className="label-text">ORBIT</span>
                                    <span className="data-text">{(selected.orbitRadius / SCALE_AU).toFixed(2)} AU</span>
                                </div>
                                <div className="flex flex-col group-hover:translate-x-1 transition-transform delay-75">
                                    <span className="label-text">PROJECT STATUS</span>
                                    <span className="data-text">{selected.status}</span>
                                </div>
                                <div className="flex flex-col items-end group-hover:-translate-x-1 transition-transform delay-75">
                                    <span className="label-text">ENVIRONMENT</span>
                                    <span className="data-text">{selected.tags[0]}</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </InteractiveWrapper>

            {/* ── Bottom centre: status bar ── */}
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.6 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
            >
                <div className="flex items-center gap-12 border-x border-brand-subtle px-12">
                    {[
                        { l: 'SHIELDS', v: 'NOMINAL' },
                        { l: 'RADIATION', v: '0.08 mSv' },
                        { l: 'HULL INTEGRITY', v: '100 %' },
                    ].map(r => (
                        <div key={r.l} className="flex flex-col items-center hover:scale-110 transition-transform cursor-default">
                            <span className="label-text text-[9px] opacity-60">{r.l}</span>
                            <span className="data-text font-black">{r.v}</span>
                        </div>
                    ))}
                </div>
                <div className="flex flex-col items-center mt-2">
                    <span className="label-text text-brand-muted/40 uppercase tracking-[0.5em]">FLIGHT SYSTEMS MASTER UNIT</span>
                    <span className="cinematic-subtitle text-[8px] text-brand-muted/60">RECON-1 DEEP SPACE V1.9</span>
                </div>
            </motion.div>

        </div>
    );
}
