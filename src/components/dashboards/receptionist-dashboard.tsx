'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { Calendar, Clock, Plus, UserPlus, PlusCircle } from 'lucide-react';
import { appointments } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AddAppointmentForm } from '@/components/appointments/add-appointment-form';
import { AddPatientForm } from '@/components/patients/add-patient-form';
import type { Appointment } from '@/lib/types';
import { useAppData } from '@/context/app-data-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Users } from 'lucide-react';


export function ReceptionistDashboard() {
  const { patients, isDataLoaded } = useAppData();
  const [upcomingAppointments, setUpcomingAppointments] = useState(appointments.filter(a => new Date(a.date) > new Date()));
  const [todaysAppointments, setTodaysAppointments] = useState(appointments.filter(a => new Date(a.date).toDateString() === new Date().toDateString()));
  const [isAddAppointmentOpen, setIsAddAppointmentOpen] = useState(false);
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false);

  const handleAddAppointment = (newAppointment: Omit<Appointment, 'id'>) => {
    const newId = (Math.max(...appointments.map(a => parseInt(a.id))) + 1).toString();
    const appointmentWithId: Appointment = { ...newAppointment, id: newId };
    
    setUpcomingAppointments(prev => [...prev, appointmentWithId].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    if (new Date(newAppointment.date).toDateString() === new Date().toDateString()) {
      setTodaysAppointments(prev => [...prev, appointmentWithId]);
    }
    setIsAddAppointmentOpen(false); // Close the dialog
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Receptionist Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isDataLoaded ? (
              <>
                <div className="text-2xl font-bold">{patients.length}</div>
                <p className="text-xs text-muted-foreground">+2 since last month</p>
              </>
            ) : (
              <div className="space-y-1">
                <Skeleton className="h-7 w-12" />
                <Skeleton className="h-4 w-24" />
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingAppointments.length}</div>
            <p className="text-xs text-muted-foreground">In the next 7 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaysAppointments.length}</div>
            <p className="text-xs text-muted-foreground">Appointments scheduled for today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Patient</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="pt-2">
              <Dialog open={isAddPatientOpen} onOpenChange={setIsAddPatientOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full">
                    <PlusCircle className="mr-2 h-4 w-4" /> Register Patient
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-4xl">
                  <DialogHeader>
                    <DialogTitle>New Patient Registration</DialogTitle>
                  </DialogHeader>
                  <AddPatientForm setDialogOpen={setIsAddPatientOpen} />
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8">
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Upcoming Appointments</CardTitle>
              <CardDescription>Latest scheduled appointments.</CardDescription>
            </div>
            <Dialog open={isAddAppointmentOpen} onOpenChange={setIsAddAppointmentOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="ml-auto gap-1">
                  <Plus className="h-4 w-4" />
                  Add Appointment
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Appointment</DialogTitle>
                </DialogHeader>
                <AddAppointmentForm onAddAppointment={handleAddAppointment} />
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableBody>
                {upcomingAppointments.slice(0, 5).map((appointment) => (
                  <TableRow key={appointment.id}>
                    <TableCell>
                      <div className="font-medium">{appointment.patientName}</div>
                      <div className="hidden text-sm text-muted-foreground md:inline">
                        {appointment.doctorName}
                      </div>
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
