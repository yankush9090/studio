'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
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
import { employees, inventory, beds } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { useAppData } from '@/context/app-data-context';
import { Badge } from '@/components/ui/badge';
import { OrderConfirmationDialog } from './order-confirmation-dialog';
import type { Order } from '@/lib/types';

const patientAdmissionsData = [
    { name: 'Jan', total: 186 },
    { name: 'Feb', total: 205 },
    { name: 'Mar', total: 237 },
    { name: 'Apr', total: 173 },
    { name: 'May', total: 209 },
    { name: 'Jun', total: 214 },
    { name: 'Jul', total: 250 },
];

export function AdminDashboard() {
  const { patients, orders, approveOrderRequest } = useAppData();
  const [orderToConfirm, setOrderToConfirm] = useState<Order | null>(null);

  const lowStockItems = inventory.filter(item => item.stock < item.reorderLevel);
  const occupiedBeds = beds.filter(bed => bed.status === 'Occupied').length;
  const bedOccupancyPercentage = beds.length > 0 ? Math.round((occupiedBeds / beds.length) * 100) : 0;
  const activeEmployees = employees.filter(emp => emp.status === 'Active').length;
  const pendingOrders = orders.filter(o => o.status === 'Pending');

  const recentEmployeeActivity = [...employees]
    .sort((a, b) => new Date(b.lastLogin).getTime() - new Date(a.lastLogin).getTime())
    .slice(0, 5);

  const handleConfirmOrder = (orderId: string, dealerId: string) => {
    approveOrderRequest(orderId);
    // In a real app, you'd probably save the dealerId with the order
    console.log(`Order ${orderId} placed with dealer ${dealerId}`);
    setOrderToConfirm(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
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
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Employees on Duty</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeEmployees}</div>
            <p className="text-xs text-muted-foreground">Out of {employees.length} total employees</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-4 md:gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Patient Admissions Overview</CardTitle>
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
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Employee Activity</CardTitle>
              <CardDescription>Recent employee logins and status.</CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/employees">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableBody>
                {recentEmployeeActivity.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="font-medium">{employee.name}</div>
                      <div className="hidden text-sm text-muted-foreground md:inline">
                        {employee.role}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={employee.status === 'Active' ? 'default' : 'secondary'} className={employee.status === 'Active' ? 'bg-accent text-accent-foreground' : ''}>
                        {employee.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{employee.lastLogin}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pending Order Requests</CardTitle>
            <CardDescription>Requests from pharmacy that need approval.</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingOrders.length === 0 ? (
              <div className="flex items-center justify-center py-10 text-sm text-muted-foreground">No pending requests.</div>
            ) : (
              <Table>
                <TableBody>
                  {pendingOrders.slice(0, 4).map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div className="font-medium">{order.itemName}</div>
                        <div className="text-sm text-muted-foreground">Qty: {order.quantity} {order.unit}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" onClick={() => setOrderToConfirm(order)}>Approve</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
      <OrderConfirmationDialog 
        order={orderToConfirm}
        onConfirm={handleConfirmOrder}
        onOpenChange={(open) => !open && setOrderToConfirm(null)}
      />
    </div>
  );
}
