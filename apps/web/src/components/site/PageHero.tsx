'use client';

import { HopeLogo } from '@/components/brand/HopeLogo';
import { TextReveal } from '@/components/motion/TextReveal';

export function PageHero({ eyebrow, title, lede }: { eyebrow?: string; title: string; lede?: string }) {
  return (
    <header className="page-hero">
      <div className="page-hero-glow" aria-hidden />
      <div className="page-hero-inner">
        <div className="page-hero-mark-wrap">
          <HopeLogo variant="mark" decorative className="page-hero-mark" />
        </div>
        <div className="page-hero-copy">
          {eyebrow ? <p className="page-hero-pill">{eyebrow}</p> : null}
          <TextReveal as="h1">{title}</TextReveal>
          {lede ? <p className="lede page-hero-lede">{lede}</p> : null}
        </div>
      </div>
    </header>
  );
}
