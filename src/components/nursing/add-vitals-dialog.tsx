'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAppData } from '@/context/app-data-context';
import type { Patient, Employee } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { Combobox, ComboboxOption } from '../ui/combobox';

const VitalsFormSchema = z.object({
  bloodPressure: z.string().regex(/^\d{2,3}\/\d{2,3}$/, { message: 'Enter BP as systolic/diastolic, e.g., 120/80' }),
  heartRate: z.coerce.number().positive({ message: 'Must be a positive number.' }),
  temperature: z.coerce.number().positive({ message: 'Must be a positive number.' }),
  spo2: z.coerce.number().min(0).max(100, { message: 'Must be between 0 and 100.' }),
  nurseId: z.string().min(1, { message: 'Please select the nurse.' }),
});

type VitalsFormValues = z.infer<typeof VitalsFormSchema>;

interface AddVitalsDialogProps {
  patient: Patient | null;
  employees: Employee[];
  onOpenChange: (open: boolean) => void;
}

export function AddVitalsDialog({ patient, employees, onOpenChange }: AddVitalsDialogProps) {
  const { addVitals } = useAppData();
  const [isLoading, setIsLoading] = useState(false);

  const nurses = employees.filter(e => e.role === 'Nurse');
  const nurseOptions: ComboboxOption[] = nurses.map(n => ({ value: n.id, label: n.name }));

  const form = useForm<VitalsFormValues>({
    resolver: zodResolver(VitalsFormSchema),
    defaultValues: {
      bloodPressure: '',
      heartRate: undefined,
      temperature: undefined,
      spo2: undefined,
      nurseId: '',
    },
  });

  useEffect(() => {
    form.reset({
      bloodPressure: '',
      heartRate: undefined,
      temperature: undefined,
      spo2: undefined,
      nurseId: '',
    });
  }, [patient, form]);

  const handleFormSubmit = (data: VitalsFormValues) => {
    if (!patient) return;
    setIsLoading(true);

    setTimeout(() => {
      addVitals(patient.id, data);
      setIsLoading(false);
      onOpenChange(false);
    }, 500);
  };

  return (
    <Dialog open={!!patient} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record Vitals for: {patient?.fullName}</DialogTitle>
          <DialogDescription>
            Enter the latest vital signs for the patient.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 pt-4">
             <FormField
              control={form.control}
              name="nurseId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recorded By</FormLabel>
                  <FormControl>
                    <Combobox
                      options={nurseOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder="Select a nurse..."
                      searchPlaceholder="Search nurses..."
                      noResultsMessage="No nurses found."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="bloodPressure"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Blood Pressure (mmHg)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 120/80" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="heartRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Heart Rate (BPM)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 72" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="temperature"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Temperature (°C)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="e.g., 37.0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="spo2"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Oxygen Saturation (SpO2 %)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 98" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Vitals
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
