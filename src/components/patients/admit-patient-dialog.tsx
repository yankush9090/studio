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

const AdmitFormSchema = z.object({
  ward: z.enum(['General', 'Private', 'ICU'], { required_error: 'Ward is required.' }),
  bedNumber: z.string().min(1, { message: 'Bed number is required.' }),
  admittingDoctor: z.string().optional(),
  advancePayment: z.coerce.number().min(0, 'Advance payment must be a non-negative number.'),
  provisionalDiagnosis: z.string().min(1, { message: 'Provisional diagnosis is required.' }),
});

type AdmitFormValues = z.infer<typeof AdmitFormSchema>;

interface AdmitPatientDialogProps {
  patient: Patient | null;
  onOpenChange: (open: boolean) => void;
  onAdmit: (patientId: string, ipdData: AdmitFormValues) => void;
}

export function AdmitPatientDialog({ patient, onOpenChange, onAdmit }: AdmitPatientDialogProps) {
  const { employees, beds } = useAppData();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<AdmitFormValues>({
    resolver: zodResolver(AdmitFormSchema),
    defaultValues: {
        admittingDoctor: '',
        advancePayment: 0,
        bedNumber: '',
        provisionalDiagnosis: '',
        ward: undefined,
    }
  });

  useEffect(() => {
    if (patient) {
      form.reset({
        admittingDoctor: '',
        advancePayment: 0,
        bedNumber: '',
        provisionalDiagnosis: '',
        ward: undefined,
      });
    }
  }, [patient, form]);

  const doctors = employees.filter(emp => emp.role === 'Doctor').map(d => d.name);
  const availableBeds = beds.filter(bed => bed.status === 'Available');

  const handleFormSubmit = (data: AdmitFormValues) => {
    if (!patient) return;
    setIsLoading(true);

    setTimeout(() => {
        onAdmit(patient.id, data);
        setIsLoading(false);
    }, 500);
  };

  return (
    <Dialog open={!!patient} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Admit Patient: {patient?.fullName}</DialogTitle>
          <DialogDescription>
            Fill in the details below to admit the patient to an inpatient ward.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="ward" render={({ field }) => ( <FormItem><FormLabel>Ward</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Ward" /></SelectTrigger></FormControl><SelectContent><SelectItem value="General">General</SelectItem><SelectItem value="Private">Private</SelectItem><SelectItem value="ICU">ICU</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                    <FormField control={form.control} name="bedNumber" render={({ field }) => ( 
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
                <FormField control={form.control} name="admittingDoctor" render={({ field }) => ( <FormItem><FormLabel>Admitting Doctor (Optional)</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Doctor" /></SelectTrigger></FormControl><SelectContent>{doctors.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="advancePayment" render={({ field }) => ( <FormItem><FormLabel>Advance Payment</FormLabel><FormControl><Input type="number" placeholder="e.g., 5000" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="provisionalDiagnosis" render={({ field }) => ( <FormItem><FormLabel>Provisional Diagnosis</FormLabel><FormControl><Textarea placeholder="Initial diagnosis by the doctor" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <DialogFooter className="pt-4">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit" disabled={isLoading}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Admit Patient
                    </Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
