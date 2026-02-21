'use client';

import { Suspense } from 'react';
import NavScene from '@/components/canvas/NavScene';
import NavOverlay from '@/components/ui/NavOverlay';
import { Loader2 } from 'lucide-react';

export default function NavigatePage() {
    return (
        <main className="relative w-screen h-screen overflow-hidden bg-brand-dark">
            <Suspense
                fallback={
                    <div className="absolute inset-0 flex items-center justify-center text-brand-muted">
                        <div className="flex flex-col items-center gap-4">
                            <Loader2 className="w-8 h-8 animate-spin" />
                            <p className="font-mono tracking-[0.3em] uppercase text-xs">LOADING NAV SYSTEM…</p>
                        </div>
                    </div>
                }
            >
                <NavScene />
                <NavOverlay />
            </Suspense>
        </main>
    );
}
