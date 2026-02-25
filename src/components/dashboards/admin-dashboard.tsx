'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowUpRight, Bed, Pill, Users } from 'lucide-react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { useAppData } from '@/context/app-data-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


export function AdminDashboard() {
  const { patients, orders, inventory, beds } = useAppData();

  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const admissionYears = [...new Set(patients.map(p => new Date(p.admissionDate).getFullYear()))].sort((a, b) => b - a);
  
  if (admissionYears.length > 0 && !admissionYears.includes(selectedYear)) {
    // If current year has no data, default to latest year with data
    setSelectedYear(admissionYears[0]);
  }

  const monthlyAdmissions = patients
    .filter(p => new Date(p.admissionDate).getFullYear() === selectedYear)
    .reduce((acc, patient) => {
        const month = new Date(patient.admissionDate).getMonth(); // 0-indexed (0 for Jan)
        acc[month] = (acc[month] || 0) + 1;
        return acc;
    }, {} as Record<number, number>);

  const patientAdmissionsData = [
    { name: 'Jan', total: monthlyAdmissions[0] || 0 },
    { name: 'Feb', total: monthlyAdmissions[1] || 0 },
    { name: 'Mar', total: monthlyAdmissions[2] || 0 },
    { name: 'Apr', total: monthlyAdmissions[3] || 0 },
    { name: 'May', total: monthlyAdmissions[4] || 0 },
    { name: 'Jun', total: monthlyAdmissions[5] || 0 },
    { name: 'Jul', total: monthlyAdmissions[6] || 0 },
    { name: 'Aug', total: monthlyAdmissions[7] || 0 },
    { name: 'Sep', total: monthlyAdmissions[8] || 0 },
    { name: 'Oct', total: monthlyAdmissions[9] || 0 },
    { name: 'Nov', total: monthlyAdmissions[10] || 0 },
    { name: 'Dec', total: monthlyAdmissions[11] || 0 },
  ];

  const lowStockItems = inventory.filter(item => item.stock < item.reorderLevel);
  const occupiedBeds = beds.filter(bed => bed.status === 'Occupied').length;
  const bedOccupancyPercentage = beds.length > 0 ? Math.round((occupiedBeds / beds.length) * 100) : 0;
  const pendingOrders = orders.filter(o => o.status === 'Pending');
  const approvedOrders = orders.filter(o => o.status === 'Approved');

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patients.length}</div>
            <p className="text-xs text-muted-foreground">+2 since last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bed Occupancy</CardTitle>
            <Bed className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bedOccupancyPercentage}%</div>
            <p className="text-xs text-muted-foreground">{occupiedBeds} of {beds.length} beds occupied</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <Pill className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems.length}</div>
            <p className="text-xs text-muted-foreground">Items needing reorder</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-4 md:gap-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Patient Admissions Overview</CardTitle>
                <CardDescription>Monthly patient admissions for {selectedYear}.</CardDescription>
            </div>
            <Select value={String(selectedYear)} onValueChange={(value) => setSelectedYear(Number(value))}>
                <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                    {admissionYears.length > 0 ? (
                        admissionYears.map(year => (
                            <SelectItem key={year} value={String(year)}>{year}</SelectItem>
                        ))
                    ) : (
                        <SelectItem value={String(new Date().getFullYear())} disabled>{new Date().getFullYear()}</SelectItem>
                    )}
                </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={patientAdmissionsData}>
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                <Tooltip
                  cursor={{fill: 'hsl(var(--background))'}}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 'var(--radius)',
                  }}
                />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Order Requests</CardTitle>
              <CardDescription>
                {pendingOrders.length} pending requests need your approval.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/order-approvals">
                Review Orders
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingOrders.length}</div>
            <p className="text-xs text-muted-foreground">
              {approvedOrders.length} orders approved and awaiting delivery.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
