import { NavigationEffects } from '@/components/layout/NavigationEffects';
import { SiteEffects } from '@/components/layout/SiteEffects';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { WarmRoutes } from '@/components/layout/WarmRoutes';
import { brand } from '@ohf/shared';
import { getSiteChrome } from '@/lib/content';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const chrome = await getSiteChrome();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: chrome.settings?.legalName || brand.legalName,
    email: chrome.settings?.email || brand.email,
    description: brand.tagline,
    slogan: brand.heroHeadline,
    areaServed: 'AU',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteEffects />
      <NavigationEffects />
      <WarmRoutes />
      <div className="site-shell">
        <SiteHeader items={chrome.header} settings={chrome.settings} />
        <main id="main">{children}</main>
        <SiteFooter settings={chrome.settings} footer={chrome.footer} legal={chrome.legal} />
      </div>
    </>
  );
}
