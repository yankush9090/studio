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
import { Loader2, Printer } from 'lucide-react';
import type { Patient } from '@/lib/types';
import { Textarea } from '../ui/textarea';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { format } from 'date-fns';
import { Separator } from '../ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const basePatientSchema = z.object({
  // 1. Basic Personal Details
  fullName: z.string().min(2, { message: 'Full name must be at least 2 characters.' }),
  dateOfBirth: z.string().min(1, { message: 'Date of birth is required.' }),
  gender: z.enum(['Male', 'Female', 'Other'], { required_error: 'Gender is required.' }),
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
  
  // 3. Insurance
  insuranceDetails: z.object({
      provider: z.string(),
      policyNumber: z.string(),
  }).optional(),
  
  // 4. Emergency Contact
  emergencyContact: z.object({
    name: z.string().min(2, { message: 'Emergency contact name is required.' }),
    relationship: z.string().min(2, { message: 'Relationship is required.' }),
    contactNumber: z.string().min(10, { message: 'Must be a valid 10-digit mobile number.' }),
  }),
  
  // 7. Medical History
  medicalHistory: z.object({
      allergies: z.string().optional(),
      existingDiseases: z.string().optional(),
      currentMedications: z.string().optional(),
      pastSurgeries: z.string().optional(),
  }).optional(),
}).refine(data => {
    // If one insurance field is filled, the other must be too.
    if (data.insuranceDetails?.provider && !data.insuranceDetails?.policyNumber) return false;
    if (!data.insuranceDetails?.provider && data.insuranceDetails?.policyNumber) return false;
    return true;
}, {
    message: "Provider and Policy Number are both required for insurance.",
    path: ["insuranceDetails.policyNumber"], 
});

const opdVisitSchema = z.object({
  visitType: z.literal('OPD'),
  opdDetails: z.object({
    department: z.string().min(1, { message: 'Department is required.' }),
    doctorName: z.string().optional(),
    reasonForVisit: z.string().min(1, { message: 'Reason for visit is required.' }),
    consultationFee: z.coerce.number().positive({ message: 'Consultation fee must be a positive number.' }),
    paymentMode: z.enum(['Cash', 'UPI', 'Card'], { required_error: 'Payment mode is required.' }),
  }),
  ipdDetails: z.undefined().optional(),
});

const ipdVisitSchema = z.object({
  visitType: z.literal('IPD'),
  ipdDetails: z.object({
    ward: z.enum(['General', 'Private', 'ICU'], { required_error: 'Ward is required.' }),
    bedNumber: z.string().min(1, { message: 'Bed number is required.' }),
    admittingDoctor: z.string().optional(),
    advancePayment: z.coerce.number().positive({ message: 'Advance payment must be a positive number.' }),
    provisionalDiagnosis: z.string().min(1, { message: 'Provisional diagnosis is required.' }),
  }),
  opdDetails: z.undefined().optional(),
});

const FormSchema = z.intersection(
  basePatientSchema,
  z.discriminatedUnion('visitType', [
    opdVisitSchema,
    ipdVisitSchema,
  ], {
    errorMap: (issue, ctx) => {
        if (issue.code === "invalid_union_discriminator") {
            return { message: 'Please select a visit type and fill the corresponding details.' };
        }
        return { message: ctx.defaultError };
    }
  })
);

type AddPatientFormValues = z.infer<typeof FormSchema>;

