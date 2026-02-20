'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Stethoscope } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SidebarNav } from './sidebar-nav';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { employees } from '@/lib/data';

export function Header() {
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar');
  const searchParams = useSearchParams();
  const role = searchParams.get('role');
  const id = searchParams.get('id');
  const currentUser = employees.find(emp => emp.id === id);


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
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-card/80 px-4 backdrop-blur-sm md:px-6">
      <div className="hidden md:block">
        <Link href={createHref("/dashboard")} className="flex items-center gap-2 font-semibold">
          <Stethoscope className="h-6 w-6" />
          <span>MediTrack Pro</span>
        </Link>
      </div>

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
