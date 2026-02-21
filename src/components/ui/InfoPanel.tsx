'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Info, Database, Globe, Zap } from 'lucide-react';
import { useMission } from '@/context/MissionContext';
import { useMouse } from '@/context/MouseContext';

export default function InfoPanel() {
    const { activeTarget, isInfoOpen, setInfoOpen } = useMission();
    const { setIsHovering } = useMouse();

    if (!activeTarget) return null;

    return (
        <AnimatePresence>
            {isInfoOpen && (
                <motion.aside
                    initial={{ x: 400, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 400, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="fixed right-6 top-24 bottom-24 w-[380px] z-50 pointer-events-auto"
                >
                    <div className="h-full aerospace-panel p-8 flex flex-col gap-8 shadow-[0_0_50px_rgba(0,0,0,0.5)] border-brand-subtle/30 bg-brand-dark/95 backdrop-blur-xl relative overflow-hidden group">
                        {/* Static visual detail (line) */}
                        <div className="absolute top-0 left-0 w-1.5 h-32 bg-brand-primary" />

                        {/* Header */}
                        <div className="flex justify-between items-start">
                            <div className="flex flex-col gap-1">
                                <span className="label-text text-brand-muted tracking-[0.3em] font-black uppercase text-[10px]">Target Analysis</span>
                                <h2 className="cinematic-title text-3xl text-brand-primary tracking-wider">{activeTarget.name}</h2>
                                <span className="label-text text-brand-cyan/80 text-[11px] font-bold">{activeTarget.classification || 'Celestial Body'}</span>
                            </div>
                            <button
                                onClick={() => setInfoOpen(false)}
                                onMouseEnter={() => setIsHovering(true)}
                                onMouseLeave={() => setIsHovering(false)}
                                className="p-2 hover:bg-white/5 rounded-full transition-colors group/btn"
                            >
                                <X className="w-5 h-5 text-brand-muted group-hover/btn:text-white transition-colors" />
                            </button>
                        </div>

                        {/* Description */}
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-2 opacity-40">
                                <Info className="w-4 h-4" />
                                <span className="label-text text-[9px] tracking-widest uppercase">Educational Data</span>
                            </div>
                            <p className="font-outfit text-sm text-slate-300/90 leading-relaxed italic normal-case tracking-wide border-l-2 border-brand-subtle/20 pl-4 py-1">
                                {activeTarget.description || 'No detailed reconnaissance data available for this sector yet.'}
                            </p>
                        </div>

                        {/* Facts / Specs */}
                        <div className="flex flex-col gap-4 flex-1">
                            <div className="flex items-center gap-2 opacity-40">
                                <Database className="w-4 h-4" />
                                <span className="label-text text-[9px] tracking-widest uppercase">Technical Metrics</span>
                            </div>
                            <div className="grid grid-cols-1 gap-4">
                                {activeTarget.facts?.map((fact, i) => (
                                    <div key={i} className="flex flex-col gap-1 animate-in fade-in slide-in-from-right-4 duration-500" style={{ animationDelay: `${i * 100}ms` }}>
                                        <div className="flex justify-between items-end border-b border-brand-subtle/30 pb-1">
                                            <span className="label-text text-[10px] opacity-60 uppercase">{fact.split(':')[0]}</span>
                                            <span className="data-text text-xs text-brand-cyan">{fact.split(':')[1] || '---'}</span>
                                        </div>
                                    </div>
                                ))}

                                {activeTarget.stats && Object.entries(activeTarget.stats).map(([label, value], i) => (
                                    <div key={label} className="flex flex-col gap-1 transition-transform hover:translate-x-1">
                                        <span className="label-text text-[9px] opacity-50 uppercase">{label}</span>
                                        <span className="data-text text-brand-primary">{value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer Status */}
                        <div className="mt-auto pt-6 border-t border-brand-subtle/30 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse shadow-[0_0_8px_#00f0ff]" />
                                <span className="label-text text-[9px] tracking-[0.2em] uppercase text-brand-cyan font-black">Link Stable</span>
                            </div>
                            <span className="label-text text-[8px] text-brand-muted/40 uppercase">DS-7 Uplink</span>
                        </div>
                    </div>
                </motion.aside>
            )}
        </AnimatePresence>
    );
}
