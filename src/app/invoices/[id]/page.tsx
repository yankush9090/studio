'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { useAppData } from '@/context/app-data-context';
import { notFound, useParams, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Printer, ArrowLeft, Stethoscope } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

function InvoicePageContents() {
    const params = useParams();
    const searchParams = useSearchParams();
    const { bills, patients, employees } = useAppData();

    const billId = params.id as string;
    
    const bill = bills.find(b => b.id === billId);
    const patient = bill ? patients.find(p => p.id === bill.patientId) : undefined;
    const pharmacist = bill ? employees.find(e => e.id === bill.pharmacistId) : undefined;
    const nurse = bill && bill.collectedByNurseId ? employees.find(e => e.id === bill.collectedByNurseId) : undefined;

    if (!bill || !patient) {
        // This case is handled by the parent component with notFound()
        return null;
    }
    
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="app-layout-container">
            <style jsx global>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .printable-invoice, .printable-invoice * {
                        visibility: visible;
                    }
                    .printable-invoice {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    .no-print {
                        display: none;
                    }
                    /* This is a bit of a hack to hide the main app layout during print */
                    .app-layout-container {
                        display: block !important;
                    }
                    .app-layout-container > div:first-child {
                        display: none;
                    }
                }
            `}</style>
            <div className="no-print flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" className="h-7 w-7" asChild>
                        <Link href={`/invoices?${searchParams.toString()}`}>
                            <ArrowLeft className="h-4 w-4" />
                            <span className="sr-only">Back to Invoices</span>
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Invoice #{bill.invoiceNumber}</h1>
                        <p className="text-muted-foreground">Generated on {format(new Date(bill.date), 'dd MMM yyyy, hh:mm a')}</p>
                    </div>
                </div>
                <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Print Invoice</Button>
            </div>

            <Card className="mt-6 printable-invoice">
                <CardHeader>
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <div className="flex items-center gap-2 font-bold text-2xl text-primary">
                                <Stethoscope className="h-8 w-8" />
                                <span>MediTrack Pro</span>
                            </div>
                            <p className="text-xs text-muted-foreground">123 Medi-Tech Avenue, Health City, Mumbai, India</p>
                            <p className="text-xs text-muted-foreground">Phone: +91 98765 43210 | Email: contact@meditrack.pro</p>
                        </div>
                        <div className="text-right">
                            <h2 className="text-2xl font-bold">Invoice</h2>
                            <p className="text-sm">Invoice #: <span className="font-medium">{bill.invoiceNumber}</span></p>
                            <p className="text-sm">Date: <span className="font-medium">{format(new Date(bill.date), 'dd MMM yyyy')}</span></p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h4 className="font-semibold">Billed to:</h4>
                            <p>{patient.fullName}</p>
                            <p className="text-sm text-muted-foreground">Age: {patient.age}, Gender: {patient.gender}</p>
                            <p className="text-sm text-muted-foreground">ID: {patient.id}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold">Prescribed by:</h4>
                            <p>{bill.doctorName}</p>
                        </div>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                        <h4 className="font-semibold">Items:</h4>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Item</TableHead>
                                    <TableHead className="text-center">Qty</TableHead>
                                    <TableHead className="text-right">Price</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {bill.items.map(item => (
                                    <TableRow key={item.itemId}>
                                        <TableCell>
                                            <div>{item.name}</div>
                                            <div className="text-xs text-muted-foreground">{item.brand}</div>
                                        </TableCell>
                                        <TableCell className="text-center">{item.quantity}</TableCell>
                                        <TableCell className="text-right">₹{item.unitPrice.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">₹{item.total.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    <Separator />
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                        <div className="text-right">Subtotal:</div>
                        <div className="text-right font-medium">₹{bill.subTotal.toFixed(2)}</div>

                        <div className="text-right">Discount:</div>
                        <div className="text-right font-medium text-destructive">- ₹{bill.discountAmount.toFixed(2)}</div>
                        
                        <div className="text-right">GST:</div>
                        <div className="text-right font-medium">₹{bill.gstAmount.toFixed(2)}</div>

                        <div className="text-right font-bold text-lg">Grand Total:</div>
                        <div className="text-right font-bold text-lg">₹{bill.grandTotal.toFixed(2)}</div>
                    </div>
                    <Separator />
                    <div className="text-center text-sm text-muted-foreground">
                        <p>Pharmacist: {pharmacist?.name || 'N/A'} (ID: {bill.pharmacistId})</p>
                        {nurse && <p>Medicines Collected By: {nurse.name}</p>}
                        <p>Payment Mode: {bill.paymentMode}</p>
                        <p className="font-semibold mt-2">No Return/Exchange on medicines.</p>
                        <p>Store medicines as per instructions.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function InvoicePageSkeleton() {
    return (
        <div>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-7 w-7 rounded-md" />
                    <div>
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="mt-2 h-5 w-64" />
                    </div>
                </div>
                <Skeleton className="h-10 w-32" />
            </div>
            <Card className="mt-6">
                <CardHeader>
                    <Skeleton className="h-7 w-1/3" />
                    <Skeleton className="h-5 w-2/5" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-[400px] w-full" />
                </CardContent>
            </Card>
        </div>
    )
}

export default function InvoicePage() {
    const { isDataLoaded, bills } = useAppData();
    const params = useParams();
    
    // This wrapper component ensures hooks are used unconditionally
    // before we decide to render the page or a notFound error.
    if (!isDataLoaded) {
        return (
            <AppLayout>
                <InvoicePageSkeleton />
            </AppLayout>
        )
    }

    const billExists = bills.some(b => b.id === params.id);
    if (!billExists) {
        notFound();
    }
    
    return (
        <AppLayout>
            <InvoicePageContents />
        </AppLayout>
    )
}
