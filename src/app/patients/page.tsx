'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { useAppData } from '@/context/app-data-context';
import { Badge } from '@/components/ui/badge';
import { useSearchParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import type { Patient, EmployeeRole } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useState } from 'react';
import { AdmitPatientDialog } from '@/components/patients/admit-patient-dialog';
import { TransferPatientDialog } from '@/components/patients/transfer-patient-dialog';
import { ReAdmitPatientDialog } from '@/components/patients/re-admit-patient-dialog';

export default function PatientsPage() {
  const { patients, isDataLoaded, dischargePatient, employees, admitPatient, completeOpdVisit, toast } = useAppData();
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryString = searchParams.toString();
  const role = searchParams.get('role') as EmployeeRole | null;
  const currentUserId = searchParams.get('id');

  const [patientToAdmit, setPatientToAdmit] = useState<Patient | null>(null);
  const [patientToTransfer, setPatientToTransfer] = useState<Patient | null>(null);
  const [patientToReAdmit, setPatientToReAdmit] = useState<Patient | null>(null);

  const currentUser = employees.find(e => e.id === currentUserId);

  const patientsForDisplay =
    role === 'Doctor' && currentUser
      ? patients.filter(p => {
          const isOpdDoctor = p.opdDetails?.doctorName === currentUser.name;
          const isIpdDoctor = p.ipdDetails?.admittingDoctor === currentUser.name;
          return isOpdDoctor || isIpdDoctor;
        })
      : patients;


  const getAttendingDoctor = (patient: Patient) => {
    if (patient.visitType === 'IPD' && patient.ipdDetails) {
      return patient.ipdDetails.admittingDoctor || 'N/A';
    }
    if (patient.visitType === 'OPD' && patient.opdDetails) {
      return patient.opdDetails.doctorName || 'N/A';
    }
    return 'N/A';
  };

  const handleRowClick = (patientId: string) => {
    router.push(`/patients/${patientId.toLowerCase()}?${queryString}`);
  };

  const handleAdmitPatient = (patientId: string, ipdData: { ward: "General" | "Private" | "ICU", bedNumber: string, admittingDoctor?: string, advancePayment: number, provisionalDiagnosis: string }) => {
    admitPatient(patientId, ipdData);
    setPatientToAdmit(null);
  };

  const handleDischarge = (patient: Patient) => {
    const success = dischargePatient(patient.id);
    if (!success) {
      const balance = (patient.financials?.totalBilled || 0) - (patient.financials?.totalPaid || 0);
      toast({
        variant: 'destructive',
        title: 'Discharge Blocked: Pending Balance',
        description: `Cannot discharge ${patient.fullName}. There is an outstanding balance of ₹${balance.toFixed(2)}. Please clear dues before proceeding.`,
      });
    }
  }

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Patient Records</h1>
          <p className="text-muted-foreground">Maintain patient records, appointments, and billing information.</p>
        </div>
        {role === 'Receptionist' && (
          <Button asChild>
            <Link href={`/patients/new?${queryString}`}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Patient
            </Link>
          </Button>
        )}
      </div>

      <Card className="mt-6">
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Ward/Status</TableHead>
                <TableHead>Attending Doctor</TableHead>
                <TableHead>Admission Date</TableHead>
                {(role === 'Admin' || role === 'Receptionist') && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {!isDataLoaded ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-10" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    {(role === 'Admin' || role === 'Receptionist') && <TableCell><Skeleton className="h-9 w-44 ml-auto" /></TableCell>}
                  </TableRow>
                ))
              ) : (
                patientsForDisplay.map((patient) => {
                  const isDischarged = patient.ward === 'Discharged' || patient.ipdDetails?.status === 'Discharged';
                  return (
                    <TableRow key={patient.id} onClick={() => handleRowClick(patient.id)} className="cursor-pointer">
                      <TableCell className="font-medium">{patient.id}</TableCell>
                      <TableCell>{patient.fullName}</TableCell>
                      <TableCell>{patient.age}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={patient.ward === 'OPD' ? 'secondary' : (isDischarged) ? 'outline' : 'default'} 
                          className={(!isDischarged && patient.ward !== 'OPD') ? 'bg-accent text-accent-foreground' : ''}>
                            {isDischarged ? 'Discharged' : patient.ward}
                        </Badge>
                      </TableCell>
                      <TableCell>{getAttendingDoctor(patient)}</TableCell>
                      <TableCell>{patient.admissionDate ? format(new Date(patient.admissionDate), 'dd-MMM-yyyy') : 'N/A'}</TableCell>
                      {(role === 'Admin' || role === 'Receptionist') && (
                          <TableCell className="text-right space-x-2">
                              {isDischarged ? (
                                <Button variant="default" size="sm" onClick={(e) => { e.stopPropagation(); setPatientToReAdmit(patient); }}>New Visit</Button>
                              ) : (
                                <>
                                  {patient.visitType === 'IPD' && (
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                        <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>Discharge</Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Discharge {patient.fullName}?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                            This will mark the patient as discharged and free up their bed for cleaning. This action cannot be undone.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDischarge(patient)}>Confirm Discharge</AlertDialogAction>
                                        </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                  )}
                                  {patient.visitType === 'OPD' && (
                                      <>
                                          <AlertDialog>
                                              <AlertDialogTrigger asChild>
                                              <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>Discharge</Button>
                                              </AlertDialogTrigger>
                                              <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                                              <AlertDialogHeader>
                                                  <AlertDialogTitle>Complete OPD Visit for {patient.fullName}?</AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                  This will mark the patient's outpatient visit as complete. This patient can no longer be admitted.
                                                  </AlertDialogDescription>
                                              </AlertDialogHeader>
                                              <AlertDialogFooter>
                                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                  <AlertDialogAction onClick={() => completeOpdVisit(patient.id)}>Confirm</AlertDialogAction>
                                              </AlertDialogFooter>
                                              </AlertDialogContent>
                                          </AlertDialog>
                                          <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setPatientToAdmit(patient); }}>Admit</Button>
                                      </>
                                  )}
                                  <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setPatientToTransfer(patient); }}>Transfer</Button>
                                </>
                              )}
                          </TableCell>
                      )}
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <AdmitPatientDialog 
        patient={patientToAdmit}
        onAdmit={handleAdmitPatient}
        onOpenChange={(open) => !open && setPatientToAdmit(null)}
      />
      <TransferPatientDialog
        patient={patientToTransfer}
        onOpenChange={(open) => !open && setPatientToTransfer(null)}
      />
      <ReAdmitPatientDialog
        patient={patientToReAdmit}
        onOpenChange={(open) => !open && setPatientToReAdmit(null)}
      />
    </AppLayout>
  );
}
