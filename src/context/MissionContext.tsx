'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export type TargetType = 'PLANET' | 'CLUSTER' | 'SYSTEM' | null;

export interface MissionTarget {
    id: string;
    name: string;
    type: TargetType;
    classification?: string;
    facts?: string[];
    description?: string;
    stats?: Record<string, string>;
}

interface MissionContextType {
    activeTarget: MissionTarget | null;
    setActiveTarget: (target: MissionTarget | null) => void;
    isInfoOpen: boolean;
    setInfoOpen: (open: boolean) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
}

const MissionContext = createContext<MissionContextType | undefined>(undefined);

export function MissionProvider({ children }: { children: ReactNode }) {
    const [activeTarget, setActiveTarget] = useState<MissionTarget | null>(null);
    const [isInfoOpen, setInfoOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const handleSetActiveTarget = (target: MissionTarget | null) => {
        setActiveTarget(target);
        if (target) {
            setInfoOpen(true);
        } else {
            setInfoOpen(false);
        }
    };

    return (
        <MissionContext.Provider
            value={{
                activeTarget,
                setActiveTarget: handleSetActiveTarget,
                isInfoOpen,
                setInfoOpen,
                searchQuery,
                setSearchQuery,
            }}
        >
            {children}
        </MissionContext.Provider>
    );
}

export function useMission() {
    const context = useContext(MissionContext);
    if (context === undefined) {
        throw new Error('useMission must be used within a MissionProvider');
    }
    return context;
}
