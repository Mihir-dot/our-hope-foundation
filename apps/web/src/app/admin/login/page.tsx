'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { brand } from '@ohf/shared';
import { HopeLogo } from '@/components/brand/HopeLogo';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { clientFetch, errorText, refreshSession } from '@/lib/api';
import { setAccessToken } from '@/lib/auth-token';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = params.get('next') || '/admin';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [pending, setPending] = useState(false);
  const [forgot, setForgot] = useState(false);

  useEffect(() => {
    refreshSession().then((user) => {
      if (user) router.replace(nextPath.startsWith('/admin') ? nextPath : '/admin');
    });
  }, [router, nextPath]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      if (forgot) {
        await clientFetch('/auth/forgot-password', { method: 'POST', auth: false, body: JSON.stringify({ email }) });
        setInfo('If that email belongs to a staff account, a reset link is on its way.');
      } else {
        const result = await clientFetch<{ accessToken: string }>('/auth/login', {
          method: 'POST',
          auth: false,
          body: JSON.stringify({ email, password }),
        });
        setAccessToken(result.data.accessToken);
        router.replace(nextPath.startsWith('/admin') ? nextPath : '/admin');
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="login-split">
      <aside className="login-story">
        <div className="login-orbs" aria-hidden="true">
          <span className="login-orb login-orb-a" />
          <span className="login-orb login-orb-b" />
          <span className="login-orb login-orb-c" />
        </div>
        <div className="login-story-copy">
          <HopeLogo variant="full" className="login-story-logo" />
          <p className="eyebrow">Staff workspace</p>
          <h1>{brand.legalName}</h1>
          <p className="login-mission">{brand.missionLine}</p>
          <p className="login-headline">{brand.heroHeadline}</p>
          <p className="login-tagline">{brand.tagline}</p>
          <ul className="login-points">
            <li>Families learn together</li>
            <li>Programs, resources and events</li>
            <li>Across Australia</li>
          </ul>
          <p className="login-note">
            This is not the public website. Staff manage pages, programs, team and menus from here.
          </p>
        </div>
      </aside>
      <section className="login-panel">
        <div className="login-card">
      <div className="login-card-brand">
        <HopeLogo variant="mark" className="login-mark" decorative />
        <div>
          <p className="eyebrow">Staff</p>
          <h2>{forgot ? 'Reset password' : 'Sign in to the staff workspace'}</h2>
        </div>
      </div>
      <p className="login-lede">
        {forgot ? 'We will email a link that lasts one hour.' : 'For Our Hope Foundation staff only.'}
      </p>
      <form onSubmit={onSubmit} className="stack-form">
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        {forgot ? null : (
          <Field
            label="Password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        )}
        {info ? <p className="notice">{info}</p> : null}
        {error ? (
          <p className="field-error" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="btn-glow" disabled={pending}>
          {pending ? 'Please wait…' : forgot ? 'Send link' : 'Sign in'}
        </Button>
      </form>
      <div className="login-card-footer">
        <button
          type="button"
          className="btn btn-ghost btn-small"
          onClick={() => {
            setForgot((value) => !value);
            setError('');
            setInfo('');
          }}
        >
          {forgot ? 'Back to sign in' : 'Forgot password'}
        </button>
        <Link href="/">Public site</Link>
      </div>
    </div>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="login-card">
          <p>Loading sign in…</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
