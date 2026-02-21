'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { AddEmployeeForm } from '@/components/employees/add-employee-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { Employee, EmployeeRole } from '@/lib/types';
import { useAppData } from '@/context/app-data-context';

export default function NewEmployeePage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { addEmployee } = useAppData();
    const currentUserRole = (searchParams.get('role') as EmployeeRole) || 'Admin';

    const handleAddEmployee = (newEmployeeData: Omit<Employee, 'id' | 'status' | 'lastLogin'>) => {
        addEmployee(newEmployeeData);
        router.push(`/employees?${searchParams.toString()}`);
    };

    return (
        <AppLayout>
            <div className="flex items-center gap-4">
                 <Button variant="outline" size="icon" className="h-7 w-7" asChild>
                    <Link href={`/employees?${searchParams.toString()}`}>
                        <ArrowLeft className="h-4 w-4" />
                        <span className="sr-only">Back</span>
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">New Employee Registration</h1>
                    <p className="text-muted-foreground">Fill out the form below to register a new employee.</p>
                </div>
            </div>
            
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>Employee Information</CardTitle>
                    <CardDescription>Please provide all the necessary details for the new employee.</CardDescription>
                </CardHeader>
                <CardContent>
                    <AddEmployeeForm 
                        currentUserRole={currentUserRole}
                        onAddEmployee={handleAddEmployee}
                    />
                </CardContent>
            </Card>

        </AppLayout>
    );
}
