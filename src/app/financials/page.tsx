
'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppData } from '@/context/app-data-context';
import { DollarSign, Banknote, CreditCard, Smartphone, Shield, Building } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import type { PaymentMode } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function FinancialsPage() {
    const { transactions, employees, patients, isDataLoaded } = useAppData();
    const { toast } = useToast();

    const today = new Date();
    const todayStart = new Date(today.setHours(0, 0, 0, 0));

    const dailyTransactions = (transactions || []).filter(t => new Date(t.date) >= todayStart);
    
    const dailyRevenue = dailyTransactions.reduce((acc, t) => acc + t.amount, 0);

    const paymentModeData = dailyTransactions.reduce((acc, t) => {
        const mode = t.paymentMode;
        if (!acc[mode]) {
            acc[mode] = 0;
        }
        acc[mode] += t.amount;
        return acc;
    }, {} as Record<PaymentMode, number>);

    const chartData = Object.entries(paymentModeData).map(([name, value]) => ({ name, value }));

    const getStaffName = (id: string) => employees.find(e => e.id === id)?.name || 'Unknown';
    const getPatientName = (id: string) => patients.find(p => p.id === id)?.fullName || 'Unknown';

    const handleCloseSession = () => {
        toast({
            title: "Daily Session Closed",
            description: "Financial transactions for today have been locked. Reports are being generated."
        })
    }

    const StatCard = ({ title, value, icon: Icon, description }: { title: string; value: string; icon: React.ElementType; description: string }) => (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground">{description}</p>
            </CardContent>
        </Card>
    );

    return (
        <AppLayout>
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Financial Dashboard</h1>
                    <p className="text-muted-foreground">Real-time overview of today's financial activities.</p>
                </div>
                <Button onClick={handleCloseSession} disabled={!isDataLoaded}>Close Daily Session</Button>
            </div>
            
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                 <StatCard title="Total Revenue (Today)" value={`₹${dailyRevenue.toLocaleString()}`} icon={DollarSign} description="From all payment sources" />
                 <StatCard title="Cash Payments" value={`₹${(paymentModeData['Cash'] || 0).toLocaleString()}`} icon={Banknote} description="Total cash collected" />
                 <StatCard title="Card/UPI/Wallet" value={`₹${((paymentModeData['Card'] || 0) + (paymentModeData['UPI'] || 0)).toLocaleString()}`} icon={CreditCard} description="Digital payments" />
                 <StatCard title="Insurance/Corporate" value={`₹${((paymentModeData['Insurance'] || 0) + (paymentModeData['Corporate'] || 0)).toLocaleString()}`} icon={Shield} description="Bills to be claimed" />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-5">
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Transactions</CardTitle>
                        <CardDescription>A log of the last 10 financial transactions handled today.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {!isDataLoaded ? <Skeleton className="h-64 w-full"/> : (
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Patient</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Mode</TableHead>
                                        <TableHead>Handled By</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {dailyTransactions.slice(0, 10).map(t => (
                                        <TableRow key={t.id}>
                                            <TableCell>
                                                <div className="font-medium">{getPatientName(t.patientId)}</div>
                                                <div className="text-xs text-muted-foreground">{t.patientId}</div>
                                            </TableCell>
                                            <TableCell><Badge variant="outline">{t.type}</Badge></TableCell>
                                            <TableCell>₹{t.amount.toLocaleString()}</TableCell>
                                            <TableCell>{t.paymentMode}</TableCell>
                                            <TableCell>{getStaffName(t.handlerId)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
                 <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Payment Mode Breakdown</CardTitle>
                        <CardDescription>Distribution of revenue by payment type.</CardDescription>
                    </CardHeader>
                    <CardContent>
                       {!isDataLoaded ? <Skeleton className="h-64 w-full"/> : (
                         <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} />
                                <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ backgroundColor: 'hsl(var(--background))' }} />
                                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                       )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
