'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Stethoscope } from 'lucide-react';
import { SidebarNav } from './sidebar-nav';

export function DesktopSidebar() {
  const searchParams = useSearchParams();
  const role = searchParams.get('role');
  const id = searchParams.get('id');

  const createHref = (baseHref: string) => {
    const params = new URLSearchParams();
    if (role) {
      params.set('role', role);
    }
    if (id) {
      params.set('id', id);
    }
    const queryString = params.toString();
    return queryString ? `${baseHref}?${queryString}` : baseHref;
  }

  return (
    <aside className="hidden border-r bg-sidebar text-sidebar-foreground md:block">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b border-sidebar-border px-4 lg:px-6">
          <Link href={createHref('/dashboard')} className="flex items-center gap-2 font-semibold text-sidebar-foreground">
            <Stethoscope className="h-6 w-6" />
            <span className="">MediTrack Pro</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarNav />
        </div>
      </div>
    </aside>
  );
}
