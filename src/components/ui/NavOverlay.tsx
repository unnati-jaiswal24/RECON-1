'use client';

import { motion } from 'framer-motion';
import { Map, LocateFixed, Radio, Layers, ChevronRight, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useMouse } from '@/context/MouseContext';
import { useMission, MissionTarget } from '@/context/MissionContext';
import { useSound, SOUNDS } from '@/context/SoundContext';
import InteractiveWrapper from './InteractiveWrapper';

const SECTORS = [
    { id: 'SGR-A', name: 'Sagittarius A', dist: '26,100 LY', type: 'CORE', status: 'LOCKED', description: 'The supermassive black hole at the center of the Milky Way galaxy. A highly energetic and complex region of space.' },
    { id: 'PLEIADES', name: 'Pleiades Cluster', dist: '444 LY', type: 'CLUSTER', status: 'ACTIVE', description: 'An open star cluster containing middle-aged, hot B-type stars in the north-west of the constellation Taurus.' },
    { id: 'OMEGA-C', name: 'Omega Centauri', dist: '15,800 LY', type: 'CLUSTER', status: 'ACTIVE', description: 'The largest globular cluster in the Milky Way, containing approximately 10 million stars.' },
    { id: 'PER-7', name: 'Perseus Wing', dist: '6,500 LY', type: 'ARM', status: 'ACTIVE', description: 'One of the two major spiral arms of the Milky Way galaxy, stretching outward from the galactic core.' },
    { id: 'CYG-2', name: 'Cygnus Spur', dist: '4,120 LY', type: 'SPUR', status: 'TRANSIT', description: 'A minor spiral arm bridge between the Sagittarius and Orion arms of the Milky Way.' },
];

