'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useMouse } from '@/context/MouseContext';
import InteractiveWrapper from './InteractiveWrapper';

interface ExploreCockpitProps {
    aimedAt: string | null;
}

export default function ExploreCockpit({ aimedAt }: ExploreCockpitProps) {
    const { setIsHovering } = useMouse();

    return (
        <div className="absolute inset-0 z-10 pointer-events-none select-none overflow-hidden p-10">

            {/* ── Cockpit Glass & Vignette ── */}
            <div className="cockpit-glass-solar" />

            {/* ── Top-left: Mission Marker ── */}
            <InteractiveWrapper intensity={4}>
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ duration: 2 }}
                    className="flex flex-col gap-6"
                >
                    <Link
                        href="/fly"
                        onMouseEnter={() => setIsHovering(true)}
                        onMouseLeave={() => setIsHovering(false)}
                        className="pointer-events-auto flex items-center gap-2 label-text text-brand-muted hover:text-brand-primary transition-colors w-fit group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> FLIGHT MODE
                    </Link>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-brand-primary/80 animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.4)]" />
                            <h1 className="cinematic-title text-2xl">RECON-1</h1>
                            <span className="font-mono text-brand-muted text-[10px] tracking-widest border border-brand-subtle px-3 py-1 rounded-sm uppercase">SOLAR SCAN</span>
                        </div>
                        <span className="cinematic-subtitle">Deep Space Proximity Study</span>
                    </div>
                </motion.div>
            </InteractiveWrapper>

            {/* ── Centre: Minimal Targeting Reticle ── */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <motion.div
                    animate={{
                        scale: aimedAt ? 1.5 : 1,
                        opacity: aimedAt ? 1 : 0.2
                    }}
                    className={`relative w-12 h-12 border-2 border-white/5 rounded-full transition-all duration-700 ${aimedAt ? 'border-brand-primary/30 shadow-[0_0_20px_rgba(255,255,255,0.1)]' : ''}`}
                >
                    <div className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-white/20 rounded-full" />
                </motion.div>

                {/* Planet Information (Cinematic) */}
                <AnimatePresence>
                    {aimedAt && (
                        <motion.div
                            initial={{ opacity: 0, y: 15, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 15, scale: 0.9 }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            className="absolute flex flex-col items-center"
                            style={{ top: 'calc(50% + 100px)' }}
                        >
                            <span className="cinematic-title text-3xl text-brand-primary tracking-[0.4em] font-black uppercase drop-shadow-[0_0_12px_rgba(255,255,255,0.3)]">
                                {aimedAt}
                            </span>
                            <div className="flex items-center gap-4 mt-3">
                                <span className="label-text opacity-40">TARGET ACQUIRED</span>
                                <div className="w-8 h-[1px] bg-brand-primary/30" />
                                <span className="label-text text-brand-cyan">UPLINK ACTIVE</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ── Bottom: Mission Info ── */}
            <InteractiveWrapper intensity={2} className="absolute bottom-12 left-1/2 -translate-x-1/2">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    transition={{ duration: 3, delay: 1 }}
                    className="flex flex-col items-center gap-2"
                >
                    <span className="font-mono text-[8px] text-brand-muted uppercase tracking-[0.6em] text-center">
                        SOLAR EXPLORATION MISSION // RECON-1 DEEP SPACE V1.9
                    </span>
                    <div className="flex gap-8 mt-2">
                        <span className="label-text text-[8px]">CORE SYSTEMS NOMINAL</span>
                        <span className="label-text text-[8px]">LONG-RANGE SCAN ACTIVE</span>
                    </div>
                </motion.div>
            </InteractiveWrapper>

        </div>
    );
}
