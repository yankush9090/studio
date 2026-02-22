'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { ArrowUpRight, UserPlus, CalendarCheck, Stethoscope } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAppData } from '@/context/app-data-context';
import { useSearchParams } from 'next/navigation';

export function DoctorDashboard() {
  const { appointments, employees, patients } = useAppData();
  const searchParams = useSearchParams();
  const currentDoctorId = searchParams.get('id');
  const currentDoctor = employees.find(emp => emp.id === currentDoctorId);

  const myPatients = currentDoctor
    ? patients.filter(p => {
        const isOpdDoctor = p.opdDetails?.doctorName === currentDoctor.name;
        const isIpdDoctor = p.ipdDetails?.admittingDoctor === currentDoctor.name;
        return isOpdDoctor || isIpdDoctor;
      })
    : [];

  const doctorAppointments = currentDoctor ? appointments.filter(a => a.doctorName === currentDoctor.name) : [];
  
  const todaysAppointments = doctorAppointments.filter(a => new Date(a.date).toDateString() === new Date().toDateString());

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Doctor's Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Patients</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myPatients.length}</div>
            <p className="text-xs text-muted-foreground">Total unique patients assigned.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaysAppointments.length}</div>
            <p className="text-xs text-muted-foreground">Appointments for today.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctorAppointments.length}</div>
            <p className="text-xs text-muted-foreground">Total appointments scheduled.</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8">
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>My Upcoming Appointments</CardTitle>
              <CardDescription>Your scheduled appointments.</CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/patients"> 
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableBody>
                {doctorAppointments.slice(0, 5).map((appointment) => (
                  <TableRow key={appointment.id}>
                    <TableCell>
                      <div className="font-medium">{appointment.patientName}</div>
                       <div className="hidden text-sm text-muted-foreground md:inline">{appointment.reason}</div>
                    </TableCell>
                    <TableCell className="text-right">{appointment.date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
