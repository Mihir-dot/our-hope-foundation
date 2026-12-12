'use client';

import { Button } from '@/components/ui/Button';
import { HeroCopy, HeroLine, HeroPhoto } from '@/components/motion/HeroMotion';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { siteMedia } from '@/lib/media';

type Cta = { label: string; href: string };

export function HeroSection({
  eyebrow,
  title,
  text,
  primary,
  secondary,
  image,
  imageAlt,
}: {
  eyebrow: string;
  title: string;
  text: string;
  primary: Cta;
  secondary: Cta;
  image?: string;
  imageAlt?: string;
}) {
  return (
    <section className="hero hero-bleed">
      <div className="hero-bleed-media">
        <HeroPhoto src={image || siteMedia.hero} alt={imageAlt || 'Family learning together'} bleed />
      </div>
      <div className="hero-bleed-overlay" aria-hidden />
      <div className="container hero-bleed-content">
        <HeroCopy>
          <HeroLine>
            <p className="eyebrow hero-bleed-eyebrow">{eyebrow}</p>
          </HeroLine>
          <HeroLine>
            <h1>{title}</h1>
          </HeroLine>
          <HeroLine>
            <p className="lede hero-bleed-lede">{text}</p>
          </HeroLine>
          <HeroLine>
            <div className="hero-actions">
              <MagneticButton href={primary.href} className="btn btn-primary btn-glow" strength={12}>
                {primary.label} →
              </MagneticButton>
              <Button href={secondary.href} variant="secondary" className="btn-on-media">
                {secondary.label} →
              </Button>
            </div>
          </HeroLine>
        </HeroCopy>
      </div>
      <div className="hero-bleed-wave" aria-hidden>
        <svg viewBox="0 0 1200 48" preserveAspectRatio="none" className="wave-divider-svg">
          <path
            className="wave-path wave-path-a"
            d="M0 28 C150 8 300 48 450 28 C600 8 750 48 900 28 C1050 8 1125 20 1200 28 L1200 48 L0 48 Z"
            fill="currentColor"
          />
          <path
            className="wave-path wave-path-b"
            d="M0 32 C180 48 320 12 480 32 C640 52 780 16 960 32 C1080 42 1140 28 1200 34 L1200 48 L0 48 Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>
  );
}
