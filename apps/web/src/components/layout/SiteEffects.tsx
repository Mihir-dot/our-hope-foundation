'use client';

import dynamic from 'next/dynamic';

const AmbientHope = dynamic(
  () => import('@/components/motion/AmbientHope').then((m) => m.AmbientHope),
  { ssr: false },
);
const ScrollProgress = dynamic(
  () => import('@/components/motion/ScrollProgress').then((m) => m.ScrollProgress),
  { ssr: false },
);

/** Client-only atmosphere — keeps the server layout lean. */
export function SiteEffects() {
  return (
    <>
      <AmbientHope />
      <ScrollProgress />
    </>
  );
}
