'use client';

import {
  BedDouble,
  Bot,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Package,
  Pill,
  Receipt,
  User,
  Users,
  ShoppingCart,
  HeartPulse,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { EmployeeRole } from '@/lib/types';

const allNavItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['Admin', 'Doctor', 'Pharmacist', 'Receptionist'] as EmployeeRole[] },
  { href: '/nursing-station', icon: HeartPulse, label: 'Nursing Station', roles: ['Admin', 'Nurse', 'Receptionist'] as EmployeeRole[] },
  { href: '/profile', icon: User, label: 'Profile', roles: ['Admin', 'Doctor', 'Nurse', 'Pharmacist', 'Receptionist', 'Insurance Manager'] as EmployeeRole[] },
  { href: '/employees', icon: Users, label: 'Employees', roles: ['Admin', 'Receptionist'] as EmployeeRole[] },
  { href: '/hospital-layout', icon: Building2, label: 'Hospital Layout', roles: ['Admin'] as EmployeeRole[] },
  { href: '/inventory', icon: Package, label: 'Inventory', roles: ['Admin', 'Pharmacist'] as EmployeeRole[] },
  { href: '/order-approvals', icon: ShoppingCart, label: 'Order Approvals', roles: ['Admin'] as EmployeeRole[] },
  { href: '/patients', icon: ClipboardList, label: 'Patients', roles: ['Admin', 'Doctor', 'Nurse', 'Receptionist'] as EmployeeRole[] },
  { href: '/beds', icon: BedDouble, label: 'Beds', roles: ['Admin', 'Doctor', 'Nurse', 'Receptionist'] as EmployeeRole[] },
  { href: '/orders', icon: Pill, label: 'Orders', roles: ['Pharmacist'] as EmployeeRole[] },
  { href: '/billing', icon: Receipt, label: 'Create Bill', roles: ['Pharmacist'] as EmployeeRole[] },
  { href: '/invoices', icon: FileText, label: 'Invoices', roles: ['Admin', 'Pharmacist'] as EmployeeRole[] },
  { href: '/insurance-claims', icon: ShieldCheck, label: 'Insurance Claims', roles: ['Admin', 'Insurance Manager'] as EmployeeRole[] },
  { href: '/smart-order', icon: Bot, label: 'Smart Order', roles: ['Admin', 'Pharmacist'] as EmployeeRole[] },
];

export function SidebarNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const createHref = (baseHref: string) => {
    return queryString ? `${baseHref}?${queryString}` : baseHref;
  }
  
  const role = (searchParams.get('role') as EmployeeRole) || 'Admin'; // Default to Admin if role not set
  const navItems = allNavItems.filter(item => {
    // For Nurses, if they land on dashboard, redirect them to nursing-station
    if (role === 'Nurse' && item.href === '/dashboard') {
      return false;
    }
    // Special handling for profile link
    if (item.href === '/profile') {
      const id = searchParams.get('id');
      if (id) {
        return item.roles.includes(role);
      }
      return false; // Don't show profile link if there's no ID
    }
    return item.roles.includes(role)
  });

  const getFinalHref = (baseHref: string) => {
    if (baseHref === '/profile') {
      const id = searchParams.get('id');
      return id ? `/profile/${id}?${queryString}` : '/dashboard'; // Fallback to dashboard
    }
    return `${baseHref}?${queryString}`;
  }

  return (
    <nav className="grid items-start gap-1 p-2 text-sm font-medium lg:p-4">
      {navItems.map((item) => (
        <Link
          key={item.label}
          href={getFinalHref(item.href)}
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
