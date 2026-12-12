'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';

type Stat = { label: string; value: string; note: string };

type Settings = {
  legalName?: string;
  tagline?: string;
  missionLine?: string;
  abn?: string;
  acncNumber?: string;
  charityStatus?: string;
  dgrEndorsed?: boolean;
  ndisProvider?: boolean;
  email?: string;
  phone?: string;
  address?: string;
  acknowledgement?: string;
  social?: { facebook?: string; instagram?: string; linkedin?: string; youtube?: string };
  donationPresetsCents?: number[];
  impactStats?: { label: string; value: string; note?: string }[];
  fundraisingLicences?: Record<string, string>;
  seoTitle?: string;
  seoDescription?: string;
};

function padStats(items?: { label: string; value: string; note?: string }[]): Stat[] {
  const next = (items || []).slice(0, 3).map((item) => ({
    label: item.label || '',
    value: item.value || '',
    note: item.note || '',
  }));
  while (next.length < 3) next.push({ label: '', value: '', note: '' });
  return next;
}

function licencesToLines(record?: Record<string, string>) {
  return Object.entries(record || {})
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n');
}

function linesToLicences(text: string) {
  const licences: Record<string, string> = {};
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const split = trimmed.indexOf(':');
    if (split < 1) continue;
    const key = trimmed.slice(0, split).trim();
    const value = trimmed.slice(split + 1).trim();
    if (key && value) licences[key] = value;
  }
  return licences;
}

