'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { employees as initialEmployees } from '@/lib/data';
import type { Employee, EmployeeRole } from '@/lib/types';
import { PlusCircle, ArrowRight } from 'lucide-react';
import { AddEmployeeForm } from '@/components/employees/add-employee-form';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';


function EmployeesPageContent() {
  const searchParams = useSearchParams();
  // Default to 'Admin' for prototype robustness if role is not present
  const currentUserRole = (searchParams.get('role') as EmployeeRole) || 'Admin';

  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleAddEmployee = (newEmployeeData: Omit<Employee, 'id' | 'status' | 'lastLogin'>) => {
    const newEmployee: Employee = {
      ...newEmployeeData,
      id: `EMP${(employees.length + 1).toString().padStart(3, '0')}`,
      status: 'Active',
      lastLogin: new Date().toLocaleDateString(),
    };
    setEmployees(prev => [...prev, newEmployee]);
    setIsDialogOpen(false);
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Employee Management</h1>
          <p className="text-muted-foreground">Manage employee profiles, roles, and permissions.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Employee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Employee</DialogTitle>
            </DialogHeader>
            <AddEmployeeForm
              currentUserRole={currentUserRole}
              onAddEmployee={handleAddEmployee}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="mt-6">
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    <div className="font-medium">{employee.name}</div>
                    <div className="text-sm text-muted-foreground">{employee.email}</div>
                  </TableCell>
                  <TableCell>{employee.role}</TableCell>
                  <TableCell>
                    <Badge variant={employee.status === 'Active' ? 'default' : 'secondary'} className={employee.status === 'Active' ? 'bg-accent text-accent-foreground' : ''}>
                      {employee.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{employee.lastLogin}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" size="icon">
                      <Link href={`/profile/${employee.id}`}>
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
    </>
  );
}

function EmployeesPageSkeleton() {
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-64" />
          <Skeleton className="mt-2 h-5 w-96" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <Card className="mt-6">
        <CardContent className="pt-6">
          <Skeleton className="h-96 w-full" />
        </CardContent>
      </Card>
    </>
  );
}

export default function EmployeesPage() {
  return (
    <AppLayout>
      <Suspense fallback={<EmployeesPageSkeleton />}>
        <EmployeesPageContent />
      </Suspense>
    </AppLayout>
  );
}
