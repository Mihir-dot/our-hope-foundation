'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminEditor } from '@/components/admin/AdminResource';
import { HomeEditor } from '@/components/admin/HomeEditor';
import { SimplePageEditor } from '@/components/admin/SimplePageEditor';
import { resources } from '@/components/admin/resources';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';

type PageDoc = {
  slug?: string;
  blocks?: { type?: string }[];
};

export default function PageEditor() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const [mode, setMode] = useState<'loading' | 'home' | 'simple' | 'json'>(id === 'new' ? 'simple' : 'loading');
  const [error, setError] = useState('');

  useEffect(() => {
    if (id === 'new') return;
    let cancel = false;
    clientFetch<PageDoc>(`/admin/pages/${id}`)
      .then((result) => {
        if (cancel) return;
        const blocks = result.data.blocks || [];
        const splits = blocks.filter((block) => block.type === 'splitFeature').length;
        const simple =
          blocks.length === 0 ||
          (splits <= 1 && blocks.every((block) => block.type === 'richText' || block.type === 'splitFeature'));
        if (result.data.slug === 'home') setMode('home');
        else if (simple) setMode('simple');
        else setMode('json');
      })
      .catch((err) => {
        if (!cancel) setError(errorText(err));
      });
    return () => {
      cancel = true;
    };
  }, [id]);

  if (error) return <p className="notice bad" role="alert">{error}</p>;
  if (mode === 'loading') return <Spinner label="Loading page" />;
  if (mode === 'home') return <HomeEditor id={id} />;
  if (mode === 'simple') return <SimplePageEditor id={id} />;
  return <AdminEditor config={resources.page} id={id} />;
}