function OpdReceipt({ data }: { data: Patient | null }) {
    if (!data || data.visitType !== 'OPD' || !data.opdDetails) return null;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="opd-receipt">
            <style jsx global>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .opd-receipt, .opd-receipt * {
                        visibility: visible;
                    }
                    .opd-receipt {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        padding: 1rem;
                    }
                    .no-print {
                        display: none;
                    }
                }
            `}</style>
            <DialogHeader>
                <DialogTitle>Registration & Payment Successful</DialogTitle>
            </DialogHeader>

            <div className="my-4 space-y-6">
                {/* Consultation Slip for Doctor */}
                <div className="p-4 border border-dashed rounded-lg">
                    <h3 className="font-bold text-center text-sm mb-2">--- DOCTOR'S CONSULTATION SLIP (Office Copy) ---</h3>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                        <span>Patient ID: <span className="font-semibold">{data.id}</span></span>
                        <span>Date: <span className="font-semibold">{format(new Date(data.registrationDate), 'dd-MMM-yyyy')}</span></span>
                        <span>Patient Name: <span className="font-semibold">{data.fullName}</span></span>
                        <span>Doctor: <span className="font-semibold">{data.opdDetails.doctorName || 'N/A'}</span></span>
                        <span>Age/Gender: <span className="font-semibold">{data.age} / {data.gender}</span></span>
                        <span>Department: <span className="font-semibold">{data.opdDetails.department}</span></span>
                    </div>
                    <Separator className="my-2"/>
                    <div className="text-sm">
                        <p>Reason for Visit: <span className="font-semibold">{data.opdDetails.reasonForVisit}</span></p>
                    </div>
                    <div className="mt-4">
                        <p className="font-semibold text-sm">Doctor's Notes / Prescription:</p>
                        <div className="h-32 border-t mt-1"></div>
                    </div>
                </div>

                {/* Payment Slip for Patient */}
                <div className="p-4 border rounded-lg">
                    <h3 className="font-bold text-center text-sm mb-2">--- OPD PAYMENT RECEIPT (Patient Copy) ---</h3>
                     <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                        <span>Patient ID: <span className="font-semibold">{data.id}</span></span>
                        <span>Date: <span className="font-semibold">{format(new Date(data.registrationDate), 'dd-MMM-yyyy')}</span></span>
                        <span>Patient Name: <span className="font-semibold">{data.fullName}</span></span>
                        <span>Receipt No: <span className="font-semibold">{data.id.replace('PAT', 'OPD')}</span></span>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between items-center text-sm">
                        <span>Consultation Fee</span>
                        <span className="font-semibold">₹{data.opdDetails.consultationFee.toFixed(2)}</span>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between items-center font-bold">
                        <span>Total Paid</span>
                        <span>₹{data.opdDetails.consultationFee.toFixed(2)}</span>
                    </div>
                    <div className="text-right text-xs text-muted-foreground mt-1">Paid via {data.opdDetails.paymentMode}</div>
                </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 no-print">
                 <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Print</Button>
            </div>
        </div>
    )
}


export function AddPatientForm() {
  const { addPatient, employees, beds } = useAppData();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [receiptData, setReceiptData] = useState<Patient | null>(null);

  const form = useForm<AddPatientFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      fullName: '',
      dateOfBirth: '',
      mobileNumber: '',
      bloodGroup: '',
      address: { street: '', city: '', state: '', pincode: '' },
      emergencyContact: { name: '', relationship: '', contactNumber: '' },
      insuranceDetails: { provider: '', policyNumber: ''},
      medicalHistory: {
        allergies: '',
        existingDiseases: '',
        currentMedications: '',
        pastSurgeries: '',
      },
    },
  });

  const doctors = employees.filter(emp => emp.role === 'Doctor').map(d => d.name);
  const watchedVisitType = form.watch('visitType');
  const availableBeds = beds.filter(bed => bed.status === 'Available');

  function onSubmit(data: AddPatientFormValues) {
    // If insurance details are empty, remove the object
    if (data.insuranceDetails && !data.insuranceDetails.provider && !data.insuranceDetails.policyNumber) {
        delete data.insuranceDetails;
    }

    const newPatient = addPatient(data);
    
    toast({
      title: 'Patient Registered Successfully',
      description: `${data.fullName} has been added to the patient records.`,
    });

    form.reset();

    if (newPatient.visitType === 'OPD') {
      setReceiptData(newPatient);
    } else {
      router.push(`/patients?${searchParams.toString()}`);
    }
  }

  const handleDialogClose = () => {
    setReceiptData(null);
    router.push(`/patients?${searchParams.toString()}`);
  }

  return (
    <>
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        
        <Accordion type="multiple" defaultValue={['item-1', 'item-2', 'item-4', 'item-5']} className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>1. Personal Details</AccordionTrigger>
                <AccordionContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                        <FormField name="fullName" render={({ field }) => ( <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Full Name (as per ID)" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField
                            control={form.control}
                            name="dateOfBirth"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Date of Birth</FormLabel>
                                <FormControl>
                                    <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField name="gender" render={({ field }) => ( <FormItem><FormLabel>Gender</FormLabel><Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                        <FormField name="mobileNumber" render={({ field }) => ( <FormItem><FormLabel>Mobile Number</FormLabel><FormControl><Input placeholder="10-digit mobile number" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="bloodGroup" render={({ field }) => ( <FormItem><FormLabel>Blood Group</FormLabel><FormControl><Input placeholder="e.g., O+, A-" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="maritalStatus" render={({ field }) => ( <FormItem><FormLabel>Marital Status (Optional)</FormLabel><Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select marital status" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Single">Single</SelectItem><SelectItem value="Married">Married</SelectItem><SelectItem value="Divorced">Divorced</SelectItem><SelectItem value="Widowed">Widowed</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                    </div>
                </AccordionContent>
            </AccordionItem>
             <AccordionItem value="item-2">
                <AccordionTrigger>2. Address & Emergency Contact</AccordionTrigger>
                 <AccordionContent>
                    <div className="space-y-4 pt-4">
                        <FormField name="address.street" render={({ field }) => ( <FormItem><FormLabel>Street Address</FormLabel><FormControl><Input placeholder="House No / Street" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField name="address.city" render={({ field }) => ( <FormItem><FormLabel>City</FormLabel><FormControl><Input placeholder="City" {...field} /></FormControl><FormMessage /></FormItem> )} />
                            <FormField name="address.state" render={({ field }) => ( <FormItem><FormLabel>State</FormLabel><FormControl><Input placeholder="State" {...field} /></FormControl><FormMessage /></FormItem> )} />
                            <FormField name="address.pincode" render={({ field }) => ( <FormItem><FormLabel>Pincode</FormLabel><FormControl><Input placeholder="Pincode" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        </div>
                        <Separator className="!my-6"/>
                        <h4 className="text-md font-medium">Emergency Contact</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField name="emergencyContact.name" render={({ field }) => ( <FormItem><FormLabel>Contact Name</FormLabel><FormControl><Input placeholder="Emergency contact name" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="emergencyContact.relationship" render={({ field }) => ( <FormItem><FormLabel>Relationship</FormLabel><FormControl><Input placeholder="e.g., Father, Spouse" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        </div>
                        <FormField name="emergencyContact.contactNumber" render={({ field }) => ( <FormItem><FormLabel>Contact Number</FormLabel><FormControl><Input placeholder="10-digit mobile number" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    </div>
                 </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
                <AccordionTrigger>3. Insurance Details (Optional)</AccordionTrigger>
                <AccordionContent>
                    <div className="grid pt-4 gap-4 md:grid-cols-2">
                        <FormField name="insuranceDetails.provider" render={({ field }) => ( <FormItem><FormLabel>Insurance Provider</FormLabel><FormControl><Input placeholder="e.g., Star Health" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="insuranceDetails.policyNumber" render={({ field }) => ( <FormItem><FormLabel>Policy Number</FormLabel><FormControl><Input placeholder="e.g., SH12345678" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-4">
                <AccordionTrigger>4. Visit & Admission Details</AccordionTrigger>
                <AccordionContent>
                    <div className="space-y-4 pt-4">
                    <FormField
                        control={form.control}
                        name="visitType"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Visit Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Visit Type" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="OPD">OPD (Outpatient)</SelectItem>
                                        <SelectItem value="IPD" disabled={availableBeds.length === 0}>
                                            IPD (Inpatient) {availableBeds.length === 0 && "(No beds available)"}
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    {watchedVisitType === 'OPD' && (
                        <div className="p-4 border rounded-md bg-secondary/50 space-y-4">
                            <h4 className="font-semibold">OPD Details</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField control={form.control} name="opdDetails.department" render={({ field }) => ( <FormItem><FormLabel>Department</FormLabel><FormControl><Input placeholder="e.g., General Medicine" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="opdDetails.doctorName" render={({ field }) => ( <FormItem><FormLabel>Doctor (Optional)</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Doctor" /></SelectTrigger></FormControl><SelectContent>{doctors.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )} />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormField control={form.control} name="opdDetails.consultationFee" render={({ field }) => ( <FormItem><FormLabel>Consultation Fee</FormLabel><FormControl><Input type="number" placeholder="e.g., 500" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                    <FormField control={form.control} name="opdDetails.paymentMode" render={({ field }) => ( <FormItem><FormLabel>Payment Mode</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Mode" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Cash">Cash</SelectItem><SelectItem value="UPI">UPI</SelectItem><SelectItem value="Card">Card</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                            </div>
                            <FormField control={form.control} name="opdDetails.reasonForVisit" render={({ field }) => ( <FormItem><FormLabel>Reason for Visit</FormLabel><FormControl><Textarea placeholder="Chief complaints / symptoms" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        </div>
                    )}
                    
                    {watchedVisitType === 'IPD' && (
                            <div className="p-4 border rounded-md bg-secondary/50 space-y-4">
                                <h4 className="font-semibold">IPD Details</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField control={form.control} name="ipdDetails.ward" render={({ field }) => ( <FormItem><FormLabel>Ward</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Ward" /></SelectTrigger></FormControl><SelectContent><SelectItem value="General">General</SelectItem><SelectItem value="Private">Private</SelectItem><SelectItem value="ICU">ICU</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="ipdDetails.bedNumber" render={({ field }) => ( 
                                    <FormItem>
                                        <FormLabel>Bed Number</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={availableBeds.length === 0}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder={availableBeds.length === 0 ? "No beds available" : "Select a bed"} />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {availableBeds.map(bed => (
                                                    <SelectItem key={bed.id} value={bed.id}>{bed.id} ({bed.ward})</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem> 
                                )} />
                                </div>
                                <FormField control={form.control} name="ipdDetails.admittingDoctor" render={({ field }) => ( <FormItem><FormLabel>Admitting Doctor (Optional)</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select Doctor" /></SelectTrigger></FormControl><SelectContent>{doctors.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="ipdDetails.advancePayment" render={({ field }) => ( <FormItem><FormLabel>Advance Payment</FormLabel><FormControl><Input type="number" placeholder="e.g., 5000" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="ipdDetails.provisionalDiagnosis" render={({ field }) => ( <FormItem><FormLabel>Provisional Diagnosis</FormLabel><FormControl><Textarea placeholder="Initial diagnosis by the doctor" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        </div>
                    )}
                    </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-5">
                <AccordionTrigger>5. Medical History (Optional)</AccordionTrigger>
                <AccordionContent>
                    <div className="space-y-4 pt-4">
                        <FormField name="medicalHistory.allergies" render={({ field }) => ( <FormItem><FormLabel>Known Allergies</FormLabel><FormControl><Textarea placeholder="e.g., Penicillin, Peanuts" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="medicalHistory.existingDiseases" render={({ field }) => ( <FormItem><FormLabel>Existing Diseases</FormLabel><FormControl><Textarea placeholder="e.g., Diabetes, Hypertension" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="medicalHistory.currentMedications" render={({ field }) => ( <FormItem><FormLabel>Current Medications</FormLabel><FormControl><Textarea placeholder="List any ongoing medications" {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField name="medicalHistory.pastSurgeries" render={({ field }) => ( <FormItem><FormLabel>Past Surgeries</FormLabel><FormControl><Textarea placeholder="List any major surgeries" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>

        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full !mt-10">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Register Patient
        </Button>
      </form>
    </Form>
    <Dialog open={!!receiptData} onOpenChange={(open) => {if (!open) handleDialogClose()}}>
        <DialogContent className="sm:max-w-lg">
            <OpdReceipt data={receiptData} />
        </DialogContent>
    </Dialog>
    </>
  );
}
