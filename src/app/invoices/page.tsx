'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAppData } from '@/context/app-data-context';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter, useSearchParams } from 'next/navigation';
import { format } from 'date-fns';
import { FileText } from 'lucide-react';

export default function InvoicesPage() {
  const { bills, isDataLoaded } = useAppData();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleRowClick = (billId: string) => {
    router.push(`/invoices/${billId}?${searchParams.toString()}`);
  }

  // Sort bills by date, most recent first
  const sortedBills = [...bills].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">All Invoices</h1>
          <p className="text-muted-foreground">View and manage all generated invoices.</p>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileText /> Invoice History</CardTitle>
            <CardDescription>A record of all bills generated in the system. Click a row to view details.</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!isDataLoaded ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-5 w-16" /></TableCell>
                  </TableRow>
                ))
              ) : sortedBills.length > 0 ? (
                sortedBills.map((bill) => (
                  <TableRow key={bill.id} onClick={() => handleRowClick(bill.id)} className="cursor-pointer">
                    <TableCell className="font-medium">{bill.invoiceNumber}</TableCell>
                    <TableCell>
                        <div>{bill.patientName}</div>
                        <div className="text-xs text-muted-foreground">{bill.patientId}</div>
                    </TableCell>
                    <TableCell>{format(new Date(bill.date), "dd MMM yyyy, hh:mm a")}</TableCell>
                    <TableCell>{bill.doctorName}</TableCell>
                    <TableCell className="text-right font-medium">₹{bill.grandTotal.toFixed(2)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No invoices found.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
