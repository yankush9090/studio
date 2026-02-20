'use client';

import {
  BedDouble,
  Bot,
  ClipboardList,
  LayoutDashboard,
  Package,
  Pill,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/employees', icon: Users, label: 'Employees' },
  { href: '/inventory', icon: Package, label: 'Inventory' },
  { href: '/patients', icon: ClipboardList, label: 'Patients' },
  { href: '/beds', icon: BedDouble, label: 'Beds' },
  { href: '/orders', icon: Pill, label: 'Orders' },
  { href: '/smart-order', icon: Bot, label: 'Smart Order' },
];

export function SidebarNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const role = searchParams.get('role');

  const createHref = (baseHref: string) => {
    const params = new URLSearchParams();
    if (role) {
      params.set('role', role);
    }
    const queryString = params.toString();
    return queryString ? `${baseHref}?${queryString}` : baseHref;
  }

  return (
    <nav className="grid items-start gap-1 p-2 text-sm font-medium lg:p-4">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={createHref(item.href)}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-sidebar-foreground/80 transition-all hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            {
              'bg-sidebar-accent text-sidebar-accent-foreground': pathname.startsWith(item.href) && (item.href !== '/dashboard' || pathname === '/dashboard'),
            }
          )}
        >
          <item.icon className="h-4 w-4" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
