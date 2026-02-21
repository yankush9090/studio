'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppData } from '@/context/app-data-context';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { Patient } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ScrollArea } from '../ui/scroll-area';
import { employees } from '@/lib/data';
import { Textarea } from '../ui/textarea';

const FormSchema = z.object({
  // 1. Basic Personal Details
  fullName: z.string().min(2, { message: 'Full name must be at least 2 characters.' }),
  dateOfBirth: z.string().min(1, { message: 'Date of birth is required.' }),
  gender: z.enum(['Male', 'Female', 'Other']),
  mobileNumber: z.string().min(10, { message: 'Must be a valid 10-digit mobile number.' }),
  bloodGroup: z.string().min(1, { message: 'Blood group is required.' }),
  maritalStatus: z.enum(['Single', 'Married', 'Divorced', 'Widowed']).optional(),
  
  // 2. Address Details
  address: z.object({
    street: z.string().min(3, { message: 'Street is required.' }),
    city: z.string().min(2, { message: 'City is required.' }),
    state: z.string().min(2, { message: 'State is required.' }),
    pincode: z.string().min(6, { message: 'Pincode must be 6 digits.' }),
  }),
  
  // 4. Emergency Contact
  emergencyContact: z.object({
    name: z.string().min(2, { message: 'Emergency contact name is required.' }),
    relationship: z.string().min(2, { message: 'Relationship is required.' }),
    contactNumber: z.string().min(10, { message: 'Must be a valid 10-digit mobile number.' }),
  }),

  // 5. Visit Details
  visitType: z.enum(['OPD', 'IPD']),
  opdDetails: z.object({
    department: z.string(),
    doctorName: z.string(),
    reasonForVisit: z.string(),
    consultationFee: z.coerce.number().positive(),
  }).optional(),
  ipdDetails: z.object({
    ward: z.enum(['General', 'Private', 'ICU']),
    bedNumber: z.string(),
    admittingDoctor: z.string(),
    advancePayment: z.coerce.number().positive(),
    provisionalDiagnosis: z.string(),
  }).optional(),
  
  // 7. Medical History
  medicalHistory: z.object({
      allergies: z.string().optional(),
      existingDiseases: z.string().optional(),
      currentMedications: z.string().optional(),
      pastSurgeries: z.string().optional(),
  }).optional(),

}).refine(data => {
    if (data.visitType === 'OPD') {
        return !!data.opdDetails && data.opdDetails.department.length > 0 && data.opdDetails.doctorName.length > 0 && data.opdDetails.consultationFee > 0;
    }
    if (data.visitType === 'IPD') {
        return !!data.ipdDetails && data.ipdDetails.ward.length > 0 && data.ipdDetails.admittingDoctor.length > 0 && data.ipdDetails.advancePayment > 0;
    }
    return false;
}, {
    message: "Please fill the required admission details for the selected visit type.",
    path: ["visitType"],
});

type AddPatientFormValues = z.infer<typeof FormSchema>;

