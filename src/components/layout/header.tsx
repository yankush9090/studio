'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Stethoscope, Bell } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SidebarNav } from './sidebar-nav';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { employees } from '@/lib/data';
import { useAppData } from '@/context/app-data-context';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { EmployeeRole } from '@/lib/types';

export function Header() {
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar');
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const role = searchParams.get('role') as EmployeeRole | null;
  const currentUser = employees.find(emp => emp.id === id);
  const queryString = searchParams.toString();
  const { notifications, markAllNotificationsAsRead } = useAppData();

  const userNotifications = notifications.filter(n => {
    if (!n.roles || n.roles.length === 0) return true; // Broadcast to all
    return role ? n.roles.includes(role) : false;
  });
  const unreadCount = userNotifications.filter(n => !n.read).length;

  const createHref = (baseHref: string) => {
    if (baseHref === '/profile' && id) {
      const roleParam = role ? `?role=${role}` : '';
      return `/profile/${id}${roleParam}`;
    }
    return queryString ? `${baseHref}?${queryString}` : baseHref;
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-card/80 px-4 backdrop-blur-sm md:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 bg-sidebar text-sidebar-foreground">
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center border-b border-sidebar-border px-4">
              <Link href={createHref("/dashboard")} className="flex items-center gap-2 font-semibold text-sidebar-foreground">
                <Stethoscope className="h-6 w-6" />
                <span>MediTrack Pro</span>
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarNav />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex w-full items-center justify-end gap-4">
        <DropdownMenu onOpenChange={(open) => { if (open && unreadCount > 0) markAllNotificationsAsRead() }}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="relative rounded-full">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full p-0">{unreadCount}</Badge>
              )}
              <span className="sr-only">Toggle notifications</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {userNotifications.length > 0 ? (
                userNotifications.slice(0, 5).map(notification => (
                  <Link key={notification.id} href={createHref(notification.href || '#')}>
                    <DropdownMenuItem className={cn("flex-col items-start whitespace-normal", !notification.read && "bg-secondary")}>
                      <div className="font-semibold">{notification.title}</div>
                      <p className="text-xs text-muted-foreground">{notification.description}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{formatDistanceToNow(new Date(notification.date), { addSuffix: true })}</p>
                    </DropdownMenuItem>
                  </Link>
                ))
              ) : (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No new notifications
                </div>
              )}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
              <Avatar>
                {userAvatar && <AvatarImage src={userAvatar.imageUrl} data-ai-hint={userAvatar.imageHint} alt="User Avatar" />}
                <AvatarFallback>{currentUser ? currentUser.name.split(' ').map(n => n[0]).join('') : 'U'}</AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{currentUser ? currentUser.name : 'User Profile'}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <Link href={createHref('/profile')}>
              <DropdownMenuItem>Profile</DropdownMenuItem>
            </Link>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem>Support</DropdownMenuItem>
            <DropdownMenuSeparator />
            <Link href="/">
              <DropdownMenuItem>Logout</DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
