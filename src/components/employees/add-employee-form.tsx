'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Employee, EmployeeRole } from '@/lib/types';
import { Loader2 } from 'lucide-react';

const availableRoles: Record<EmployeeRole, EmployeeRole[]> = {
  Admin: ['Receptionist'],
  Receptionist: ['Doctor', 'Nurse', 'Pharmacist'],
  Doctor: [],
  Nurse: [],
  Pharmacist: [],
};

const allRoles: [EmployeeRole, ...EmployeeRole[]] = ['Admin', 'Doctor', 'Nurse', 'Pharmacist', 'Receptionist'];

const FormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
  role: z.enum(allRoles),
});

type AddEmployeeFormValues = z.infer<typeof FormSchema>;

interface AddEmployeeFormProps {
  currentUserRole: EmployeeRole;
  onAddEmployee: (employee: Omit<Employee, 'id' | 'status' | 'lastLogin'>) => void;
}

export function AddEmployeeForm({ currentUserRole, onAddEmployee }: AddEmployeeFormProps) {
  const { toast } = useToast();
  const form = useForm<AddEmployeeFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: undefined,
    },
  });

  const rolesToCreate = availableRoles[currentUserRole];

  function onSubmit(data: AddEmployeeFormValues) {
    onAddEmployee(data);
    toast({
      title: 'Employee Added',
      description: `${data.name} has been added as a ${data.role}.`,
    });
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="j.doe@meditrack.pro" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} disabled={rolesToCreate.length === 0}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={rolesToCreate.length === 0 ? "No roles available to create" : "Select a role"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {rolesToCreate.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting || rolesToCreate.length === 0} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Add Employee
        </Button>
      </form>
    </Form>
  );
}
