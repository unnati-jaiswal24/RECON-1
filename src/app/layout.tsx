import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Orbitron, Outfit } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', weight: ['400', '700'] });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400', '700'] });
const orbitron = Orbitron({ subsets: ['latin'], variable: '--font-orbitron' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit', weight: ['400', '700', '900'] });

export const metadata: Metadata = {
  title: 'RECON-1 | Deep Space Telemetry',
  description: 'First-person deep space reconnaissance craft interface.',
};

import { MouseProvider } from '@/context/MouseContext';
import { MissionProvider } from '@/context/MissionContext';
import { SoundProvider } from '@/context/SoundContext';
import CustomCursor from '@/components/ui/CustomCursor';
import InfoPanel from '@/components/ui/InfoPanel';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${mono.variable} ${orbitron.variable} ${outfit.variable} font-outfit antialiased cursor-none`}>
        <MissionProvider>
          <SoundProvider>
            <MouseProvider>
              <CustomCursor />
              <InfoPanel />
              {children}
            </MouseProvider>
          </SoundProvider>
        </MissionProvider>
      </body>
    </html>
  );
}
