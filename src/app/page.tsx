'use client';

import { Suspense, useState } from 'react';
import Scene from '@/components/canvas/Scene';
import Overlay from '@/components/ui/Overlay';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [aimedAt, setAimedAt] = useState<string | null>(null);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-brand-dark">
      <Suspense
        fallback={
          <div className="absolute inset-0 flex items-center justify-center text-brand-cyan">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 animate-spin" />
              <p className="font-space tracking-[0.2em] uppercase text-sm neon-text">Initializing Systems...</p>
            </div>
          </div>
        }
      >
        <Scene onAim={setAimedAt} />
        <Overlay aimedAt={aimedAt} />
      </Suspense>
    </main>
  );
}
