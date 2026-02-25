'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useAppData } from '@/context/app-data-context';
import type { Bill, BillItem, Patient, PaymentMode } from '@/lib/types';
import { PlusCircle, Trash2, Loader2, Badge } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Combobox, type ComboboxOption } from '@/components/ui/combobox';

export default function BillingPage() {
    const { inventory, patients, addBill, employees } = useAppData();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();

    const pharmacistId = searchParams.get('id') || 'UNKNOWN';

    const [patientId, setPatientId] = useState('');
    const [foundPatient, setFoundPatient] = useState<Patient | null>(null);
    const [doctorName, setDoctorName] = useState('');
    const [collectedByNurseId, setCollectedByNurseId] = useState('');
    const [cart, setCart] = useState<BillItem[]>([]);
    
    const [selectedItemId, setSelectedItemId] = useState('');
    const [quantity, setQuantity] = useState<number | ''>(1);

    const [discount, setDiscount] = useState(0);
    const [paymentMode, setPaymentMode] = useState<PaymentMode>('Cash');
    const [transactionId, setTransactionId] = useState('');
    
    const [isLoading, setIsLoading] = useState(false);

    const doctors = employees.filter(emp => emp.role === 'Doctor');
    const doctorOptions: ComboboxOption[] = doctors.map(doctor => ({
        value: doctor.name,
        label: doctor.name,
    }));
    const nurses = employees.filter(emp => emp.role === 'Nurse');
    const nurseOptions: ComboboxOption[] = nurses.map(nurse => ({
        value: nurse.id,
        label: nurse.name,
    }));

    const selectedItem = inventory.find(i => i.id === selectedItemId);

    const handlePatientIdBlur = () => {
        if (!patientId) {
            setFoundPatient(null);
            return;
        }
        const patient = patients.find(p => p.id.toLowerCase() === patientId.toLowerCase().trim());
        if (patient) {
            setFoundPatient(patient);
        } else {
            setFoundPatient(null);
            toast({
                variant: 'destructive',
                title: 'Patient Not Found',
                description: `No patient found with ID: ${patientId}`,
            });
        }
    };

    const handleAddItemToCart = () => {
        const numQuantity = Number(quantity);
        if (!selectedItem || numQuantity <= 0) {
            toast({ variant: 'destructive', title: 'Invalid Item', description: 'Please select a valid item and quantity.' });
            return;
        }

        if (numQuantity > selectedItem.stock) {
            toast({ variant: 'destructive', title: 'Out of Stock', description: `Only ${selectedItem.stock} units available.` });
            return;
        }

        const existingCartItemIndex = cart.findIndex(item => item.itemId === selectedItemId);
        const unitPrice = selectedItem.mrp; // Assuming MRP is the unit price for now
        
        if (existingCartItemIndex > -1) {
            const newCart = [...cart];
            newCart[existingCartItemIndex].quantity += numQuantity;
            newCart[existingCartItemIndex].total = newCart[existingCartItemIndex].quantity * unitPrice;
            setCart(newCart);
        } else {
            setCart([...cart, {
                itemId: selectedItem.id,
                name: selectedItem.name,
                brand: selectedItem.brand,
                quantity: numQuantity,
                mrp: selectedItem.mrp,
                unitPrice,
                gst: selectedItem.gst,
                total: numQuantity * unitPrice,
            }]);
        }
        setSelectedItemId('');
        setQuantity(1);
    };

    const handleRemoveFromCart = (itemId: string) => {
        setCart(cart.filter(item => item.itemId !== itemId));
    };

    const subTotal = cart.reduce((acc, item) => acc + item.total, 0);
    const gstAmount = cart.reduce((acc, item) => acc + (item.total * (item.gst / 100)), 0);
    const grandTotal = subTotal - discount + gstAmount;

    const handleGenerateBill = () => {
        if (cart.length === 0 || !foundPatient || !doctorName) {
            toast({ variant: 'destructive', title: 'Missing Information', description: 'Please find a patient, select a doctor, and add items to the bill.' });
            return;
        }
        setIsLoading(true);

        const newBillData: Omit<Bill, 'id' | 'invoiceNumber' | 'date'> = {
            patientId: foundPatient.id,
            patientName: foundPatient.fullName,
            doctorName,
            pharmacistId,
            collectedByNurseId: collectedByNurseId || undefined,
            items: cart,
            subTotal,
            discountAmount: discount,
            gstAmount,
            grandTotal,
            paymentMode,
            transactionId: transactionId || undefined,
        };
        
        const newBill = addBill(newBillData);

        toast({ title: 'Invoice Generated', description: 'Redirecting to invoice page...' });

        // Redirect to the new invoice page
        router.push(`/invoices/${newBill.id}?${searchParams.toString()}`);

        // Reset form - this happens automatically on navigation, but good practice
        setPatientId('');
        setFoundPatient(null);
        setDoctorName('');
        setCart([]);
        setDiscount(0);
        setIsLoading(false);
    };

    return (
        <AppLayout>
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Create Bill</h1>
                <p className="text-muted-foreground">Create a new bill for a patient and dispense medicines.</p>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Bill Details</CardTitle>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="patientId">Patient ID</Label>
                                <Input
                                    id="patientId"
                                    placeholder="Enter Patient ID (e.g., PAT0001)"
                                    value={patientId}
                                    onChange={e => setPatientId(e.target.value)}
                                    onBlur={handlePatientIdBlur}
                                />
                                {foundPatient && (
                                    <div className="text-sm text-muted-foreground mt-2 p-2 bg-secondary rounded-md space-y-1">
                                        <p className="font-semibold">{foundPatient.fullName}</p>
                                        <p>Age: {foundPatient.age}, Blood Type: {foundPatient.bloodGroup}</p>
                                        {foundPatient.insurance?.provider && <p className="text-primary font-medium">Insured: {foundPatient.insurance.provider}</p>}
                                    </div>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="doctorName">Prescribing Doctor</Label>
                                <Combobox
                                    options={doctorOptions}
                                    value={doctorName}
                                    onValueChange={setDoctorName}
                                    placeholder="Select a doctor"
                                    searchPlaceholder="Search for a doctor..."
                                    noResultsMessage="No doctor found."
                                />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="collectedByNurseId">Collected By (Nurse)</Label>
                                <Combobox
                                    options={nurseOptions}
                                    value={collectedByNurseId}
                                    onValueChange={setCollectedByNurseId}
                                    placeholder="Select a nurse (optional)"
                                    searchPlaceholder="Search for a nurse..."
                                    noResultsMessage="No nurse found."
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Add Items</CardTitle>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-4 gap-4 items-end">
                            <div className="md:col-span-2 space-y-2">
                                <Label htmlFor="medicine">Medicine/Supply</Label>
                                <Select value={selectedItemId} onValueChange={setSelectedItemId}>
                                    <SelectTrigger id="medicine">
                                        <SelectValue placeholder="Select an item" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {inventory.filter(i => i.stock > 0).map(item => (
                                            <SelectItem key={item.id} value={item.id}>{item.name} ({item.stock} left)</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="quantity">Quantity</Label>
                                <Input id="quantity" type="number" value={quantity} onChange={e => setQuantity(e.target.value === '' ? '' : parseInt(e.target.value, 10))} min="1" />
                            </div>
                            <Button onClick={handleAddItemToCart} disabled={!selectedItemId}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Add to Bill
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-1 space-y-6">
                    <Card className="sticky top-20">
                        <CardHeader>
                            <CardTitle>Current Bill</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {cart.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-8">No items added yet.</p>
                            ) : (
                                <div className="space-y-4">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Item</TableHead>
                                                <TableHead className="text-right">Total</TableHead>
                                                <TableHead><span className="sr-only">Remove</span></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {cart.map(item => (
                                                <TableRow key={item.itemId}>
                                                    <TableCell className="font-medium">
                                                        <div>{item.name}</div>
                                                        <div className="text-xs text-muted-foreground">x {item.quantity}</div>
                                                    </TableCell>
                                                    <TableCell className="text-right">₹{item.total.toFixed(2)}</TableCell>
                                                    <TableCell><Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveFromCart(item.itemId)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                    <Separator />
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between"><span>Subtotal</span><span>₹{subTotal.toFixed(2)}</span></div>
                                        <div className="flex justify-between items-center">
                                            <Label htmlFor="discount">Discount</Label>
                                            <div className="flex items-center gap-1">
                                                <span>- ₹</span>
                                                <Input id="discount" type="number" value={discount} onChange={e => setDiscount(parseFloat(e.target.value) || 0)} className="h-8 w-20 text-right" />
                                            </div>
                                        </div>
                                        <div className="flex justify-between"><span>GST</span><span>₹{gstAmount.toFixed(2)}</span></div>
                                        <Separator />
                                        <div className="flex justify-between font-bold text-base"><span>Grand Total</span><span>₹{grandTotal.toFixed(2)}</span></div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Payment Mode</Label>
                                        <Select value={paymentMode} onValueChange={(v: PaymentMode) => setPaymentMode(v)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Cash">Cash</SelectItem>
                                                <SelectItem value="UPI">UPI</SelectItem>
                                                <SelectItem value="Card">Card</SelectItem>
                                                <SelectItem value="Insurance">Insurance</SelectItem>
                                                <SelectItem value="Corporate">Corporate</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {paymentMode !== 'Cash' && (
                                        <div className="space-y-2">
                                            <Label htmlFor="transactionId">Transaction ID / Reference</Label>
                                            <Input id="transactionId" value={transactionId} onChange={e => setTransactionId(e.target.value)} placeholder="Enter reference ID" />
                                        </div>
                                    )}

                                    <Button className="w-full" disabled={isLoading} onClick={handleGenerateBill}>
                                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                        Generate Invoice
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
