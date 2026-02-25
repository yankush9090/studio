'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAppData } from '@/context/app-data-context';
import { useSearchParams } from 'next/navigation';
import type { Patient, Employee } from '@/lib/types';
import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AddVitalsDialog } from '@/components/nursing/add-vitals-dialog';
import { AddNoteDialog } from '@/components/nursing/add-note-dialog';
import { PatientHandoverDialog } from '@/components/nursing/patient-handover-dialog';
import { HeartPulse, FilePenLine, UserRoundCheck, BedDouble, Users, UserX, ClipboardList, Building } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function NursingStationPage() {
  const { patients, employees, beds, isDataLoaded } = useAppData();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const [patientForVitals, setPatientForVitals] = useState<Patient | null>(null);
  const [patientForNote, setPatientForNote] = useState<Patient | null>(null);
  const [patientForHandover, setPatientForHandover] = useState<Patient | null>(null);

  const admittedPatients = patients.filter(
    p => p.visitType === 'IPD' && p.ipdDetails?.status === 'Admitted'
  );

  const opdPatients = patients.filter(p => p.visitType === 'OPD' && p.ward !== 'Discharged');

  // Stats calculation
  const totalAdmitted = admittedPatients.length;
  const totalOpd = opdPatients.length;
  const totalBedsOccupied = beds.filter(b => b.status === 'Occupied').length;
  const unassignedPatientsCount = admittedPatients.filter(p => !p.ipdDetails?.assignedNurseId).length + opdPatients.filter(p => !p.opdDetails?.assignedNurseId).length;


  // Grouping patients by floor
  const patientsByFloor = admittedPatients.reduce((acc, patient) => {
    if (!patient.ipdDetails?.bedNumber) return acc;
    const bed = beds.find(b => b.id === patient.ipdDetails!.bedNumber);
    if (!bed) return acc;
    
    const floorKey = `Floor ${bed.floor}`;
    if (!acc[floorKey]) {
      acc[floorKey] = [];
    }
    acc[floorKey].push(patient);
    return acc;
  }, {} as Record<string, Patient[]>);
  
  // Add OPD as its own "floor" for tabbing purposes
  patientsByFloor['OPD'] = opdPatients;

  // Sort floors numerically, and keep OPD at the end
  const sortedFloors = Object.keys(patientsByFloor)
    .filter(key => key.startsWith('Floor'))
    .sort((a, b) => {
        const floorA = parseInt(a.replace('Floor ', ''));
        const floorB = parseInt(b.replace('Floor ', ''));
        return floorA - floorB;
    });

  const floorOrder = [...sortedFloors, 'OPD'];


  const getAssignedNurseName = (nurseId?: string) => {
    if (!nurseId) return <span className="text-muted-foreground">Unassigned</span>;
    return employees.find(e => e.id === nurseId)?.name || <span className="text-destructive">Unknown Nurse</span>;
  };

  const IpdPatientTable = ({ patientList }: { patientList: Patient[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Patient Name</TableHead>
          <TableHead>Bed</TableHead>
          <TableHead>Admitting Doctor</TableHead>
          <TableHead>Assigned Nurse</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isDataLoaded && patientList.length > 0 ? (
          patientList.map(patient => (
            <TableRow key={patient.id}>
              <TableCell className="font-medium">
                <Link href={`/patients/${patient.id}?${queryString}`} className="hover:underline">
                  {patient.fullName}
                </Link>
                <div className="text-xs text-muted-foreground">{patient.id}</div>
              </TableCell>
              <TableCell>{patient.ipdDetails?.bedNumber}</TableCell>
              <TableCell>{patient.ipdDetails?.admittingDoctor || 'N/A'}</TableCell>
              <TableCell>{getAssignedNurseName(patient.ipdDetails?.assignedNurseId)}</TableCell>
              <TableCell className="text-right space-x-2">
                <Button variant="outline" size="sm" onClick={() => setPatientForVitals(patient)}>
                  <HeartPulse className="mr-2 h-4 w-4" /> Vitals
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPatientForNote(patient)}>
                  <FilePenLine className="mr-2 h-4 w-4" /> Note
                </Button>
                <Button variant="default" size="sm" onClick={() => setPatientForHandover(patient)}>
                  <UserRoundCheck className="mr-2 h-4 w-4" /> {patient.ipdDetails?.assignedNurseId ? 'Handover' : 'Assign Nurse'}
                </Button>
              </TableCell>
            </TableRow>
          ))
        ) : (
          [...Array(3)].map((_, i) => (
             <TableRow key={i}>
                <TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell>
             </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
  
  const OpdPatientTable = ({ patientList }: { patientList: Patient[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Patient Name</TableHead>
          <TableHead>Department</TableHead>
          <TableHead>Consulting Doctor</TableHead>
          <TableHead>Assigned Nurse</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isDataLoaded && patientList.length > 0 ? (
          patientList.map(patient => (
            <TableRow key={patient.id}>
              <TableCell className="font-medium">
                <Link href={`/patients/${patient.id}?${queryString}`} className="hover:underline">
                  {patient.fullName}
                </Link>
                <div className="text-xs text-muted-foreground">{patient.id}</div>
              </TableCell>
              <TableCell>{patient.opdDetails?.department}</TableCell>
              <TableCell>{patient.opdDetails?.doctorName || 'N/A'}</TableCell>
              <TableCell>{getAssignedNurseName(patient.opdDetails?.assignedNurseId)}</TableCell>
              <TableCell className="text-right space-x-2">
                 <Button variant="outline" size="sm" onClick={() => setPatientForVitals(patient)}>
                  <HeartPulse className="mr-2 h-4 w-4" /> Vitals
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPatientForNote(patient)}>
                  <FilePenLine className="mr-2 h-4 w-4" /> Note
                </Button>
                <Button variant="default" size="sm" onClick={() => setPatientForHandover(patient)}>
                  <UserRoundCheck className="mr-2 h-4 w-4" /> {patient.opdDetails?.assignedNurseId ? 'Handover' : 'Assign Nurse'}
                </Button>
              </TableCell>
            </TableRow>
          ))
        ) : (
          [...Array(3)].map((_, i) => (
             <TableRow key={i}>
                <TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell>
             </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );


  return (
    <AppLayout>
      <div className="flex items-center gap-2">
        <HeartPulse className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">Nursing Station</h1>
      </div>
      <p className="text-muted-foreground">Central hub for managing in-patient care, vitals, and shift handovers, organized by floor.</p>
      
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Admitted Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isDataLoaded ? (
              <div className="text-2xl font-bold">{totalAdmitted}</div>
            ) : (
              <Skeleton className="h-8 w-12" />
            )}
            <p className="text-xs text-muted-foreground">Currently in IPD</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">OPD Patients</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isDataLoaded ? (
              <div className="text-2xl font-bold">{totalOpd}</div>
            ) : (
              <Skeleton className="h-8 w-12" />
            )}
            <p className="text-xs text-muted-foreground">Under nursing observation</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Beds Occupied</CardTitle>
            <BedDouble className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isDataLoaded ? (
                <div className="text-2xl font-bold">{totalBedsOccupied} / {beds.length}</div>
            ) : (
                <Skeleton className="h-8 w-20" />
            )}
            <p className="text-xs text-muted-foreground">Total bed occupancy</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unassigned Patients</CardTitle>
            <UserX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isDataLoaded ? (
              <div className="text-2xl font-bold">{unassignedPatientsCount}</div>
            ) : (
                <Skeleton className="h-8 w-12" />
            )}
            <p className="text-xs text-muted-foreground">Require nurse assignment</p>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue={floorOrder[0]} className="mt-6">
        <TabsList className="grid w-full grid-cols-5 md:w-[600px]">
          {floorOrder.map(floor => (
            <TabsTrigger key={floor} value={floor}>{floor} ({patientsByFloor[floor]?.length || 0})</TabsTrigger>
          ))}
        </TabsList>

        {floorOrder.map(floor => (
            <TabsContent key={floor} value={floor} className="mt-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            {floor === 'OPD' ? <ClipboardList /> : <Building />} 
                            {floor === 'OPD' ? 'OPD - Nurse Assigned' : `${floor}`}
                        </CardTitle>
                        <CardDescription>{floor === 'OPD' ? 'Outpatients requiring nursing assistance.' : `Patients currently admitted on ${floor}.`}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {(patientsByFloor[floor]?.length || 0) === 0 ? (
                             <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
                                <p className="font-semibold">No Patients</p>
                                <p className="text-sm text-muted-foreground">There are no patients in this section.</p>
                            </div>
                        ) : (
                           floor === 'OPD' 
                            ? <OpdPatientTable patientList={patientsByFloor[floor]} />
                            : <IpdPatientTable patientList={patientsByFloor[floor]} />
                        )}
                    </CardContent>
                </Card>
            </TabsContent>
        ))}
      </Tabs>
      
      <AddVitalsDialog 
          patient={patientForVitals} 
          employees={employees}
          onOpenChange={open => !open && setPatientForVitals(null)} 
      />
      <AddNoteDialog 
          patient={patientForNote} 
          employees={employees}
          onOpenChange={open => !open && setPatientForNote(null)} 
      />
      <PatientHandoverDialog 
          patient={patientForHandover} 
          onOpenChange={open => !open && setPatientForHandover(null)}
      />

    </AppLayout>
  );
}
