'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAppData } from '@/context/app-data-context';
import type { Patient } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';

const opdVisitSchema = z.object({
  visitType: z.literal('OPD'),
  opdDetails: z.object({
    department: z.string().min(1, { message: 'Department is required.' }),
    doctorName: z.string().optional(),
    reasonForVisit: z.string().min(1, { message: 'Reason for visit is required.' }),
    consultationFee: z.coerce.number().positive({ message: 'Consultation fee must be a positive number.' }),
    paymentMode: z.enum(['Cash', 'UPI', 'Card'], { required_error: 'Payment mode is required.' }),
  }),
});

const ipdVisitSchema = z.object({
  visitType: z.literal('IPD'),
  ipdDetails: z.object({
    ward: z.enum(['General', 'Private', 'ICU'], { required_error: 'Ward is required.' }),
    bedNumber: z.string().min(1, { message: 'Bed number is required.' }),
    admittingDoctor: z.string().optional(),
    advancePayment: z.coerce.number().positive({ message: 'Advance payment must be a positive number.' }),
    provisionalDiagnosis: z.string().min(1, { message: 'Provisional diagnosis is required.' }),
  }),
});

const ReAdmitSchema = z.discriminatedUnion('visitType', [
    opdVisitSchema,
    ipdVisitSchema,
], {
    errorMap: (issue, ctx) => {
        if (issue.code === "invalid_union_discriminator") {
            return { message: 'Please select a visit type and fill the corresponding details.' };
        }
        return { message: ctx.defaultError };
    }
});

type ReAdmitFormValues = z.infer<typeof ReAdmitSchema>;

interface ReAdmitPatientDialogProps {
  patient: Patient | null;
  onOpenChange: (open: boolean) => void;
}

export function ReAdmitPatientDialog({ patient, onOpenChange }: ReAdmitPatientDialogProps) {
  const { employees, beds, reAdmitPatient } = useAppData();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ReAdmitFormValues>({
    resolver: zodResolver(ReAdmitSchema),
    defaultValues: {
    },
  });

  useEffect(() => {
    form.reset();
  }, [patient, form]);

  const doctors = employees.filter(emp => emp.role === 'Doctor').map(d => d.name);
  const availableBeds = beds.filter(bed => bed.status === 'Available');
  const watchedVisitType = form.watch('visitType');

  const handleFormSubmit = (data: ReAdmitFormValues) => {
    if (!patient) return;
    setIsLoading(true);

    setTimeout(() => {
        reAdmitPatient(patient.id, data);
        setIsLoading(false);
        onOpenChange(false);
    }, 500);
  };
  
  if (!patient) return null;

  return (
    <Dialog open={!!patient} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New Visit for: {patient?.fullName}</DialogTitle>
          <DialogDescription>
            Patient ID: {patient.id}. All previous medical history is retained. Please enter details for the new visit.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 pt-4 max-h-[60vh] overflow-y-auto pr-4">
                <FormField control={form.control} name="visitType" render={({ field }) => ( <FormItem><FormLabel>Visit Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Visit Type" /></SelectTrigger></FormControl><SelectContent><SelectItem value="OPD">OPD (Outpatient)</SelectItem><SelectItem value="IPD">IPD (Inpatient)</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
          
                {watchedVisitType === 'OPD' && (
                    <div className="p-4 border rounded-md bg-secondary/50 space-y-4">
                        <h4 className="font-semibold text-sm">New OPD Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField control={form.control} name="opdDetails.department" render={({ field }) => ( <FormItem><FormLabel>Department</FormLabel><FormControl><Input placeholder="e.g., General Medicine" {...field} /></FormControl><FormMessage /></FormItem> )} />
                            <FormField control={form.control} name="opdDetails.doctorName" render={({ field }) => ( <FormItem><FormLabel>Doctor (Optional)</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Doctor" /></SelectTrigger></FormControl><SelectContent>{doctors.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField control={form.control} name="opdDetails.consultationFee" render={({ field }) => ( <FormItem><FormLabel>Consultation Fee</FormLabel><FormControl><Input type="number" placeholder="e.g., 500" {...field} /></FormControl><FormMessage /></FormItem> )} />
                            <FormField control={form.control} name="opdDetails.paymentMode" render={({ field }) => ( <FormItem><FormLabel>Payment Mode</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Mode" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Cash">Cash</SelectItem><SelectItem value="UPI">UPI</SelectItem><SelectItem value="Card">Card</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                        </div>
                        <FormField control={form.control} name="opdDetails.reasonForVisit" render={({ field }) => ( <FormItem><FormLabel>Reason for Visit</FormLabel><FormControl><Textarea placeholder="Chief complaints / symptoms" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    </div>
                )}
          
                {watchedVisitType === 'IPD' && (
                    <div className="p-4 border rounded-md bg-secondary/50 space-y-4">
                        <h4 className="font-semibold text-sm">New IPD Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField control={form.control} name="ipdDetails.ward" render={({ field }) => ( <FormItem><FormLabel>Ward</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Ward" /></SelectTrigger></FormControl><SelectContent><SelectItem value="General">General</SelectItem><SelectItem value="Private">Private</SelectItem><SelectItem value="ICU">ICU</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                        <FormField control={form.control} name="ipdDetails.bedNumber" render={({ field }) => ( 
                            <FormItem>
                                <FormLabel>Bed Number</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value} disabled={availableBeds.length === 0}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder={availableBeds.length === 0 ? "No beds available" : "Select a bed"} />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {availableBeds.map(bed => (
                                            <SelectItem key={bed.id} value={bed.id}>{bed.id} ({bed.ward})</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem> 
                        )} />
                        </div>
                        <FormField control={form.control} name="ipdDetails.admittingDoctor" render={({ field }) => ( <FormItem><FormLabel>Admitting Doctor (Optional)</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Doctor" /></SelectTrigger></FormControl><SelectContent>{doctors.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )} />
                        <FormField control={form.control} name="ipdDetails.advancePayment" render={({ field }) => ( <FormItem><FormLabel>Advance Payment</FormLabel><FormControl><Input type="number" placeholder="e.g., 5000" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField control={form.control} name="ipdDetails.provisionalDiagnosis" render={({ field }) => ( <FormItem><FormLabel>Provisional Diagnosis</FormLabel><FormControl><Textarea placeholder="Initial diagnosis by the doctor" {...field} /></FormControl><FormMessage /></FormItem> )} />
                </div>
                )}
                
                <DialogFooter className="pt-4 !mt-8">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit" disabled={isLoading || !watchedVisitType}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Start New Visit
                    </Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
