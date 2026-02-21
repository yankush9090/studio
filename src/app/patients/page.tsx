'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useAppData } from '@/context/app-data-context';
import { Badge } from '@/components/ui/badge';
import { useSearchParams } from 'next/navigation';

export default function PatientsPage() {
  const { patients } = useAppData();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Patient Records</h1>
          <p className="text-muted-foreground">Maintain patient records, appointments, and billing information.</p>
        </div>
        <Button asChild>
          <Link href={`/patients/new?${queryString}`}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Patient
          </Link>
        </Button>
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
                <TableHead>Admission Date</TableHead>
                <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patients.map((patient) => (
                <TableRow key={patient.id}>
                  <TableCell className="font-medium">{patient.id}</TableCell>
                  <TableCell>{patient.fullName}</TableCell>
                  <TableCell>{patient.age}</TableCell>
                  <TableCell>
                    <Badge variant={patient.ward === 'OPD' ? 'secondary' : 'default'} className={patient.ward !== 'OPD' ? 'bg-accent text-accent-foreground' : ''}>
                        {patient.ward}
                    </Badge>
                  </TableCell>
                  <TableCell>{patient.admissionDate}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" size="icon">
                      <Link href={`/patients/${patient.id.toLowerCase()}?${queryString}`}>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
