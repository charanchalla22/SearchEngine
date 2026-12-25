import React from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CinematicExperience } from '@/components/cinematic/CinematicExperience';
import { V7Motion } from '@/components/motion/V7Motion';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { CursorGlow } from '@/components/motion/CursorGlow';

const WaitlistScene = dynamic(() =>
  import('@/components/scenes/WaitlistScene').then((m) => m.WaitlistScene)
);

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <Navbar />
      <main id="product" className="relative z-10">
        <CinematicExperience />
        <WaitlistScene />
        <V7Motion />
        <ScrollReveal />
        <CursorGlow />
      </main>
      <Footer />
    </div>
  );
}
