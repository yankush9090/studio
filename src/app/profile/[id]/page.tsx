import { AppLayout } from '@/components/layout/app-layout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { employees } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Mail, Briefcase, CalendarCheck, Activity, Phone, MapPin, Building2, Calendar, Smartphone } from 'lucide-react';
import { notFound } from 'next/navigation';
import { Separator } from '@/components/ui/separator';

export default function ProfilePage({ params }: { params: { id: string } }) {
  const employee = employees.find(e => e.id === params.id);
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar');

  if (!employee) {
    notFound();
  }

  return (
    <AppLayout>
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <Avatar className="h-24 w-24 border-4 border-card">
          {userAvatar && <AvatarImage src={userAvatar.imageUrl} data-ai-hint={userAvatar.imageHint} alt={employee.name} />}
          <AvatarFallback className="text-3xl">{employee.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{employee.name}</h1>
          <p className="flex items-center gap-2 text-muted-foreground">
            <Briefcase className="h-4 w-4" />
            {employee.role} {employee.department && `at ${employee.department}`}
          </p>
        </div>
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

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Professional & Activity Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {employee.department && (
              <div className="flex items-center gap-3">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>Works in <b>{employee.department}</b> department</span>
              </div>
            )}
            {employee.dateOfJoining && (
              <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Joined on: {employee.dateOfJoining}</span>
              </div>
            )}
            <Separator />
             <div className="flex items-center gap-3">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <span>Current Status: </span>
                <Badge variant={employee.status === 'Active' ? 'default' : 'secondary'} className={employee.status === 'Active' ? 'bg-accent text-accent-foreground' : ''}>
                    {employee.status}
                </Badge>
            </div>
             <div className="flex items-center gap-3">
              <CalendarCheck className="h-4 w-4 text-muted-foreground" />
              <span>Last login: {employee.lastLogin}</span>
            </div>
            {/* Mock attendance data */}
            <div className="space-y-2 pt-2">
                <p className="font-medium">Recent Activity Log:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>Present (logged in) - Today</li>
                    <li>Present (logged in) - Yesterday</li>
                    <li>Absent - 2 days ago</li>
                    <li>Present (logged in) - 3 days ago</li>
                </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
