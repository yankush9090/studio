'use client';

import { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Employee, EmployeeRole } from '@/lib/types';
import { PlusCircle, Search } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppData } from '@/context/app-data-context';
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';

const ALL_ROLES: EmployeeRole[] = ['Admin', 'Doctor', 'Nurse', 'Pharmacist', 'Receptionist'];

function EmployeesPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryString = searchParams.toString();
  // Default to 'Admin' for prototype robustness if role is not present
  const currentUserRole = (searchParams.get('role') as EmployeeRole) || 'Admin';

  const { employees, isDataLoaded } = useAppData();
  const [roleFilter, setRoleFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const handleRowClick = (employeeId: string) => {
    router.push(`/profile/${employeeId}?${searchParams.toString()}`);
  };

  const filteredEmployees = employees.filter(
    (employee) => {
      const roleMatch = roleFilter === 'All' || employee.role === roleFilter;
      const query = searchQuery.toLowerCase();
      const searchMatch = 
        employee.name.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query);
      return roleMatch && searchMatch;
    }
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
              placeholder="Search..."
              className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[300px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Roles</SelectItem>
              {ALL_ROLES.map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button asChild>
            <Link href={`/employees/new?${queryString}`}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Employee
            </Link>
          </Button>
        </div>
      </div>

      <Card className="mt-6">
        <CardContent className="pt-6">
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
                [...Array(5)].map((_, i) => (
                   <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  </TableRow>
                ))
              ) : (
                filteredEmployees.map((employee) => (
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
