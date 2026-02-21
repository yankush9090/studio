'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const FormSchema = z.object({
  hours: z.preprocess(
    (a) => parseFloat(z.string().parse(a)),
    z.number().min(0, { message: 'Overtime hours must be a positive number.' })
  ),
});

type AddOvertimeFormValues = z.infer<typeof FormSchema>;

interface AddOvertimeFormProps {
  onSubmit: (values: AddOvertimeFormValues) => void;
}

export function AddOvertimeForm({ onSubmit }: AddOvertimeFormProps) {
  const { toast } = useToast();
  const form = useForm<AddOvertimeFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      hours: 0,
    },
  });

  function handleFormSubmit(data: AddOvertimeFormValues) {
    onSubmit(data);
    toast({
      title: 'Overtime Added',
      description: `Successfully added ${data.hours} hours of overtime.`,
    });
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="hours"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Overtime Hours</FormLabel>
              <FormControl>
                <Input type="number" step="0.1" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Add Overtime
        </Button>
      </form>
    </Form>
  );
}
