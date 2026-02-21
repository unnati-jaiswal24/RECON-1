'use client';

import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Howl } from 'howler';
import { usePathname } from 'next/navigation';

interface SoundContextType {
    playSound: (id: string, volume?: number) => void;
    stopSound: (id: string) => void;
    setVolume: (id: string, volume: number) => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

export const SOUNDS = {
    AMBIENT_MAIN: 'ambient_main',
    SHIP_INTERIOR: 'ship_interior',
    NAV_TRANSITION: 'nav_transition',
    TARGET_ACQUIRE: 'target_acquire',
    UI_SELECT: 'ui_select',
    FOCUS_SWELL: 'focus_swell',
    ZOOM_BASS: 'zoom_bass',
};

// Placeholder URLs - In a real scenario, these would be local assets in /public/sounds/
// For this demonstration, we'll map them to public domain CDN links if possible, 
// or keep them as paths the user can populate.
const SOUND_MAPPING: Record<string, string> = {
    [SOUNDS.AMBIENT_MAIN]: 'https://assets.mixkit.co/active_storage/sfx/2573/2573-preview.mp3', // Evolving Atmospheric Swell (Calmer)
    [SOUNDS.SHIP_INTERIOR]: 'https://assets.mixkit.co/active_storage/sfx/2561/2561-preview.mp3', // Deep Sub-bass vibration
    [SOUNDS.NAV_TRANSITION]: 'https://assets.mixkit.co/active_storage/sfx/2550/2550-preview.mp3', // Soft Air/Swell
    [SOUNDS.TARGET_ACQUIRE]: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3', // Keep Lock-on but lower volume
    [SOUNDS.UI_SELECT]: 'https://assets.mixkit.co/active_storage/sfx/1114/1114-preview.mp3', // Softer, lower register chime
    [SOUNDS.FOCUS_SWELL]: 'https://assets.mixkit.co/active_storage/sfx/2573/2573-preview.mp3', // Used for proximity depth
    [SOUNDS.ZOOM_BASS]: 'https://assets.mixkit.co/active_storage/sfx/2561/2561-preview.mp3', // Sub-bass reinforcement
    // New Refined AI Narrator
    'NARRATOR_WELCOM': 'https://assets.mixkit.co/active_storage/sfx/1111/1111-preview.mp3', // Soft system chime prefix
};

export function SoundProvider({ children }: { children: React.ReactNode }) {
    const soundsRef = useRef<Record<string, Howl>>({});
    const pathname = usePathname();

    useEffect(() => {
        // Initialize ambient sounds
        soundsRef.current[SOUNDS.AMBIENT_MAIN] = new Howl({
            src: [SOUND_MAPPING[SOUNDS.AMBIENT_MAIN]],
            loop: true,
            volume: 0.08, // Very subtle
            preload: true,
            autoplay: false,
        });

        soundsRef.current[SOUNDS.SHIP_INTERIOR] = new Howl({
            src: [SOUND_MAPPING[SOUNDS.SHIP_INTERIOR]],
            loop: true,
            volume: 0.04, // Felt but barely heard
            preload: true,
        });

        // Initialize interaction sounds
        Object.entries(SOUND_MAPPING).forEach(([id, src]) => {
            if (!soundsRef.current[id]) {
                soundsRef.current[id] = new Howl({
                    src: [src],
                    volume: id.startsWith('NARRATOR') ? 0.6 : 0.15,
                    preload: true,
                });
            }
        });

        // Start ambient on first interaction (browser policy)
        const startAmbient = () => {
            if (soundsRef.current[SOUNDS.AMBIENT_MAIN] && !soundsRef.current[SOUNDS.AMBIENT_MAIN].playing()) {
                soundsRef.current[SOUNDS.AMBIENT_MAIN].play();
                soundsRef.current[SOUNDS.SHIP_INTERIOR].play();
            }
            window.removeEventListener('click', startAmbient);
        };
        window.addEventListener('click', startAmbient);

        return () => {
            Object.values(soundsRef.current).forEach(s => s.unload());
            window.removeEventListener('click', startAmbient);
        };
    }, []);

    // Handle Page Transitions
    useEffect(() => {
        if (soundsRef.current[SOUNDS.NAV_TRANSITION]) {
            soundsRef.current[SOUNDS.NAV_TRANSITION].play();
        }
    }, [pathname]);

    const playSound = (id: string, volume = 0.5) => {
        const sound = soundsRef.current[id];
        if (sound) {
            sound.volume(volume);
            sound.play();
        }
    };

    const stopSound = (id: string) => {
        const sound = soundsRef.current[id];
        if (sound) {
            sound.stop();
        }
    };

    const setVolume = (id: string, volume: number) => {
        const sound = soundsRef.current[id];
        if (sound) {
            sound.volume(volume);
        }
    };

    return (
        <SoundContext.Provider value={{ playSound, stopSound, setVolume }}>
            {children}
        </SoundContext.Provider>
    );
}

export const useSound = () => {
    const context = useContext(SoundContext);
    if (!context) throw new Error('useSound must be used within a SoundProvider');
    return context;
}
