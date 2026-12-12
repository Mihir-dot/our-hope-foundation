'use client';

import { use } from 'react';
import { AdminEditor } from '@/components/admin/AdminResource';
import { resources } from '@/components/admin/resources';

export default function TeamEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <AdminEditor config={resources.team} id={id} />;
}
