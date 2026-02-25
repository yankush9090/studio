'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Employee, EmployeeRole } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const availableRoles: Record<EmployeeRole, EmployeeRole[]> = {
  Admin: ['Admin', 'Doctor', 'Nurse', 'Pharmacist', 'Receptionist', 'Insurance Manager'],
  Receptionist: ['Doctor', 'Nurse', 'Pharmacist'],
  Doctor: [],
  Nurse: [],
  Pharmacist: [],
  'Insurance Manager': [],
};

const allRoles: [EmployeeRole, ...EmployeeRole[]] = ['Admin', 'Doctor', 'Nurse', 'Pharmacist', 'Receptionist', 'Insurance Manager'];

const FormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }).optional(),
  password: z.string().optional(),
  role: z.enum(allRoles, { required_error: "Role is required."}),
  phone: z.string().optional(),
  alternatePhone: z.string().optional(),
  address: z.string().optional(),
  department: z.string().optional(),
  dateOfJoining: z.string().min(1, { message: "Date of joining is required." }),
  shift: z.string().optional(),
}).refine(data => {
    // Password is required for all roles except Nurse
    if (data.role !== 'Nurse' && (!data.password || data.password.length < 8)) {
        return false;
    }
    return true;
}, {
    message: "Password must be at least 8 characters.",
    path: ["password"],
}).refine(data => {
    // Email is required for all roles except Nurse
    if (data.role !== 'Nurse' && !data.email) {
        return false;
    }
    return true;
}, {
    message: "Email is required for this role.",
    path: ["email"],
});


type AddEmployeeFormValues = z.infer<typeof FormSchema>;

interface AddEmployeeFormProps {
  currentUserRole: EmployeeRole;
  onAddEmployee: (employee: Omit<Employee, 'id' | 'status'>) => void;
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
      phone: '',
      alternatePhone: '',
      address: '',
      department: '',
      dateOfJoining: '',
      shift: '',
    },
  });

  const rolesToCreate = availableRoles[currentUserRole] || [];
  const watchedRole = form.watch('role');

  function onSubmit(data: AddEmployeeFormValues) {
    onAddEmployee(data);
    toast({
      title: 'Employee Added',
      description: `${data.name} has been added as a ${data.role}.`,
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        <Accordion type="multiple" defaultValue={['item-1', 'item-2', 'item-3']} className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>1. Login & Role</AccordionTrigger>
                <AccordionContent>
                    <div className="grid pt-4 gap-4 md:grid-cols-2">
                        <FormField name="name" render={({ field }) => ( <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="e.g., Alok Nath" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="role" render={({ field }) => ( <FormItem><FormLabel>Role</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value} disabled={rolesToCreate.length === 0}><FormControl><SelectTrigger><SelectValue placeholder={rolesToCreate.length === 0 ? "No roles available to create" : "Select a role"} /></SelectTrigger></FormControl><SelectContent>{rolesToCreate.map((role) => ( <SelectItem key={role} value={role}>{role}</SelectItem> ))}</SelectContent></Select><FormMessage /></FormItem> )} />
                        {watchedRole !== 'Nurse' && (
                            <>
                                <FormField name="email" render={({ field }) => ( <FormItem><FormLabel>Email</FormLabel><FormControl><Input placeholder="e.g., a.nath@meditrack.pro" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                <FormField name="password" render={({ field }) => ( <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem> )} />
                            </>
                        )}
                    </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
                <AccordionTrigger>2. Contact Details</AccordionTrigger>
                <AccordionContent>
                    <div className="grid pt-4 gap-4 md:grid-cols-2">
                        <FormField name="phone" render={({ field }) => ( <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input placeholder="e.g., 9876543210" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="alternatePhone" render={({ field }) => ( <FormItem><FormLabel>Alternate Phone (Optional)</FormLabel><FormControl><Input placeholder="e.g., 9876543211" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <div className="md:col-span-2">
                            <FormField name="address" render={({ field }) => ( <FormItem><FormLabel>Address</FormLabel><FormControl><Input placeholder="e.g., 123 Main St, Mumbai" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        </div>
                    </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
                <AccordionTrigger>3. Professional Details</AccordionTrigger>
                <AccordionContent>
                    <div className="grid pt-4 gap-4 md:grid-cols-2">
                        <FormField name="department" render={({ field }) => ( <FormItem><FormLabel>Department</FormLabel><FormControl><Input placeholder="e.g., Cardiology" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField
                            control={form.control}
                            name="dateOfJoining"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Date of Joining</FormLabel>
                                <FormControl>
                                    <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField name="shift" render={({ field }) => ( <FormItem><FormLabel>Shift</FormLabel><FormControl><Input placeholder="e.g., 9 AM - 5 PM" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>

        <Button type="submit" disabled={form.formState.isSubmitting || rolesToCreate.length === 0} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Add Employee
        </Button>
      </form>
    </Form>
  );
}
