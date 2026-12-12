import Link from 'next/link';
import { brand } from '@ohf/shared';
import { HopeLogo } from '@/components/brand/HopeLogo';
import { SubscribeForm } from '@/components/forms/SubscribeForm';
import { TrustPills } from '@/components/motion/TrustPills';
import { fallbackFooter, fallbackLegal } from '@/lib/content';
import type { MenuItem, SiteSettings } from '@/lib/types';

type Props = {
  settings?: SiteSettings | null;
  footer?: MenuItem[];
  legal?: MenuItem[];
};

export function SiteFooter({ settings = null, footer, legal }: Props) {
  const footerItems = footer?.length ? footer : fallbackFooter;
  const legalItems = legal?.length ? legal : fallbackLegal;
  const name = settings?.legalName || brand.legalName;
  const tagline = settings?.tagline?.split('·').slice(0, 2).join(' · ').trim() || 'Nurturing abilities · Inspiring futures';
  const email = settings?.email || brand.email;

  return (
    <footer className="site-footer">
      <div className="footer-trust">
        <TrustPills />
      </div>
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="footer-brand-lockup">
            <HopeLogo variant="mark" decorative className="footer-mark" />
            <span>
              <strong>{name}</strong>
              <small>{tagline}</small>
            </span>
          </Link>
          <p className="ack">{settings?.acknowledgement || brand.acknowledgement}</p>
          <div className="footer-meta">
            {settings?.abn ? <span>ABN {settings.abn}</span> : null}
            {settings?.dgrEndorsed ? <span>Deductible gift recipient</span> : null}
            {settings?.ndisProvider ? null : <span>Not an NDIS provider</span>}
          </div>
        </div>
        <div className="footer-col">
          <h2 className="eyebrow">Explore</h2>
          <nav className="footer-links" aria-label="Footer">
            {footerItems.map((item) => (
              <Link key={item.href + item.label} href={item.href} prefetch>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="footer-contact-block">
            <h3 className="eyebrow">Direct contact</h3>
            <p className="footer-contact">
              <a href={`mailto:${email}`}>{email}</a>
            </p>
            {settings?.phone ? <p className="footer-contact">{settings.phone}</p> : null}
            {settings?.address ? <p className="footer-contact">{settings.address}</p> : null}
          </div>
        </div>
        <div className="footer-col footer-newsletter-box">
          <h2 className="eyebrow">Letters for families</h2>
          <p className="footer-blurb">Occasional notes about workshops, resources, and events. No noise.</p>
          <SubscribeForm />
        </div>
      </div>
      <div className="container legal-row">
        <span>
          © {new Date().getFullYear()} {name}
        </span>
        <nav className="legal-links" aria-label="Legal">
          {legalItems.map((item) => (
            <Link key={item.href} href={item.href} prefetch>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
