'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAppData } from '@/context/app-data-context';
import { notFound, useParams, useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { HeartPulse, FileText, Scan, ClipboardPlus, Microscope, Stethoscope, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';


function DetailItem({ label, value }: { label: string; value?: string | number | null; }) {
    if (!value) return null;
    return (
        <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{label}:</span>
            <span className="font-medium text-right">{value}</span>
        </div>
    );
}

export default function PatientDetailPage() {
    const { patients, bills } = useAppData();
    const params = useParams();
    const searchParams = useSearchParams();
    const queryString = searchParams.toString();
    const patient = patients.find(p => p.id.toLowerCase() === (params.id as string)?.toLowerCase());
    
    const xrayImage = PlaceHolderImages.find(p => p.id === 'xray-placeholder');

    if (!patient) {
        notFound();
    }
    
    const patientBills = bills.filter(b => b.patientId === patient.id);

    const latestVitals = patient.medicalRecord?.vitals?.[patient.medicalRecord.vitals.length - 1];

    return (
        <AppLayout>
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" className="h-7 w-7" asChild>
                    <Link href={`/patients?${queryString}`}>
                        <ArrowLeft className="h-4 w-4" />
                        <span className="sr-only">Back</span>
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Patient Details: {patient.fullName}</h1>
                    <p className="text-muted-foreground">ID: {patient.id}</p>
                </div>
            </div>
            
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Personal Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <DetailItem label="Age" value={patient.age} />
                        <DetailItem label="Gender" value={patient.gender} />
                        <DetailItem label="Date of Birth" value={patient.dateOfBirth ? format(new Date(patient.dateOfBirth), 'dd-MMM-yyyy') : 'N/A'} />
                        <DetailItem label="Blood Group" value={patient.bloodGroup} />
                        <DetailItem label="Marital Status" value={patient.maritalStatus} />
                    </CardContent>
                </Card>
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Contact Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <DetailItem label="Mobile" value={patient.mobileNumber} />
                        <Separator />
                        <p className="text-sm font-medium text-muted-foreground">Address</p>
                        {patient.address ? (
                            <p className="text-sm font-medium">{patient.address.street}, {patient.address.city}, {patient.address.state} - {patient.address.pincode}</p>
                        ) : (
                            <p className="text-sm font-medium text-muted-foreground">N/A</p>
                        )}
                         <Separator />
                        <p className="text-sm font-medium text-muted-foreground">Emergency Contact</p>
                        {patient.emergencyContact ? (
                            <>
                                <DetailItem label="Name" value={patient.emergencyContact.name} />
                                <DetailItem label="Relationship" value={patient.emergencyContact.relationship} />
                                <DetailItem label="Contact" value={patient.emergencyContact.contactNumber} />
                            </>
                        ) : (
                            <p className="text-sm font-medium text-muted-foreground">N/A</p>
                        )}
                    </CardContent>
                </Card>
                <Card className="lg:col-span-1">
                     <CardHeader>
                        <CardTitle>Visit & Admission</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Visit Type:</span>
                            <Badge variant={patient.visitType === 'OPD' ? 'secondary' : 'default'}>{patient.visitType}</Badge>
                        </div>
                        <DetailItem label="Registered On" value={patient.registrationDate ? format(new Date(patient.registrationDate), 'dd-MMM-yyyy') : 'N/A'} />
                        <Separator />
                        {patient.visitType === 'OPD' && patient.opdDetails && (
                            <div className="space-y-3">
                                <h4 className="font-medium text-sm">OPD Details</h4>
                                <DetailItem label="Department" value={patient.opdDetails.department} />
                                <DetailItem label="Doctor" value={patient.opdDetails.doctorName} />
                                <DetailItem label="Fee" value={`₹${patient.opdDetails.consultationFee.toFixed(2)}`} />
                                <p className="text-sm"><span className="text-muted-foreground">Reason:</span> {patient.opdDetails.reasonForVisit}</p>
                            </div>
                        )}
                         {patient.visitType === 'IPD' && patient.ipdDetails && (
                            <div className="space-y-3">
                                <h4 className="font-medium text-sm">IPD Details</h4>
                                <DetailItem label="Admission Date" value={patient.registrationDate ? format(new Date(patient.registrationDate), 'dd MMM yyyy, hh:mm a') : 'N/A'} />
                                <DetailItem label="Ward" value={patient.ipdDetails.ward} />
                                <DetailItem label="Bed Number" value={patient.ipdDetails.bedNumber} />
                                <DetailItem label="Admitting Doctor" value={patient.ipdDetails.admittingDoctor} />
                                <DetailItem label="Advance Paid" value={`₹${patient.ipdDetails.advancePayment.toFixed(2)}`} />
                                <p className="text-sm"><span className="text-muted-foreground">Diagnosis:</span> {patient.ipdDetails.provisionalDiagnosis}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
                
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><HeartPulse/>Vitals Log</CardTitle>
                        <CardDescription>Latest vital signs recorded for the patient.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         {latestVitals ? (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                                <div className="p-4 bg-secondary rounded-lg">
                                    <p className="text-sm text-muted-foreground">Blood Pressure</p>
                                    <p className="text-2xl font-bold">{latestVitals.bloodPressure}</p>
                                    <p className="text-xs text-muted-foreground">mmHg</p>
                                </div>
                                <div className="p-4 bg-secondary rounded-lg">
                                    <p className="text-sm text-muted-foreground">Heart Rate</p>
                                    <p className="text-2xl font-bold">{latestVitals.heartRate}</p>
                                    <p className="text-xs text-muted-foreground">BPM</p>
                                </div>
                                <div className="p-4 bg-secondary rounded-lg">
                                    <p className="text-sm text-muted-foreground">Temperature</p>
                                    <p className="text-2xl font-bold">{latestVitals.temperature}°C</p>
                                    <p className="text-xs text-muted-foreground">Celsius</p>
                                </div>
                                <div className="p-4 bg-secondary rounded-lg">
                                    <p className="text-sm text-muted-foreground">SpO2</p>
                                    <p className="text-2xl font-bold">{latestVitals.spo2}%</p>
                                    <p className="text-xs text-muted-foreground">Oxygen Saturation</p>
                                </div>
                                <p className="col-span-full text-center text-xs text-muted-foreground mt-2">Last updated: {format(new Date(latestVitals.timestamp), "dd MMM yyyy, hh:mm a")}</p>
                            </div>
                         ) : (
                             <p className="text-sm text-muted-foreground text-center py-4">No vital signs recorded.</p>
                         )}
                    </CardContent>
                </Card>

                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Stethoscope/>Medical History</CardTitle>
                        <CardDescription>Allergies and pre-existing conditions.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-2 gap-x-8 gap-y-4">
                        <div><h4 className="font-semibold text-sm">Allergies</h4><p className="text-sm text-muted-foreground">{patient.medicalHistory?.allergies || 'No known allergies'}</p></div>
                        <div><h4 className="font-semibold text-sm">Existing Chronic Diseases</h4><p className="text-sm text-muted-foreground">{patient.medicalHistory?.existingDiseases || 'None'}</p></div>
                        <div><h4 className="font-semibold text-sm">Current Medications</h4><p className="text-sm text-muted-foreground">{patient.medicalHistory?.currentMedications || 'None'}</p></div>
                        <div><h4 className="font-semibold text-sm">Past Surgeries</h4><p className="text-sm text-muted-foreground">{patient.medicalHistory?.pastSurgeries || 'None'}</p></div>
                    </CardContent>
                </Card>
                
                 <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><FileText/>Billing History</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {patientBills.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Invoice #</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Doctor</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {patientBills.map(bill => (
                                        <TableRow key={bill.id}>
                                            <TableCell className="font-medium">{bill.invoiceNumber}</TableCell>
                                            <TableCell>{format(new Date(bill.date), 'dd-MMM-yyyy')}</TableCell>
                                            <TableCell>{bill.doctorName}</TableCell>
                                            <TableCell className="text-right">₹{bill.grandTotal.toFixed(2)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">No billing history found.</p>
                        )}
                    </CardContent>
                </Card>

                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><ClipboardPlus/>Prescription History</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {patient.medicalRecord?.prescriptions?.length ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Medication</TableHead>
                                        <TableHead>Dosage</TableHead>
                                        <TableHead>Frequency</TableHead>
                                        <TableHead>Duration</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {patient.medicalRecord.prescriptions.map(p => (
                                        <TableRow key={p.id}>
                                            <TableCell>{format(new Date(p.date), 'dd-MMM-yyyy')}</TableCell>
                                            <TableCell className="font-medium">{p.medication}</TableCell>
                                            <TableCell>{p.dosage}</TableCell>
                                            <TableCell>{p.frequency}</TableCell>
                                            <TableCell>{p.duration}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">No prescriptions found.</p>
                        )}
                    </CardContent>
                </Card>

                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Lab & Imaging Reports</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Tabs defaultValue="lab">
                            <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
                                <TabsTrigger value="lab"><Microscope className="mr-2 h-4 w-4"/>Lab Reports</TabsTrigger>
                                <TabsTrigger value="imaging"><Scan className="mr-2 h-4 w-4"/>Imaging</TabsTrigger>
                            </TabsList>
                            <TabsContent value="lab" className="mt-4">
                                {patient.medicalRecord?.labReports?.length ? (
                                    <Table>
                                        <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Test Name</TableHead><TableHead>Result</TableHead></TableRow></TableHeader>
                                        <TableBody>
                                            {patient.medicalRecord.labReports.map(r => (
                                                <TableRow key={r.id}>
                                                    <TableCell>{format(new Date(r.date), 'dd-MMM-yyyy')}</TableCell>
                                                    <TableCell className="font-medium">{r.testName}</TableCell>
                                                    <TableCell>{r.result}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : ( <p className="text-sm text-muted-foreground text-center py-4">No lab reports found.</p> )}
                            </TabsContent>
                            <TabsContent value="imaging" className="mt-4">
                                {patient.medicalRecord?.imagingReports?.length ? (
                                    patient.medicalRecord.imagingReports.map(report => (
                                        <div key={report.id} className="grid md:grid-cols-2 gap-6">
                                            {xrayImage?.imageUrl && report.imageUrl === 'xray-placeholder' && (
                                                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border">
                                                    <Image src={xrayImage.imageUrl} alt={report.title} fill className="object-cover" data-ai-hint={xrayImage.imageHint} />
                                                </div>
                                            )}
                                            <div className="space-y-4">
                                                <h4 className="font-bold">{report.title} ({report.modality})</h4>
                                                <div><p className="font-semibold text-sm">Findings</p><p className="text-sm text-muted-foreground">{report.findings}</p></div>
                                                <div><p className="font-semibold text-sm">Impression</p><p className="text-sm text-muted-foreground">{report.impression}</p></div>
                                                <p className="text-xs text-muted-foreground">Report date: {format(new Date(report.date), 'dd-MMM-yyyy')}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : ( <p className="text-sm text-muted-foreground text-center py-4">No imaging reports found.</p> )}
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>

            </div>
        </AppLayout>
    );
}
