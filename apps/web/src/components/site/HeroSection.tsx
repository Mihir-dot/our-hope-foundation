'use client';

import { Button } from '@/components/ui/Button';
import { HeroCopy, HeroLine, HeroPhoto } from '@/components/motion/HeroMotion';
import { HeartPulse, MagneticButton } from '@/components/motion/MagneticButton';
import { siteMedia } from '@/lib/media';

type Cta = { label: string; href: string };

const HIGHLIGHTS = [
  'Australia-wide family education',
  'Practical, jargon-free resources',
  'Warm & inclusive community',
];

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
  const secondaryIsDonate = secondary.href.includes('donate');
  return (
    <section className="hero hero-bleed">
      <div className="hero-bleed-media">
        <HeroPhoto src={image || siteMedia.hero} alt={imageAlt || 'Family learning together'} bleed />
      </div>
      <div className="hero-bleed-overlay" aria-hidden />
      <div className="container hero-bleed-content">
        <HeroCopy>
          <HeroLine>
            <p className="hero-pill">
              <span className="hero-pill-dot" aria-hidden />
              {eyebrow}
            </p>
          </HeroLine>
          <HeroLine>
            <h1>{title}</h1>
          </HeroLine>
          <HeroLine>
            <p className="lede hero-bleed-lede">{text}</p>
          </HeroLine>
          <HeroLine>
            <div className="hero-actions">
              <MagneticButton href={primary.href} className="btn btn-primary btn-glow" strength={10}>
                {primary.label} <span aria-hidden>→</span>
              </MagneticButton>
              <Button href={secondary.href} variant="secondary" className="btn-on-media">
                {secondary.label} {secondaryIsDonate ? <HeartPulse /> : <span aria-hidden>→</span>}
              </Button>
            </div>
          </HeroLine>
          <HeroLine>
            <ul className="hero-trust-strip" aria-label="Our approach">
              {HIGHLIGHTS.map((item) => (
                <li key={item}>
                  <span className="hero-trust-check" aria-hidden>✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </HeroLine>
        </HeroCopy>
      </div>
      <div className="hero-bleed-wave" aria-hidden>
        <svg viewBox="0 0 1200 56" preserveAspectRatio="none" className="wave-divider-svg">
          <path
            className="wave-path wave-path-b"
            d="M0 30 C200 52 380 8 600 28 C820 48 1000 14 1200 32 L1200 56 L0 56 Z"
            fill="currentColor"
          />
          <path
            className="wave-path wave-path-a"
            d="M0 36 C180 14 360 54 600 36 C840 18 1020 46 1200 30 L1200 56 L0 56 Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>
  );
}
