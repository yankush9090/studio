'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppData } from '@/context/app-data-context';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { Patient, Ward } from '@/lib/types';

const FormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  age: z.coerce.number().min(0, { message: 'Age cannot be negative.' }).max(120),
  gender: z.enum(['Male', 'Female', 'Other']),
  bloodType: z.string().min(2, { message: 'Blood type is required (e.g., O+, A-).' }),
  ward: z.enum(['General', 'Private', 'ICU', 'OPD']),
  admissionFee: z.coerce.number().optional(),
  opdFee: z.coerce.number().optional(),
});

type AddPatientFormValues = z.infer<typeof FormSchema>;

export function AddPatientForm({ setDialogOpen }: { setDialogOpen: (open: boolean) => void }) {
  const { addPatient } = useAppData();
  const { toast } = useToast();
  const form = useForm<AddPatientFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: '',
      age: 0,
      bloodType: '',
    },
  });

  const watchedWard = form.watch('ward');

  function onSubmit(data: AddPatientFormValues) {
    addPatient(data as Omit<Patient, 'id' | 'admissionDate'>);
    toast({
      title: 'Patient Added',
      description: `${data.name} has been added to the patient records.`,
    });
    form.reset();
    setDialogOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Patient Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="age"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Age</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="bloodType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Blood Type</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., O+" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="gender"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Gender</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a gender" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="ward"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Admission Type / Ward</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a ward or OPD" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="OPD">OPD (Outpatient)</SelectItem>
                  <SelectItem value="General">General Ward</SelectItem>
                  <SelectItem value="Private">Private Room</SelectItem>
                  <SelectItem value="ICU">ICU</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        {watchedWard === 'OPD' && (
          <FormField
            control={form.control}
            name="opdFee"
            render={({ field }) => (
              <FormItem>
                <FormLabel>OPD Fee</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., 500" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        {watchedWard && watchedWard !== 'OPD' && (
          <FormField
            control={form.control}
            name="admissionFee"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Admission Fee</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., 5000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Add Patient
        </Button>
      </form>
    </Form>
  );
}
