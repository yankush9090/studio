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
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { Combobox, type ComboboxOption } from '@/components/ui/combobox';

const HandoverFormSchema = z.object({
  newNurseId: z.string().min(1, { message: 'Please select a nurse to hand over to.' }),
  handoverNote: z.string().min(1, { message: 'Handover note cannot be empty.' }),
});

type HandoverFormValues = z.infer<typeof HandoverFormSchema>;

interface PatientHandoverDialogProps {
  patient: Patient | null;
  onOpenChange: (open: boolean) => void;
}

export function PatientHandoverDialog({ patient, onOpenChange }: PatientHandoverDialogProps) {
  const { employees, assignNurseToPatient } = useAppData();
  const [isLoading, setIsLoading] = useState(false);

  const currentNurseId = patient?.visitType === 'IPD' ? patient.ipdDetails?.assignedNurseId : patient?.opdDetails?.assignedNurseId;

  const form = useForm<HandoverFormValues>({
    resolver: zodResolver(HandoverFormSchema),
    defaultValues: { newNurseId: '', handoverNote: '' },
  });

  useEffect(() => {
    form.reset();
  }, [patient, form]);

  const handleFormSubmit = (data: HandoverFormValues) => {
    if (!patient) return;
    setIsLoading(true);

    setTimeout(() => {
      assignNurseToPatient(patient.id, data.newNurseId, data.handoverNote);
      setIsLoading(false);
      onOpenChange(false);
    }, 500);
  };
  
  const nurses = employees.filter(e => e.role === 'Nurse' && e.id !== currentNurseId);
  const nurseOptions: ComboboxOption[] = nurses.map(n => ({ value: n.id, label: `${n.name} (${n.shift})` }));

  return (
    <Dialog open={!!patient} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{currentNurseId ? 'Handover' : 'Assign'} Patient: {patient?.fullName}</DialogTitle>
          <DialogDescription>
            {currentNurseId
              ? 'Select the next nurse and provide a handover summary.'
              : 'Select a nurse to assign to this patient and add an initial note.'
            }
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 pt-4">
             <FormField
              control={form.control}
              name="newNurseId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Handover To</FormLabel>
                  <FormControl>
                    <Combobox
                      options={nurseOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder="Select a nurse..."
                      searchPlaceholder="Search nurses..."
                      noResultsMessage="No other nurses found."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="handoverNote"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note</FormLabel>
                  <FormControl>
                    <Textarea placeholder={currentNurseId ? "e.g., Patient is stable. Continue monitoring BP every 4 hours." : "e.g., Assigned to take initial vitals and assist with consultation."} rows={5} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {currentNurseId ? 'Confirm Handover' : 'Assign Nurse'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
