'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, getCachedSessionUser, refreshSession, setCachedSessionUser } from '@/lib/api';
import { getAccessToken, setAccessToken } from '@/lib/auth-token';
import type { SessionUser } from '@/lib/types';

export function AdminFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const bare =
    pathname === '/admin/login' ||
    pathname.startsWith('/admin/login/') ||
    pathname === '/admin/reset-password' ||
    pathname.startsWith('/admin/reset-password/');
  if (bare) return <main id="main" className="login-screen">{children}</main>;
  return <SessionGate>{children}</SessionGate>;
}

function SessionGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(() => getCachedSessionUser());

  useEffect(() => {
    let cancel = false;

    (async () => {
      const cached = getCachedSessionUser();
      if (cached && getAccessToken()) {
        if (!cancel) setUser(cached);
        // Refresh in background; keep shell visible.
        refreshSession().then((session) => {
          if (cancel) return;
          if (!session) {
            setUser(null);
            router.replace('/admin/login');
            return;
          }
          setUser(session);
        });
        return;
      }

      const session = await refreshSession();
      if (cancel) return;
      if (!session) {
        setUser(null);
        router.replace('/admin/login');
        return;
      }
      setUser(session);
    })();

    return () => {
      cancel = true;
    };
  }, [router]);

  if (!user) {
    return (
      <main id="main" className="login-screen">
        <Spinner label="Checking your session" />
      </main>
    );
  }

  return (
    <AdminShell
      user={user}
      onSignOut={async () => {
        await clientFetch('/auth/logout', { method: 'POST' }).catch(() => undefined);
        setAccessToken(null);
        setCachedSessionUser(null);
        router.replace('/admin/login');
      }}
    >
      {children}
    </AdminShell>
  );
}
