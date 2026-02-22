'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Mail, Briefcase, CalendarCheck, Phone, MapPin, Building2, Calendar, Smartphone, Clock, ShieldCheck, CalendarOff, ArrowLeft, Pencil, BookOpen } from 'lucide-react';
import { notFound, useParams, useSearchParams } from 'next/navigation';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';
import { Employee } from '@/lib/types';
import { useAppData } from '@/context/app-data-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EditProfileForm } from '@/components/employees/edit-profile-form';


function DetailItem({ label, value, children }: { label: string; value?: string | number | null; children?: React.ReactNode }) {
    if (!value && !children) return null;
    return (
        <div className="flex items-start gap-3 text-sm">
            <span className="w-28 text-muted-foreground">{label}</span>
            {value && <span className="font-medium break-all">{value}</span>}
            {children}
        </div>
    );
}

function IconDetailItem({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value?: string | React.ReactNode }) {
  if (!value && typeof value !== 'number') return null;
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="flex w-6 items-center justify-center">
        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      </div>
      <span>{label}: <b>{value}</b></span>
    </div>
  )
}

function ProfilePageSkeleton() {
    return (
        <AppLayout>
            <div className="flex flex-col items-center gap-4 sm:flex-row">
                <Skeleton className="h-24 w-24 rounded-full" />
                <div>
                    <Skeleton className="h-9 w-48" />
                    <Skeleton className="mt-2 h-5 w-64" />
                </div>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="lg:col-span-1"><CardHeader><Skeleton className="h-6 w-3/5" /></CardHeader><CardContent className="space-y-4"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-4/5" /></CardContent></Card>
                <Card className="lg:col-span-1"><CardHeader><Skeleton className="h-6 w-3/5" /></CardHeader><CardContent className="space-y-4"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-4/5" /></CardContent></Card>
                <Card className="lg:col-span-1"><CardHeader><Skeleton className="h-6 w-3/5" /></CardHeader><CardContent className="space-y-4"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-4/5" /></CardContent></Card>
                <Card className="lg:col-span-3"><CardHeader><Skeleton className="h-6 w-2/5" /></CardHeader><CardContent><Skeleton className="h-24 w-full" /></CardContent></Card>
            </div>
        </AppLayout>
    )
}

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const { employees, isDataLoaded } = useAppData();
  
  const employee = employees.find(e => e.id === params.id);
  const currentUserId = searchParams.get('id');
  const isOwnProfile = employee?.id === currentUserId;

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar');

  if (!isDataLoaded) {
      return <ProfilePageSkeleton />;
  }

  if (!employee) {
    notFound();
  }
  
  const getBgvStatusBadge = (status?: 'Completed' | 'Pending' | 'Not Started') => {
      switch (status) {
          case 'Completed': return <Badge className="bg-accent text-accent-foreground">{status}</Badge>;
          case 'Pending': return <Badge variant="secondary">{status}</Badge>;
          case 'Not Started':
          default:
            return <Badge variant="destructive">{status || 'Not Started'}</Badge>;
      }
  }

  return (
    <AppLayout>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" className="h-7 w-7" asChild>
            <Link href={`/employees?${queryString}`}>
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back</span>
            </Link>
          </Button>
          <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left sm:gap-4">
            <Avatar className="h-24 w-24 border-4 border-card">
              {userAvatar && <AvatarImage src={userAvatar.imageUrl} data-ai-hint={userAvatar.imageHint} alt={employee.name} />}
              <AvatarFallback className="text-3xl">{employee.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{employee.name}</h1>
              <p className="flex items-center justify-center sm:justify-start gap-2 text-muted-foreground">
                <Briefcase className="h-4 w-4" />
                {employee.role} {employee.department && `at ${employee.department}`}
              </p>
            </div>
          </div>
        </div>
        
        {isOwnProfile && employee.role === 'Doctor' && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Pencil className="mr-2 h-4 w-4" /> Edit Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Profile Details</DialogTitle>
              </DialogHeader>
              <EditProfileForm employee={employee} setDialogOpen={setIsEditDialogOpen} />
            </DialogContent>
          </Dialog>
        )}
      </div>
      
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 shrink-0 mt-1 text-muted-foreground" />
              <a href={`mailto:${employee.email}`} className="break-all hover:underline">{employee.email}</a>
            </div>
            {employee.phone && (
                <div className="flex items-start gap-3">
                    <Phone className="h-4 w-4 shrink-0 mt-1 text-muted-foreground" />
                    <span>{employee.phone}</span>
                </div>
            )}
            {employee.alternatePhone && (
                <div className="flex items-start gap-3">
                    <Smartphone className="h-4 w-4 shrink-0 mt-1 text-muted-foreground" />
                    <span>{employee.alternatePhone} (alt)</span>
                </div>
            )}
            {employee.address && (
                <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 shrink-0 mt-1 text-muted-foreground" />
                    <span>{employee.address}</span>
                </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Professional Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
             <IconDetailItem icon={Building2} label="Department" value={employee.department} />
             <IconDetailItem icon={Calendar} label="Joining Date" value={employee.dateOfJoining} />
             <IconDetailItem icon={Clock} label="Shift" value={employee.shift} />
             <Separator />
             <p className="text-xs text-muted-foreground pt-2">Mock attendance data showing recent activity.</p>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Present (logged in) - Today</li>
                <li>Present (logged in) - Yesterday</li>
                <li>Absent - 2 days ago</li>
                <li>Present (logged in) - 3 days ago</li>
            </ul>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>HR & Admin Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <IconDetailItem icon={CalendarCheck} label="Last login" value={employee.lastLogin} />
            <Separator />
            <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                    <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                    <span>BGV Status:</span>
                </div>
                {getBgvStatusBadge(employee.bgvStatus)}
            </div>
            {employee.leaveBalance && (
                <div className="space-y-2 pt-2">
                    <div className="flex items-center gap-3 text-sm">
                        <CalendarOff className="h-4 w-4 text-muted-foreground" />
                        <p className="font-medium">Leave Balance:</p>
                    </div>
                    <div className="pl-9 space-y-1 text-sm">
                        <DetailItem label="Sick Leave" value={`${employee.leaveBalance.sick} days`} />
                        <DetailItem label="Personal Leave" value={`${employee.leaveBalance.personal} days`} />
                    </div>
                </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BookOpen /> Achievements & Publications</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-line">
                {employee.achievements || 'No achievements listed.'}
            </p>
          </CardContent>
        </Card>

      </div>
    </AppLayout>
  );
}
