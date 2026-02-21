'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { AddPatientForm } from '@/components/patients/add-patient-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewPatientPage() {
    const searchParams = useSearchParams();

    return (
        <AppLayout>
            <div className="flex items-center gap-4">
                 <Button variant="outline" size="icon" className="h-7 w-7" asChild>
                    <Link href={`/patients?${searchParams.toString()}`}>
                        <ArrowLeft className="h-4 w-4" />
                        <span className="sr-only">Back</span>
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">New Patient Registration</h1>
                    <p className="text-muted-foreground">Fill out the form below to register a new patient.</p>
                </div>
            </div>
            
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>Patient Information</CardTitle>
                    <CardDescription>Please provide all the necessary details for the new patient.</CardDescription>
                </CardHeader>
                <CardContent>
                    <AddPatientForm />
                </CardContent>
            </Card>

        </AppLayout>
    );
}
