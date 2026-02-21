'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Appointment } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { Combobox } from '@/components/ui/combobox';
import { useAppData } from '@/context/app-data-context';

const FormSchema = z.object({
  patientName: z.string().min(2, { message: 'Patient name must be at least 2 characters.' }),
  doctorName: z.string().min(2, { message: 'Doctor name must be at least 2 characters.' }),
  date: z.string().min(1, { message: 'Please select a date.' }),
  reason: z.string(),
});

type AddAppointmentFormValues = z.infer<typeof FormSchema>;

interface AddAppointmentFormProps {
  onAddAppointment: (appointment: Omit<Appointment, 'id'>) => void;
}

export function AddAppointmentForm({ onAddAppointment }: AddAppointmentFormProps) {
  const { toast } = useToast();
  const { employees } = useAppData();
  const form = useForm<AddAppointmentFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      patientName: '',
      doctorName: '',
      date: '',
      reason: '',
    },
  });

  const doctors = employees.filter(emp => emp.role === 'Doctor');
  const doctorOptions = doctors.map(doctor => ({ label: doctor.name, value: doctor.name }));

  function onSubmit(data: AddAppointmentFormValues) {
    onAddAppointment(data);
    toast({
      title: 'Appointment Added',
      description: `An appointment for ${data.patientName} with ${data.doctorName} has been scheduled.`,
    });
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="patientName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Patient Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="doctorName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Doctor</FormLabel>
              <FormControl>
                <Combobox
                  options={doctorOptions}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select doctor..."
                  searchPlaceholder="Search doctors..."
                  emptyText="No doctors found."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason for Visit</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Checkup, Follow-up" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Add Appointment
        </Button>
      </form>
    </Form>
  );
}