export function AddPatientForm({ setDialogOpen }: { setDialogOpen: (open: boolean) => void }) {
  const { addPatient } = useAppData();
  const { toast } = useToast();
  const form = useForm<AddPatientFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      fullName: '',
      dateOfBirth: '',
      mobileNumber: '',
      bloodGroup: '',
      address: { street: '', city: '', state: '', pincode: '' },
      emergencyContact: { name: '', relationship: '', contactNumber: '' },
    },
  });

  const doctors = employees.filter(emp => emp.role === 'Doctor').map(d => d.name);
  const watchedVisitType = form.watch('visitType');

  function onSubmit(data: AddPatientFormValues) {
    addPatient(data as Omit<Patient, 'id' | 'registrationDate' | 'age' | 'name' | 'admissionDate' | 'ward'>);
    toast({
      title: 'Patient Registered Successfully',
      description: `${data.fullName} has been added to the patient records.`,
    });
    form.reset();
    setDialogOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <ScrollArea className="h-[60vh] pr-6">
            <Accordion type="multiple" defaultValue={['item-1', 'item-2', 'item-3']} className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>1. Personal Details</AccordionTrigger>
                <AccordionContent className="space-y-4">
                    <FormField name="fullName" render={({ field }) => ( <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Full Name (as per ID)" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <div className="grid grid-cols-2 gap-4">
                        <FormField name="dateOfBirth" render={({ field }) => ( <FormItem><FormLabel>Date of Birth</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="gender" render={({ field }) => ( <FormItem><FormLabel>Gender</FormLabel><Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField name="mobileNumber" render={({ field }) => ( <FormItem><FormLabel>Mobile Number</FormLabel><FormControl><Input placeholder="10-digit mobile number" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="bloodGroup" render={({ field }) => ( <FormItem><FormLabel>Blood Group</FormLabel><FormControl><Input placeholder="e.g., O+, A-" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    </div>
                    <FormField name="maritalStatus" render={({ field }) => ( <FormItem><FormLabel>Marital Status (Optional)</FormLabel><Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select marital status" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Single">Single</SelectItem><SelectItem value="Married">Married</SelectItem><SelectItem value="Divorced">Divorced</SelectItem><SelectItem value="Widowed">Widowed</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
                <AccordionTrigger>2. Address & Emergency Contact</AccordionTrigger>
                <AccordionContent className="space-y-4">
                    <FormField name="address.street" render={({ field }) => ( <FormItem><FormLabel>Street Address</FormLabel><FormControl><Input placeholder="House No / Street" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <div className="grid grid-cols-3 gap-4">
                        <FormField name="address.city" render={({ field }) => ( <FormItem><FormLabel>City</FormLabel><FormControl><Input placeholder="City" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="address.state" render={({ field }) => ( <FormItem><FormLabel>State</FormLabel><FormControl><Input placeholder="State" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="address.pincode" render={({ field }) => ( <FormItem><FormLabel>Pincode</FormLabel><FormControl><Input placeholder="Pincode" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    </div>
                    <hr className="my-4"/>
                    <h4 className="text-sm font-medium">Emergency Contact</h4>
                    <FormField name="emergencyContact.name" render={({ field }) => ( <FormItem><FormLabel>Contact Name</FormLabel><FormControl><Input placeholder="Emergency contact name" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <div className="grid grid-cols-2 gap-4">
                        <FormField name="emergencyContact.relationship" render={({ field }) => ( <FormItem><FormLabel>Relationship</FormLabel><FormControl><Input placeholder="e.g., Father, Spouse" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="emergencyContact.contactNumber" render={({ field }) => ( <FormItem><FormLabel>Contact Number</FormLabel><FormControl><Input placeholder="10-digit mobile number" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    </div>
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3">
                <AccordionTrigger>3. Visit & Admission Details</AccordionTrigger>
                <AccordionContent className="space-y-4">
                    <FormField name="visitType" render={({ field }) => ( <FormItem><FormLabel>Visit Type</FormLabel><Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select Visit Type" /></SelectTrigger></FormControl><SelectContent><SelectItem value="OPD">OPD (Outpatient)</SelectItem><SelectItem value="IPD">IPD (Inpatient)</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                    
                    {watchedVisitType === 'OPD' && (
                        <div className="p-4 border rounded-md bg-muted/50 space-y-4">
                            <h4 className="font-semibold">OPD Details</h4>
                            <FormField name="opdDetails.department" render={({ field }) => ( <FormItem><FormLabel>Department</FormLabel><FormControl><Input placeholder="e.g., General Medicine" {...field} /></FormControl><FormMessage /></FormItem> )} />
                            <FormField name="opdDetails.doctorName" render={({ field }) => ( <FormItem><FormLabel>Doctor</FormLabel><Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select Doctor" /></SelectTrigger></FormControl><SelectContent>{doctors.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )} />
                            <FormField name="opdDetails.consultationFee" render={({ field }) => ( <FormItem><FormLabel>Consultation Fee</FormLabel><FormControl><Input type="number" placeholder="e.g., 500" {...field} /></FormControl><FormMessage /></FormItem> )} />
                            <FormField name="opdDetails.reasonForVisit" render={({ field }) => ( <FormItem><FormLabel>Reason for Visit</FormLabel><FormControl><Textarea placeholder="Chief complaints / symptoms" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        </div>
                    )}
                    
                    {watchedVisitType === 'IPD' && (
                         <div className="p-4 border rounded-md bg-muted/50 space-y-4">
                             <h4 className="font-semibold">IPD Details</h4>
                             <FormField name="ipdDetails.ward" render={({ field }) => ( <FormItem><FormLabel>Ward</FormLabel><Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select Ward" /></SelectTrigger></FormControl><SelectContent><SelectItem value="General">General</SelectItem><SelectItem value="Private">Private</SelectItem><SelectItem value="ICU">ICU</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                             <FormField name="ipdDetails.admittingDoctor" render={({ field }) => ( <FormItem><FormLabel>Admitting Doctor</FormLabel><Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select Doctor" /></SelectTrigger></FormControl><SelectContent>{doctors.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )} />
                             <FormField name="ipdDetails.bedNumber" render={({ field }) => ( <FormItem><FormLabel>Bed Number</FormLabel><FormControl><Input placeholder="e.g., B-102" {...field} /></FormControl><FormMessage /></FormItem> )} />
                             <FormField name="ipdDetails.advancePayment" render={({ field }) => ( <FormItem><FormLabel>Advance Payment</FormLabel><FormControl><Input type="number" placeholder="e.g., 5000" {...field} /></FormControl><FormMessage /></FormItem> )} />
                             <FormField name="ipdDetails.provisionalDiagnosis" render={({ field }) => ( <FormItem><FormLabel>Provisional Diagnosis</FormLabel><FormControl><Textarea placeholder="Initial diagnosis by the doctor" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        </div>
                    )}
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4">
                <AccordionTrigger>4. Medical History (Optional)</AccordionTrigger>
                <AccordionContent className="space-y-4">
                    <FormField name="medicalHistory.allergies" render={({ field }) => ( <FormItem><FormLabel>Known Allergies</FormLabel><FormControl><Textarea placeholder="e.g., Penicillin, Peanuts" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField name="medicalHistory.existingDiseases" render={({ field }) => ( <FormItem><FormLabel>Existing Diseases</FormLabel><FormControl><Textarea placeholder="e.g., Diabetes, Hypertension" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField name="medicalHistory.currentMedications" render={({ field }) => ( <FormItem><FormLabel>Current Medications</FormLabel><FormControl><Textarea placeholder="List any ongoing medications" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField name="medicalHistory.pastSurgeries" render={({ field }) => ( <FormItem><FormLabel>Past Surgeries</FormLabel><FormControl><Textarea placeholder="List any major surgeries" {...field} /></FormControl><FormMessage /></FormItem> )} />
                </AccordionContent>
            </AccordionItem>
            </Accordion>
        </ScrollArea>
        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Register Patient
        </Button>
      </form>
    </Form>
  );
}
