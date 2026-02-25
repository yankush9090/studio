'use client';

import { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Employee } from '@/lib/types';
import { PlusCircle, Search, User, HeartPulse } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppData } from '@/context/app-data-context';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function EmployeesPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryString = searchParams.toString();

  const { employees, isDataLoaded } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');

  const handleRowClick = (employeeId: string) => {
    router.push(`/profile/${employeeId}?${searchParams.toString()}`);
  };

  const nursingStaff = employees.filter(e => e.role === 'Nurse' && e.name !== 'Nursing Station');
  const otherStaff = employees.filter(e => e.role !== 'Nurse');
  
  const lowerCaseQuery = searchQuery.toLowerCase();

  const filteredNursingStaff = nursingStaff.filter(
    (employee) =>
        employee.name.toLowerCase().includes(lowerCaseQuery) ||
        (employee.phone && employee.phone.toLowerCase().includes(lowerCaseQuery))
  );

  const filteredOtherStaff = otherStaff.filter(
    (employee) =>
      employee.name.toLowerCase().includes(lowerCaseQuery) ||
      (employee.email && employee.email.toLowerCase().includes(lowerCaseQuery))
  );


  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Employee Management</h1>
          <p className="text-muted-foreground">Manage employee profiles, roles, and permissions.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name or email..."
              className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[300px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button asChild>
            <Link href={`/employees/new?${queryString}`}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Employee
            </Link>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="staff" className="mt-6">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="staff">Staff</TabsTrigger>
          <TabsTrigger value="nurses">Nurses</TabsTrigger>
        </TabsList>
        <TabsContent value="staff" className="mt-4">
          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><User /> Administrative & Medical Staff</CardTitle>
                <CardDescription>Doctors, Admins, Pharmacists, and Receptionists. Click a row to view the profile.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Department</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!isDataLoaded ? (
                    [...Array(3)].map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      </TableRow>
                    ))
                  ) : (
                    filteredOtherStaff.map((employee) => (
                      <TableRow key={employee.id} onClick={() => handleRowClick(employee.id)} className="cursor-pointer">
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
                        <TableCell>{employee.department}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="nurses" className="mt-4">
           <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><HeartPulse /> Nursing Staff</CardTitle>
                <CardDescription>All registered nurses. Nurses use a shared login for the Nursing Station and do not have individual profiles.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>Phone</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!isDataLoaded ? (
                    [...Array(2)].map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      </TableRow>
                    ))
                  ) : (
                    filteredNursingStaff.map((employee) => (
                      <TableRow key={employee.id}>
                        <TableCell>
                          <div className="font-medium">{employee.name}</div>
                          <div className="text-sm text-muted-foreground">{employee.id}</div>
                        </TableCell>
                        <TableCell>{employee.department}</TableCell>
                        <TableCell>{employee.shift}</TableCell>
                        <TableCell>{employee.phone}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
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
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-44" />
          <Skeleton className="h-10 w-32" />
        </div>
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