export default function SettingsPage() {
  const [form, setForm] = useState<Settings>({ social: {} });
  const [presets, setPresets] = useState('25, 50, 100, 250');
  const [stats, setStats] = useState<Stat[]>(padStats());
  const [licences, setLicences] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clientFetch<Settings>('/admin/settings')
      .then((result) => {
        setForm(result.data);
        setPresets((result.data.donationPresetsCents || []).map((cents) => cents / 100).join(', '));
        setStats(padStats(result.data.impactStats));
        setLicences(licencesToLines(result.data.fundraisingLicences));
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, []);

  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const donationPresetsCents = presets
        .split(',')
        .map((part) => Math.round(Number(part.trim()) * 100))
        .filter((cents) => Number.isFinite(cents) && cents >= 200);
      const payload: Record<string, unknown> = {
        legalName: form.legalName,
        tagline: form.tagline,
        missionLine: form.missionLine,
        abn: form.abn,
        acncNumber: form.acncNumber,
        charityStatus: form.charityStatus,
        dgrEndorsed: Boolean(form.dgrEndorsed),
        ndisProvider: Boolean(form.ndisProvider),
        phone: form.phone,
        address: form.address,
        acknowledgement: form.acknowledgement,
        social: form.social,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
        donationPresetsCents,
        impactStats: stats.filter((item) => item.label.trim() && item.value.trim()),
        fundraisingLicences: linesToLicences(licences),
      };
      if (form.email) payload.email = form.email;
      await clientFetch('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
      setMessage('Saved! Your organisation details are now updated across the header, footer, contact page, and donation page.');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner label="Loading settings" />;

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">Organisation</p>
          <h1>Settings</h1>
          <p className="admin-effect-banner">
            <strong>Where this shows:</strong> Organisation name and tagline appear in the header and footer. Email, phone, ABN, and Acknowledgement appear on Contact Us, the homepage Newsletter &amp; Contact block, and the footer. Donation amounts appear on Donate Now.
          </p>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="btn btn-secondary">
          View live website ↗
        </a>
      </header>

      <article className="admin-panel live-preview-box">
        <p className="eyebrow">Live footer preview</p>
        <strong>{form.legalName || 'Our Hope Foundation'}</strong>
        <p className="meta" style={{ margin: '0.25rem 0' }}>{form.tagline || ''}</p>
        <p style={{ fontSize: '0.9rem', margin: '0.45rem 0' }}>{form.acknowledgement || ''}</p>
        <p className="meta" style={{ margin: 0 }}>
          {form.email || 'hello@ourhopefoundation.org.au'}
          {form.phone ? ` · ${form.phone}` : ''}
          {form.abn ? ` · ABN ${form.abn}` : ''}
          {form.dgrEndorsed ? ' · Tax-deductible gifts (DGR)' : ''}
          {form.ndisProvider ? '' : ' · Not an NDIS provider'}
        </p>
      </article>

      <form onSubmit={save} className="home-editor">
        <section className="admin-panel home-section">
          <h2>1. Organisation identity</h2>
          <div className="form-grid two">
            <Field label="Foundation name" name="legalName" value={form.legalName || ''} onChange={(event) => set('legalName', event.target.value)} />
            <Field label="Charity status (optional)" name="charityStatus" value={form.charityStatus || ''} onChange={(event) => set('charityStatus', event.target.value)} />
            <Field label="Tagline" name="tagline" value={form.tagline || ''} onChange={(event) => set('tagline', event.target.value)} className="span-2" />
            <Field label="Mission line" name="missionLine" value={form.missionLine || ''} onChange={(event) => set('missionLine', event.target.value)} className="span-2" />
            <Field label="ABN (optional)" name="abn" value={form.abn || ''} onChange={(event) => set('abn', event.target.value)} />
            <Field label="ACNC number (optional)" name="acncNumber" value={form.acncNumber || ''} onChange={(event) => set('acncNumber', event.target.value)} />
            <label className="check">
              <input type="checkbox" checked={Boolean(form.dgrEndorsed)} onChange={(event) => set('dgrEndorsed', event.target.checked)} />
              <span>Deductible Gift Recipient (DGR) endorsed — shows tax-deductible note on Donate</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={Boolean(form.ndisProvider)} onChange={(event) => set('ndisProvider', event.target.checked)} />
              <span>Registered NDIS provider (leave unticked to keep “Not an NDIS provider” notice)</span>
            </label>
          </div>
        </section>

        <section className="admin-panel home-section">
          <h2>2. Contact details &amp; Acknowledgement</h2>
          <div className="form-grid two">
            <Field label="Public contact email" name="email" type="email" value={form.email || ''} onChange={(event) => set('email', event.target.value)} hint="Also receives notifications when visitors submit Contact Us." />
            <Field label="Phone number (optional)" name="phone" value={form.phone || ''} onChange={(event) => set('phone', event.target.value)} />
            <Field label="Postal / office address (optional)" name="address" value={form.address || ''} onChange={(event) => set('address', event.target.value)} className="span-2" />
            <Field label="Acknowledgement of Country &amp; lived experience" name="acknowledgement" as="textarea" rows={4} value={form.acknowledgement || ''} onChange={(event) => set('acknowledgement', event.target.value)} className="span-2" />
          </div>
        </section>

        <section className="admin-panel home-section">
          <h2>3. Donation page options</h2>
          <div className="form-grid two">
            <Field label="Suggested donation buttons (AUD dollars)" name="presets" value={presets} onChange={(event) => setPresets(event.target.value)} hint="Separate amounts with commas, for example: 25, 50, 100, 250" className="span-2" />
            <Field label="State fundraising licences (optional)" name="licences" as="textarea" rows={3} value={licences} onChange={(event) => setLicences(event.target.value)} hint="One per line, for example: NSW: CFN/12345. Leave blank if not yet approved." className="span-2" />
          </div>
        </section>

        <section className="admin-panel home-section">
          <h2>4. Approved public impact figures (optional)</h2>
          <p className="admin-effect-banner">Only enter real figures approved by the Foundation. Leave all boxes empty if none are approved yet — nothing invented will appear.</p>
          <div className="form-grid two">
            {stats.map((item, index) => (
              <div key={index} className="span-2 home-card-fields">
                <div className="form-grid two">
                  <Field label={`Figure ${index + 1} label`} name={`stat-label-${index}`} value={item.label} onChange={(event) => setStats((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, label: event.target.value } : row)))} />
                  <Field label="Approved number" name={`stat-value-${index}`} value={item.value} onChange={(event) => setStats((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, value: event.target.value } : row)))} />
                  <Field label="Short note" name={`stat-note-${index}`} value={item.note} onChange={(event) => setStats((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, note: event.target.value } : row)))} className="span-2" />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel home-section">
          <h2>5. Social media &amp; search results (SEO)</h2>
          <div className="form-grid two">
            <Field label="Facebook link" name="facebook" value={form.social?.facebook || ''} onChange={(event) => set('social', { ...form.social, facebook: event.target.value })} />
            <Field label="Instagram link" name="instagram" value={form.social?.instagram || ''} onChange={(event) => set('social', { ...form.social, instagram: event.target.value })} />
            <Field label="LinkedIn link" name="linkedin" value={form.social?.linkedin || ''} onChange={(event) => set('social', { ...form.social, linkedin: event.target.value })} />
            <Field label="YouTube link" name="youtube" value={form.social?.youtube || ''} onChange={(event) => set('social', { ...form.social, youtube: event.target.value })} />
            <Field label="Default search title" name="seoTitle" value={form.seoTitle || ''} onChange={(event) => set('seoTitle', event.target.value)} />
            <Field label="Default search description" name="seoDescription" value={form.seoDescription || ''} onChange={(event) => set('seoDescription', event.target.value)} />
          </div>
        </section>

        {message ? <p className="notice">{message}</p> : null}
        {error ? <p className="field-error" role="alert">{error}</p> : null}
        <div className="admin-form-actions">
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</Button>
        </div>
      </form>
    </section>
  );
}
