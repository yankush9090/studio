'use client';

import { useState } from 'react';
import { useAppData } from '@/context/app-data-context';
import { useSearchParams } from 'next/navigation';
import type { Patient } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { AddVitalsDialog } from '@/components/nursing/add-vitals-dialog';
import { AddNoteDialog } from '@/components/nursing/add-note-dialog';
import { PatientHandoverDialog } from '@/components/nursing/patient-handover-dialog';
import { Bed, Users, FilePenLine, UserRoundCheck, HeartPulse } from 'lucide-react';
import Link from 'next/link';

export function NurseDashboard() {
  const { patients, isDataLoaded } = useAppData();
  const searchParams = useSearchParams();
  const currentUserId = searchParams.get('id');
  const queryString = searchParams.toString();

  const [patientForVitals, setPatientForVitals] = useState<Patient | null>(null);
  const [patientForNote, setPatientForNote] = useState<Patient | null>(null);
  const [patientForHandover, setPatientForHandover] = useState<Patient | null>(null);

  const myPatients = patients.filter(
    p => p.ipdDetails?.assignedNurseId === currentUserId && p.ipdDetails.status === 'Admitted'
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Nurse Workstation</h1>
      
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Assigned Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myPatients.length}</div>
            <p className="text-xs text-muted-foreground">In-patients currently under your care.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vitals Recorded</CardTitle>
            <HeartPulse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {myPatients.reduce((acc, p) => acc + (p.medicalRecord?.vitals?.length || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">Across all your assigned patients.</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Patient Care Hub</CardTitle>
          <CardDescription>Manage vitals, notes, and handovers for your assigned patients.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient Name</TableHead>
                <TableHead>Bed</TableHead>
                <TableHead>Admitting Doctor</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isDataLoaded && myPatients.length > 0 ? (
                myPatients.map(patient => (
                  <TableRow key={patient.id}>
                    <TableCell className="font-medium">
                      <Link href={`/patients/${patient.id}?${queryString}`} className="hover:underline">
                        {patient.fullName}
                      </Link>
                    </TableCell>
                    <TableCell>{patient.ipdDetails?.bedNumber}</TableCell>
                    <TableCell>{patient.ipdDetails?.admittingDoctor || 'N/A'}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm" onClick={() => setPatientForVitals(patient)}>
                        <HeartPulse className="mr-2 h-4 w-4" /> Vitals
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setPatientForNote(patient)}>
                        <FilePenLine className="mr-2 h-4 w-4" /> Note
                      </Button>
                      <Button variant="default" size="sm" onClick={() => setPatientForHandover(patient)}>
                        <UserRoundCheck className="mr-2 h-4 w-4" /> Handover
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    {isDataLoaded ? "No patients assigned to you." : "Loading patient data..."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {currentUserId && (
        <>
            <AddVitalsDialog 
                patient={patientForVitals} 
                onOpenChange={open => !open && setPatientForVitals(null)} 
            />
            <AddNoteDialog 
                patient={patientForNote} 
                nurseId={currentUserId}
                onOpenChange={open => !open && setPatientForNote(null)} 
            />
            <PatientHandoverDialog 
                patient={patientForHandover} 
                currentNurseId={currentUserId}
                onOpenChange={open => !open && setPatientForHandover(null)}
            />
        </>
      )}

    </div>
  );
}
