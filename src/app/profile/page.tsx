'use client';

import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { useAppSearchParams } from '@/lib/search-params';
import { AppLayout } from '@/components/layout/app-layout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { employees } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Mail, Briefcase, CalendarCheck, Activity } from 'lucide-react';

function ProfilePageContent() {
  const searchParams = useAppSearchParams();
  const employeeId = searchParams.get('id');
  const employee = employees.find(e => e.id === employeeId);
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar');

  if (!employee) {
    notFound();
  }

  return (
    <>
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <Avatar className="h-24 w-24 border-4 border-card">
          {userAvatar && <AvatarImage src={userAvatar.imageUrl} data-ai-hint={userAvatar.imageHint} alt={employee.name} />}
          <AvatarFallback className="text-3xl">{employee.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{employee.name}</h1>
          <p className="text-muted-foreground">{employee.role}</p>
        </div>
      </div>
      
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <a href={`mailto:${employee.email}`} className="hover:underline">{employee.email}</a>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              <span>{employee.role}</span>
            </div>
            <div className="flex items-center gap-3">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <Badge variant={employee.status === 'Active' ? 'default' : 'secondary'} className={employee.status === 'Active' ? 'bg-accent text-accent-foreground' : ''}>
                    {employee.status}
                </Badge>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
             <div className="flex items-center gap-3">
              <CalendarCheck className="h-4 w-4 text-muted-foreground" />
              <span>Last login: {employee.lastLogin}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function ProfilePageSkeleton() {
    return (
        <>
            <div className="flex flex-col items-center gap-4 sm:flex-row">
                <Skeleton className="h-24 w-24 rounded-full" />
                <div>
                    <Skeleton className="h-9 w-48" />
                    <Skeleton className="mt-2 h-6 w-24" />
                </div>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <Skeleton className="h-7 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-4 w-4" />
                            <Skeleton className="h-5 flex-1" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <Skeleton className="h-7 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-4 w-4" />
                            <Skeleton className="h-5 flex-1" />
                        </div>
                        <div className="flex items-center gap-3">
                             <Skeleton className="h-4 w-4" />
                            <Skeleton className="h-6 w-20" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <Skeleton className="h-7 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-4 w-4" />
                            <Skeleton className="h-5 flex-1" />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

export default function ProfilePage() {
  return (
    <AppLayout>
      <Suspense fallback={<ProfilePageSkeleton />}>
        <ProfilePageContent />
      </Suspense>
    </AppLayout>
  );
}
