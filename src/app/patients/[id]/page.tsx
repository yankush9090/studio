'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAppData } from '@/context/app-data-context';
import { notFound, useParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export default function PatientDetailPage() {
    const { patients } = useAppData();
    const params = useParams();
    const patient = patients.find(p => p.id.toLowerCase() === (params.id as string)?.toLowerCase());

    if (!patient) {
        // This will show a 404 page, but it might flash the layout first.
        // For a better UX, you might want a loading state from useAppData.
        notFound();
    }

    return (
        <AppLayout>
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Patient Details: {patient.name}</h1>
                <p className="text-muted-foreground">ID: {patient.id}</p>
            </div>
            
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Personal Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                        <div className="flex justify-between"><span>Age:</span> <span className="font-medium">{patient.age}</span></div>
                        <div className="flex justify-between"><span>Gender:</span> <span className="font-medium">{patient.gender}</span></div>
                        <div className="flex justify-between"><span>Blood Type:</span> <span className="font-medium">{patient.bloodType}</span></div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Admission Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                        <div className="flex justify-between"><span>Admission Date:</span> <span className="font-medium">{format(new Date(patient.admissionDate), 'dd MMM yyyy')}</span></div>
                        <div className="flex justify-between items-center"><span>Ward:</span> <Badge variant={patient.ward === 'OPD' ? 'secondary' : 'default'}>{patient.ward}</Badge></div>
                        {patient.admissionFee != null && (
                             <div className="flex justify-between"><span>Admission Fee:</span> <span className="font-medium">₹{patient.admissionFee.toFixed(2)}</span></div>
                        )}
                        {patient.opdFee != null && (
                             <div className="flex justify-between"><span>OPD Fee:</span> <span className="font-medium">₹{patient.opdFee.toFixed(2)}</span></div>
                        )}
                    </CardContent>
                </Card>
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Medical History</CardTitle>
                        <CardDescription>A log of past diagnoses and treatments.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">No medical history available.</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Appointments</CardTitle>
                        <CardDescription>Upcoming and past appointments.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">No upcoming appointments.</p>
                    </CardContent>
                </Card>
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Billing Information</CardTitle>
                        <CardDescription>Invoices and payment history.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">No billing information available.</p>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
