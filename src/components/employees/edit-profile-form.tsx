'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAppData } from '@/context/app-data-context';
import { Loader2 } from 'lucide-react';
import type { Employee } from '@/lib/types';

const FormSchema = z.object({
  phone: z.string().optional(),
  address: z.string().optional(),
  achievements: z.string().optional(),
});

type EditProfileFormValues = z.infer<typeof FormSchema>;

interface EditProfileFormProps {
  employee: Employee;
  setDialogOpen: (open: boolean) => void;
}

export function EditProfileForm({ employee, setDialogOpen }: EditProfileFormProps) {
  const { updateEmployee } = useAppData();
  const form = useForm<EditProfileFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      phone: employee.phone || '',
      address: employee.address || '',
      achievements: employee.achievements || '',
    },
  });

  function onSubmit(data: EditProfileFormValues) {
    updateEmployee(employee.id, data);
    setDialogOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-2">
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 9876543210" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 123 Main St, Mumbai" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="achievements"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Achievements & Publications</FormLabel>
              <FormControl>
                <Textarea placeholder="List your professional achievements, awards, or publications here." {...field} rows={5} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Changes
        </Button>
      </form>
    </Form>
  );
}
