'use client';

import { AdminList } from '@/components/admin/AdminResource';
import { resources } from '@/components/admin/resources';

export default function TeamAdminPage() {
  return <AdminList config={resources.team} />;
}
