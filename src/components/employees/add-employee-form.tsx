'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { CalendarIcon, Loader2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Employee, EmployeeRole } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

const availableRoles: Record<EmployeeRole, EmployeeRole[]> = {
  Admin: ['Admin', 'Doctor', 'Nurse', 'Pharmacist', 'Receptionist'],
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
  role: z.enum(allRoles, { required_error: "Role is required."}),
  phone: z.string().optional(),
  alternatePhone: z.string().optional(),
  address: z.string().optional(),
  department: z.string().optional(),
  dateOfJoining: z.date({ required_error: "Date of joining is required." }),
  shift: z.string().optional(),
  baseSalary: z.coerce.number().positive().optional(),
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
      phone: '',
      alternatePhone: '',
      address: '',
      department: '',
      dateOfJoining: undefined,
      shift: '',
      baseSalary: undefined,
    },
  });

  const rolesToCreate = availableRoles[currentUserRole] || [];

  function onSubmit(data: AddEmployeeFormValues) {
    onAddEmployee({
        ...data,
        dateOfJoining: format(data.dateOfJoining, 'yyyy-MM-dd')
    });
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
                        <FormField name="email" render={({ field }) => ( <FormItem><FormLabel>Email</FormLabel><FormControl><Input placeholder="e.g., a.nath@meditrack.pro" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="password" render={({ field }) => ( <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="role" render={({ field }) => ( <FormItem><FormLabel>Role</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value} disabled={rolesToCreate.length === 0}><FormControl><SelectTrigger><SelectValue placeholder={rolesToCreate.length === 0 ? "No roles available to create" : "Select a role"} /></SelectTrigger></FormControl><SelectContent>{rolesToCreate.map((role) => ( <SelectItem key={role} value={role}>{role}</SelectItem> ))}</SelectContent></Select><FormMessage /></FormItem> )} />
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
                                <FormItem className="flex flex-col">
                                <FormLabel>Date of Joining</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full pl-3 text-left font-normal",
                                            !field.value && "text-muted-foreground"
                                        )}
                                        >
                                        {field.value ? (
                                            format(field.value, "dd-MMM-yyyy")
                                        ) : (
                                            <span>Pick a date</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        captionLayout="dropdown-buttons"
                                        fromYear={new Date().getFullYear() - 60}
                                        toYear={new Date().getFullYear()}
                                        disabled={(date) =>
                                        date > new Date() || date < new Date("1960-01-01")
                                        }
                                        initialFocus
                                    />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField name="shift" render={({ field }) => ( <FormItem><FormLabel>Shift</FormLabel><FormControl><Input placeholder="e.g., 9 AM - 5 PM" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="baseSalary" render={({ field }) => ( <FormItem><FormLabel>Base Salary (per month)</FormLabel><FormControl><Input type="number" placeholder="e.g., 50000" {...field} /></FormControl><FormMessage /></FormItem> )} />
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
