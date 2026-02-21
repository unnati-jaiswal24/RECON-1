'use client';

import { motion } from 'framer-motion';
import { Activity, Radio, Cpu, Satellite, Disc, Crosshair, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { SOLAR_SYSTEM } from '../canvas/SolarSystem';
import { useMouse } from '@/context/MouseContext';
import { useMission } from '@/context/MissionContext';
import { useSound, SOUNDS } from '@/context/SoundContext';
import InteractiveWrapper from './InteractiveWrapper';
import SearchBar from './SearchBar';

export default function Overlay({ aimedAt }: { aimedAt: string | null }) {
    const { setIsHovering } = useMouse();
    const { setActiveTarget, activeTarget } = useMission();
    const { playSound } = useSound();
    const [time, setTime] = useState('');
    const [telemetry, setTelemetry] = useState({
        velocity: 28430,
        temp: -270.4,
        power: 99.8,
    });

    const planetData = aimedAt ? SOLAR_SYSTEM.find(p => p.name.toUpperCase() === aimedAt) : null;

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            setTime(now.toISOString().split('T')[1].substring(0, 11) + ' UTC');
        };
        updateTime();

        const interval = setInterval(() => {
            updateTime();
            setTelemetry(prev => ({
                ...prev,
                velocity: 28430 + (Math.random() * 10 - 5),
                temp: -270.4 + (Math.random() * 0.2 - 0.1),
                power: Math.min(100, Math.max(98, prev.power + (Math.random() * 0.2 - 0.1))),
            }));
        }, 100);

        // Soft AI Narrator Welcome on first interaction
        const triggerWelcome = () => {
            playSound('NARRATOR_WELCOM', 0.5);
            window.removeEventListener('click', triggerWelcome);
        };
        window.addEventListener('click', triggerWelcome);

        return () => {
            clearInterval(interval);
            window.removeEventListener('click', triggerWelcome);
        };
    }, [playSound]);

    // Sync aimedAt (from hover/auto-scan) to MissionContext if no manual target is active
    useEffect(() => {
        if (aimedAt && (!activeTarget || activeTarget.type === 'PLANET')) {
            const data = SOLAR_SYSTEM.find(p => p.name.toUpperCase() === aimedAt);
            if (data) {
                // We don't force open the info panel for auto-scans unless requested, 
                // but we keep setActiveTarget for unified state.
                // However, the prompt says "When a user clicks a planet: A clean information panel appears".
                // So auto-scan shouldn't necessarily open the panel, but it's part of the visual HUD.
            }
        }
    }, [aimedAt, activeTarget]);

    return (
        <div className="absolute inset-0 z-10 pointer-events-none p-10 flex flex-col justify-between overflow-hidden">
            {/* Top HUD: Mission Status, Search & Time */}
            <header className="flex justify-between items-start w-full relative z-50">
                <InteractiveWrapper intensity={5}>
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 1.5, delay: 0.2 }}
                        className="flex flex-col gap-6 max-w-sm pointer-events-auto"
                        onMouseEnter={() => setIsHovering(true)}
                        onMouseLeave={() => setIsHovering(false)}
                    >
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-4">
                                <div className="w-3 h-3 rounded-full bg-brand-primary animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                                <h1 className="cinematic-title text-2xl">RECON-1</h1>
                                <span className="font-mono text-brand-muted text-[10px] tracking-widest border border-brand-subtle px-3 py-1 rounded-sm uppercase">ACTIVE // MISSION</span>
                            </div>
                            <span className="cinematic-subtitle">Solar System Exploration</span>
                        </div>

                        <div className="flex gap-12 mt-2">
                            <div className="flex flex-col">
                                <span className="label-text">SYSTEM CORE</span>
                                <span className="data-text text-brand-primary uppercase">STABLE // NOMINAL</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="label-text">UPLINK STATUS</span>
                                <span className="data-text text-brand-cyan flex items-center gap-2 uppercase">
                                    SECURE <Radio className="w-4 h-4" />
                                </span>
                            </div>
                        </div>
                    </motion.div>
                </InteractiveWrapper>

                {/* Search Navigation Bar (PAGE 6) */}
                <div className="absolute left-1/2 -translate-x-1/2 top-0">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.4 }}
                    >
                        <SearchBar />
                    </motion.div>
                </div>

                <InteractiveWrapper intensity={5}>
                    <motion.div
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 1.5, delay: 0.3 }}
                        className="text-right flex flex-col items-end gap-2 pointer-events-auto"
                        onMouseEnter={() => setIsHovering(true)}
                        onMouseLeave={() => setIsHovering(false)}
                    >
                        <div className="cinematic-title text-xl opacity-90 drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
                            {time}
                        </div>
                        <span className="label-text">ELAPSED: T+ 14:02:45:11</span>

                        <div className="mt-6 flex gap-1.5">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className={`w-10 h-1.5 ${i < 7 ? 'bg-brand-muted shadow-[0_0_5px_rgba(150,150,150,0.3)]' : 'bg-brand-dark border border-brand-muted'} transition-all duration-300`} />
                            ))}
                        </div>
                        <span className="label-text mt-1 text-brand-muted/50 uppercase">DATA LINK STRENGTH // HIGHBAND</span>
                    </motion.div>
                </InteractiveWrapper>
            </header>

            {/* Middle Reticle (Minimalist) */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-20 flex flex-col items-center justify-center gap-2">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
                >
                    <Crosshair className="w-32 h-32 stroke-[0.5] text-brand-primary" />
                </motion.div>
                <div className="flex justify-between w-[400px] border-t border-brand-subtle pt-2 mt-6">
                    <span className="label-text">SOLAR.HORIZON</span>
                    <span className="label-text">HELIOS.VECT</span>
                </div>
            </div>

            {/* Left side: Telemetry & Nav */}
            <InteractiveWrapper intensity={8} className="absolute left-10 top-1/2 -translate-y-1/2">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.2, delay: 0.5 }}
                    className="flex flex-col gap-8 pointer-events-auto w-[280px] p-6 rounded-lg border border-transparent hover:border-brand-subtle/30 hover:bg-brand-primary/5 transition-all duration-500 group"
                    onMouseEnter={() => setIsHovering(true)}
                    onMouseLeave={() => setIsHovering(false)}
                >
                    <div className="flex flex-col gap-3">
                        <span className="label-text border-b border-brand-subtle pb-2 mb-2 group-hover:text-brand-primary transition-colors uppercase">Flight Dynamics</span>
                        <div className="flex justify-between items-center group-hover:translate-x-1 transition-transform duration-500">
                            <span className="label-text">VELOCITY</span>
                            <span className="data-text">{telemetry.velocity.toFixed(1)} KM/H</span>
                        </div>
                        <div className="flex justify-between items-center text-brand-cyan group-hover:translate-x-1 transition-transform duration-500 delay-75">
                            <span className="label-text opacity-100">VECTOR</span>
                            <span className="data-text">045.2.11</span>
                        </div>
                        <div className="flex justify-between items-center group-hover:translate-x-1 transition-transform duration-500 delay-150">
                            <span className="label-text">ATTITUDE</span>
                            <span className="data-text">-2.4° / +0.8°</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-4">
                        <span className="label-text border-b border-brand-subtle pb-2 mb-2 group-hover:text-brand-cyan transition-colors uppercase">Environment</span>
                        <div className="flex justify-between items-center group-hover:translate-x-1 transition-transform duration-500">
                            <span className="label-text text-[9px]">EXT. TEMP</span>
                            <span className="data-text">{telemetry.temp.toFixed(2)} °C</span>
                        </div>
                        <div className="flex justify-between items-center group-hover:translate-x-1 transition-transform duration-500 delay-75">
                            <span className="label-text text-[9px]">RADIATION</span>
                            <span className="data-text text-brand-alert">0.14 mSv/h</span>
                        </div>
                    </div>
                </motion.div>
            </InteractiveWrapper>

            {/* Right side: Sector Info (PAGE 1) */}
            <InteractiveWrapper intensity={8} className="absolute right-10 top-1/2 -translate-y-1/2">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.2, delay: 0.6 }}
                    className="flex flex-col gap-6 pointer-events-auto w-[320px]"
                    onMouseEnter={() => setIsHovering(true)}
                    onMouseLeave={() => setIsHovering(false)}
                >
                    <div className="aerospace-panel p-6 flex flex-col relative overflow-hidden group hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] transition-shadow">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-brand-primary group-hover:h-1/2 transition-all duration-700" />
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="label-text text-brand-primary uppercase">TARGET: {activeTarget?.name || aimedAt || 'DEEP SPACE SCAN'}</h3>
                            <Satellite className="w-5 h-5 text-brand-muted group-hover:rotate-12 transition-transform" />
                        </div>
                        <p className="font-outfit text-xs text-brand-primary/80 leading-relaxed normal-case mb-6 tracking-wide">
                            {activeTarget?.description || (aimedAt
                                ? `Celestial body ${aimedAt} detected. Analyzing spectroscopy signatures and gravitational influence. Spectroscopy confirms high-fidelity planetary signature. Proceeding with multispectral imaging.`
                                : 'Scanning local system for planetary signatures. Deploying long-range tracking arrays. Heliocentric coordinates active. Waiting for orbital lock.')
                            }
                        </p>
                        <div className="grid grid-cols-2 gap-4 mt-2 pt-6 border-t border-brand-subtle/50">
                            <div className="flex flex-col">
                                <span className="label-text uppercase">Scan Status</span>
                                <span className="data-text text-brand-cyan uppercase">{activeTarget || aimedAt ? 'Locked' : 'Searching'}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="label-text uppercase">Distance</span>
                                <span className="data-text">{planetData?.distance || (activeTarget?.facts?.[0].split(': ')[1]) || '---'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="aerospace-panel p-6 flex flex-col relative group hover:shadow-[0_0_30px_rgba(0,240,255,0.05)] transition-shadow">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-brand-cyan group-hover:h-1/2 transition-all duration-700" />
                        <h3 className="label-text text-brand-cyan mb-4 uppercase text-[9px] tracking-widest">ANOMALY REF: HELIOS-1</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col">
                                <span className="label-text uppercase">Location</span>
                                <span className="data-text text-brand-cyan uppercase">SOL-1</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="label-text uppercase">Telemetry</span>
                                <span className="data-text uppercase">Locked</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </InteractiveWrapper>

            {/* Bottom Systems Dock */}
            <footer className="w-full flex justify-between items-end border-t border-brand-subtle pt-6">
                <InteractiveWrapper intensity={3}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.8 }}
                        className="flex gap-12 pointer-events-auto"
                        onMouseEnter={() => setIsHovering(true)}
                        onMouseLeave={() => setIsHovering(false)}
                    >
                        <div className="flex items-center gap-4 group">
                            <Cpu className="w-5 h-5 text-brand-muted group-hover:text-brand-primary transition-colors" />
                            <div className="flex flex-col">
                                <span className="label-text uppercase">Propulsion</span>
                                <span className="data-text text-brand-primary uppercase">Standby</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 group">
                            <Activity className="w-5 h-5 text-brand-muted group-hover:text-brand-cyan transition-colors" />
                            <div className="flex flex-col">
                                <span className="label-text uppercase">Atmospherics</span>
                                <span className="data-text uppercase">Nominal</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 group">
                            <Disc className="w-5 h-5 text-brand-muted group-hover:text-brand-primary transition-colors hover:rotate-180 transition-transform duration-1000" />
                            <div className="flex flex-col">
                                <span className="label-text uppercase">Fusion Core</span>
                                <span className="data-text">{telemetry.power.toFixed(1)}%</span>
                            </div>
                        </div>
                    </motion.div>
                </InteractiveWrapper>

                <InteractiveWrapper intensity={3}>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 1.0 }}
                        className="pointer-events-auto flex items-center gap-6"
                        onMouseEnter={() => setIsHovering(true)}
                        onMouseLeave={() => setIsHovering(false)}
                    >
                        <Link
                            href="/navigate"
                            className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] uppercase text-brand-cyan border-2 border-brand-cyan/30 px-5 py-2 hover:bg-brand-cyan/10 hover:border-brand-cyan transition-all font-bold group"
                        >
                            GALAXY NAV <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <div className="flex flex-col items-end">
                            <span className="label-text text-brand-muted/40 uppercase">Administration Unit</span>
                            <span className="cinematic-subtitle text-[8px] uppercase">RECON-1 Solar Ops V2.3</span>
                        </div>
                    </motion.div>
                </InteractiveWrapper>
            </footer>
        </div>
    );
}