export default function NavOverlay() {
    const { setIsHovering } = useMouse();
    const { activeTarget, setActiveTarget } = useMission();
    const { playSound } = useSound();
    const [elapsed, setElapsed] = useState({ h: 14, m: 2, s: 45, ms: 0 });

    useEffect(() => {
        const id = setInterval(() => {
            setElapsed(prev => {
                const ms = prev.ms + 10;
                const s = prev.s + Math.floor(ms / 1000);
                const m = prev.m + Math.floor(s / 60);
                const h = prev.h + Math.floor(m / 60);
                return { h: h % 24, m: m % 60, s: s % 60, ms: ms % 1000 };
            });
        }, 10);
        return () => clearInterval(id);
    }, []);

    const pad = (n: number, d = 2) => String(n).padStart(d, '0');
    const et = `T+ ${pad(elapsed.h)}:${pad(elapsed.m)}:${pad(elapsed.s)}.${pad(Math.floor(elapsed.ms / 10))}`;

    const handleSelectSector = (s: typeof SECTORS[0]) => {
        playSound(SOUNDS.UI_SELECT, 0.3);
        if (activeTarget?.id === s.id) {
            setActiveTarget(null);
        } else {
            setActiveTarget({
                id: s.id,
                name: s.name,
                type: (s.type === 'CLUSTER' ? 'CLUSTER' : 'SYSTEM') as any,
                classification: s.type,
                description: s.description,
                facts: [
                    `Range: ${s.dist}`,
                    `Status: ${s.status}`,
                    `Vector: LOCKED`
                ]
            });
        }
    };

    const fade = { initial: { opacity: 0 }, animate: { opacity: 1 } };

    return (
        <div className="absolute inset-0 z-10 pointer-events-none p-10 flex flex-col overflow-hidden">

            {/* ── Top bar ── */}
            <header className="flex items-start justify-between">
                <InteractiveWrapper intensity={4}>
                    <motion.div
                        {...fade} transition={{ duration: 1 }}
                        className="flex flex-col gap-6"
                    >
                        <Link
                            href="/"
                            className="pointer-events-auto flex items-center gap-2 label-text text-brand-muted hover:text-brand-primary transition-colors w-fit group"
                            onMouseEnter={() => setIsHovering(true)}
                            onMouseLeave={() => setIsHovering(false)}
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> COCKPIT VIEW
                        </Link>

                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-4">
                                <div className="w-3 h-3 rounded-full bg-brand-primary opacity-80 animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.4)]" />
                                <h1 className="cinematic-title text-2xl">RECON-1</h1>
                                <span className="font-mono text-brand-muted text-[10px] tracking-widest border border-brand-subtle px-3 py-1 rounded-sm uppercase">NAV SYSTEM</span>
                            </div>
                            <span className="cinematic-subtitle">Galactic Sector Mapping</span>
                        </div>

                        <div className="flex gap-12 mt-2">
                            <div className="flex flex-col">
                                <span className="label-text lowercase">Chrono Log</span>
                                <span className="data-text">{et}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="label-text lowercase">Nav Vector</span>
                                <span className="data-text text-brand-cyan uppercase">SRC → SGR-A*</span>
                            </div>
                        </div>
                    </motion.div>
                </InteractiveWrapper>

                <InteractiveWrapper intensity={4}>
                    <motion.div
                        {...fade} transition={{ duration: 1 }}
                        className="flex flex-col items-end gap-3 pointer-events-auto"
                        onMouseEnter={() => setIsHovering(true)}
                        onMouseLeave={() => setIsHovering(false)}
                    >
                        <span className="label-text uppercase text-[9px]">Galactic Coordinates</span>
                        <div className="cinematic-title text-lg opacity-90 tracking-[0.2em] drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">
                            17H 45M 40S / −29° 00′ 28″
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-brand-cyan group">
                            <Radio className="w-4 h-4 group-hover:animate-pulse" />
                            <span className="label-text uppercase">Uplink Stream // Nominal</span>
                        </div>
                    </motion.div>
                </InteractiveWrapper>
            </header>

            {/* ── Middle row ── */}
            <div className="flex flex-1 items-center justify-between mt-12 pointer-events-auto">

                {/* Left ─ Sector index (PAGE 2 & 3) */}
                <InteractiveWrapper intensity={6}>
                    <motion.aside
                        {...fade} transition={{ duration: 1, delay: 0.3 }}
                        className="flex flex-col gap-3 w-72"
                    >
                        <span className="label-text border-b border-brand-subtle pb-2 mb-4 uppercase">Sector Index</span>
                        {SECTORS.map(s => (
                            <button
                                key={s.id}
                                onClick={() => handleSelectSector(s)}
                                onMouseEnter={() => setIsHovering(true)}
                                onMouseLeave={() => setIsHovering(false)}
                                className={`text-left flex justify-between items-center px-4 py-3 transition-all duration-300 rounded-sm group ${activeTarget?.id === s.id
                                    ? 'bg-brand-subtle/40 border border-brand-subtle shadow-[0_0_20px_rgba(255,255,255,0.05)]'
                                    : 'hover:bg-white/5 border border-transparent hover:translate-x-1'
                                    }`}
                            >
                                <div className="flex flex-col gap-1">
                                    <span className="data-text text-brand-primary group-hover:text-white uppercase">{s.id}</span>
                                    <span className="font-outfit text-[10px] text-brand-muted/70 uppercase tracking-widest">{s.name}</span>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <span
                                        className={`label-text font-black uppercase ${s.status === 'ACTIVE' ? 'text-brand-primary' :
                                            s.status === 'LOCKED' ? 'text-brand-alert' :
                                                'text-brand-muted'
                                            }`}
                                    >
                                        {s.status}
                                    </span>
                                    <span className="label-text text-[9px] opacity-50 uppercase">{s.dist}</span>
                                </div>
                            </button>
                        ))}

                        {activeTarget && activeTarget.type !== 'PLANET' && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                                className="mt-4 aerospace-panel p-5 flex flex-col gap-2 rounded-sm border-brand-cyan/20 bg-brand-cyan/5"
                            >
                                <span className="cinematic-subtitle text-brand-cyan uppercase">{activeTarget.name}</span>
                                <div className="flex justify-between mt-4">
                                    <span className="label-text uppercase text-[8px]">Class</span>
                                    <span className="data-text uppercase">{activeTarget.classification}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="label-text uppercase text-[8px]">Status</span>
                                    <span className={`data-text ${activeTarget.facts?.[1].includes('LOCKED') ? 'text-brand-alert' : 'text-brand-primary'} uppercase`}>
                                        {activeTarget.facts?.[1].split(': ')[1]}
                                    </span>
                                </div>
                                <Link
                                    href={!activeTarget.facts?.[1].includes('LOCKED') ? '/projects' : '#'}
                                    onMouseEnter={() => setIsHovering(true)}
                                    onMouseLeave={() => setIsHovering(false)}
                                    className="mt-6 flex items-center justify-between cinematic-subtitle text-brand-cyan border-2 border-brand-subtle/50 px-4 py-2 hover:bg-brand-cyan/10 hover:border-brand-cyan transition-all font-black group uppercase"
                                >
                                    ENGAGE NAV <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </motion.div>
                        )}
                    </motion.aside>
                </InteractiveWrapper>

                {/* spacer */}
                <div className="flex-1" />

                {/* Right ─ Guidance */}
                <InteractiveWrapper intensity={6}>
                    <motion.aside
                        {...fade} transition={{ duration: 1, delay: 0.4 }}
                        className="flex flex-col gap-8 w-72"
                    >
                        <div className="flex flex-col gap-3 group">
                            <span className="label-text border-b border-brand-subtle pb-2 mb-4 group-hover:text-brand-primary transition-colors uppercase">Guidance Systems</span>
                            {[
                                { icon: <LocateFixed className="w-4 h-4" />, label: 'INERTIAL DRIFT', val: 'STABLE' },
                                { icon: <Layers className="w-4 h-4" />, label: 'VOLUMETRIC MAP', val: 'UPDATING' },
                                { icon: <Map className="w-4 h-4" />, label: 'ASTROGRAPHIC DB', val: '28,403 OBJ' },
                                { icon: <Radio className="w-4 h-4" />, label: 'PULSAR BEACON', val: '4 LOCKED' },
                            ].map((row, i) => (
                                <div key={row.label} className="flex items-center justify-between group-hover:translate-x-1 transition-transform" style={{ transitionDelay: `${i * 100}ms` }}>
                                    <div className="flex items-center gap-3 text-brand-muted group-hover:text-white transition-colors">
                                        {row.icon}
                                        <span className="label-text uppercase">{row.label}</span>
                                    </div>
                                    <span className="data-text uppercase">{row.val}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col gap-3 mt-4 opacity-60 hover:opacity-100 transition-opacity">
                            <span className="label-text border-b border-brand-subtle pb-2 mb-4 uppercase">Chart Legend</span>
                            {[
                                { col: '#00f0ff', txt: 'INNER CORE PLANETS' },
                                { col: '#4a6a8a', txt: 'ORBITAL TRAJECTORIES' },
                                { col: '#ffe8c4', txt: 'GALACTIC CENTRE' },
                                { col: '#aac4e0', txt: 'PERIPHERAL BODIES' },
                                { col: '#c0c0d0', txt: 'ASTEROID FIELDS' },
                            ].map(l => (
                                <div key={l.txt} className="flex items-center gap-4">
                                    <div className="w-8 h-1.5 opacity-50 group-hover:opacity-100" style={{ backgroundColor: l.col }} />
                                    <span className="label-text text-[9px] opacity-70 tracking-[0.15em] uppercase">{l.txt}</span>
                                </div>
                            ))}
                        </div>
                    </motion.aside>
                </InteractiveWrapper>
            </div>

            {/* ── Bottom bar ── */}
            <footer className="flex justify-between items-end border-t border-brand-subtle pt-6">
                <InteractiveWrapper intensity={3}>
                    <motion.div
                        {...fade} transition={{ duration: 1, delay: 0.6 }}
                        className="flex gap-12"
                    >
                        {[
                            { l: 'ION DRIVE', v: 'STANDBY' },
                            { l: 'REACTOR', v: '87.4 %' },
                            { l: 'SHIELDS', v: 'NOMINAL' },
                            { l: 'COMSAT', v: 'ENCRYPTED' },
                        ].map(r => (
                            <div key={r.l} className="flex flex-col group">
                                <span className="label-text group-hover:text-brand-cyan transition-colors uppercase">{r.l}</span>
                                <span className="data-text group-hover:translate-x-1 transition-transform uppercase">{r.v}</span>
                            </div>
                        ))}
                    </motion.div>
                </InteractiveWrapper>

                <InteractiveWrapper intensity={3}>
                    <div className="flex items-center gap-8 pointer-events-auto">
                        <Link
                            href="/projects"
                            onMouseEnter={() => setIsHovering(true)}
                            onMouseLeave={() => setIsHovering(false)}
                            className="flex items-center gap-3 cinematic-subtitle text-brand-cyan border-2 border-brand-cyan/30 px-6 py-2 hover:bg-brand-cyan/10 hover:border-brand-cyan transition-all font-black group uppercase"
                        >
                            PLANETARY SYS <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <div className="flex flex-col items-end">
                            <span className="label-text text-brand-muted/40 uppercase">Galaxy Navigation Unit</span>
                            <span className="cinematic-subtitle text-[8px] uppercase">RECON-1 DEEP SPACE V2.3</span>
                        </div>
                    </div>
                </InteractiveWrapper>
            </footer>
        </div>
    );
}
