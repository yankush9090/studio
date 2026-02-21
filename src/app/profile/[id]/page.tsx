import { AppLayout } from '@/components/layout/app-layout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { employees } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Mail, Briefcase, CalendarCheck, Activity, Phone, MapPin, Building2, Calendar } from 'lucide-react';
import { notFound } from 'next/navigation';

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
          <p className="text-muted-foreground">{employee.role}</p>
        </div>
      </div>
      
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Contact & Personal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 mt-1 text-muted-foreground" />
              <a href={`mailto:${employee.email}`} className="hover:underline">{employee.email}</a>
            </div>
            {employee.phone && (
                <div className="flex items-start gap-3">
                    <Phone className="h-4 w-4 mt-1 text-muted-foreground" />
                    <span>{employee.phone}</span>
                </div>
            )}
            {employee.address && (
                <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 mt-1 text-muted-foreground" />
                    <span>{employee.address}</span>
                </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Professional Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              <span>{employee.role}</span>
            </div>
            {employee.department && (
                <div className="flex items-center gap-3">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>{employee.department}</span>
                </div>
            )}
            {employee.dateOfJoining && (
                <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>Joined on: {employee.dateOfJoining}</span>
                </div>
            )}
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
    </AppLayout>
  );
}
