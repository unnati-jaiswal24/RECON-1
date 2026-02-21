'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMission, MissionTarget } from '@/context/MissionContext';
import { useMouse } from '@/context/MouseContext';
import { useSound, SOUNDS } from '@/context/SoundContext';
import { SOLAR_SYSTEM } from '@/components/canvas/SolarSystem';
import { PROJECTS } from '@/components/canvas/PlanetarySystem';

// Unified target database for search
const ALL_TARGETS: MissionTarget[] = [
    ...SOLAR_SYSTEM.map(p => ({
        id: p.name.toUpperCase(),
        name: p.name,
        type: 'PLANET' as const,
        classification: 'Terrestrial / Jovian',
        description: `Deep space reconnaissance of ${p.name}. Analyzing gravitational anomalies and atmospheric composition.`,
        facts: [
            `Orbit: ${p.distance}`,
            `Status: Nominal`,
            `Telemetry: Verified`
        ]
    })),
    ...PROJECTS.map(p => ({
        id: p.id,
        name: p.name,
        type: 'PLANET' as const,
        classification: p.classification,
        description: p.description,
        facts: p.data.map(d => `${d.label}: ${d.value}`)
    })),
    {
        id: 'PLEIADES',
        name: 'Pleiades Cluster',
        type: 'CLUSTER' as const,
        classification: 'Open Star Cluster',
        description: 'An open star cluster containing middle-aged, hot B-type stars in the north-west of the constellation Taurus.',
        facts: ['Distance: 444 ly', 'Age: 115 Myr', 'Stars: ~1,000']
    },
    {
        id: 'OMEGA-C',
        name: 'Omega Centauri',
        type: 'CLUSTER' as const,
        classification: 'Globular Cluster',
        description: 'A globular cluster in the constellation of Centaurus. It is the largest globular cluster in the Milky Way.',
        facts: ['Distance: 15,800 ly', 'Stars: ~10 Million', 'Age: 11.5 Gyr']
    }
];

export default function SearchBar() {
    const { searchQuery, setSearchQuery, setActiveTarget } = useMission();
    const { setIsHovering } = useMouse();
    const { playSound } = useSound();
    const [isFocused, setIsFocused] = useState(false);
    const [results, setResults] = useState<MissionTarget[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (searchQuery.length > 1) {
            const lowQuery = searchQuery.toLowerCase();
            const filtered = ALL_TARGETS.filter(t =>
                t.name.toLowerCase().includes(lowQuery) ||
                t.id.toLowerCase().includes(lowQuery)
            ).slice(0, 5);
            setResults(filtered);
        } else {
            setResults([]);
        }
    }, [searchQuery]);

    const handleSelect = (target: MissionTarget) => {
        playSound(SOUNDS.TARGET_ACQUIRE, 0.15); // Lowered from 0.4
        setActiveTarget(target);
        setSearchQuery('');
        setIsFocused(false);
    };

    return (
        <div ref={containerRef} className="relative w-96 z-50 pointer-events-auto">
            <motion.div
                className={`flex items-center gap-3 px-4 py-2 rounded-sm border transition-all duration-300 ${isFocused ? 'bg-brand-dark/90 border-brand-primary shadow-[0_0_20px_rgba(255,255,255,0.05)]' : 'bg-white/5 border-brand-subtle/30'
                    }`}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
            >
                <Search className={`w-4 h-4 ${isFocused ? 'text-brand-primary' : 'text-brand-muted'}`} />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    placeholder="Search Mission Targets..."
                    className="flex-1 bg-transparent border-none outline-none font-mono text-[10px] tracking-widest text-white placeholder:text-brand-muted/50 uppercase"
                />
                {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="p-1 hover:text-white text-brand-muted">
                        <X className="w-3 h-3" />
                    </button>
                )}
            </motion.div>

            <AnimatePresence>
                {isFocused && (results.length > 0 || searchQuery.length > 1) && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full left-0 right-0 mt-2 aerospace-panel bg-brand-dark/95 backdrop-blur-xl p-2 shadow-2xl overflow-hidden"
                    >
                        {results.length > 0 ? (
                            results.map((target, i) => (
                                <button
                                    key={target.id}
                                    onClick={() => handleSelect(target)}
                                    className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors group text-left border-l-2 border-transparent hover:border-brand-primary"
                                >
                                    <div className="flex flex-col gap-0.5">
                                        <div className="flex items-center gap-2">
                                            <MapPin className="w-3 h-3 text-brand-muted group-hover:text-brand-primary" />
                                            <span className="data-text text-[11px] text-brand-primary group-hover:text-white">{target.name}</span>
                                        </div>
                                        <span className="label-text text-[8px] opacity-40 pl-5 uppercase">{target.id} // {target.type}</span>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-brand-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                                </button>
                            ))
                        ) : (
                            <div className="p-4 text-center">
                                <span className="label-text text-[9px] opacity-40">No targets identified in the current sector.</span>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
