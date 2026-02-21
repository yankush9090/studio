'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAppData } from '@/context/app-data-context';
import { notFound, useParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Separator } from '@/components/ui/separator';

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
    const { patients } = useAppData();
    const params = useParams();
    const patient = patients.find(p => p.id.toLowerCase() === (params.id as string)?.toLowerCase());

    if (!patient) {
        notFound();
    }

    return (
        <AppLayout>
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Patient Details: {patient.fullName}</h1>
                <p className="text-muted-foreground">ID: {patient.id}</p>
            </div>
            
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Personal Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <DetailItem label="Age" value={patient.age} />
                        <DetailItem label="Gender" value={patient.gender} />
                        <DetailItem label="Date of Birth" value={patient.dateOfBirth ? format(new Date(patient.dateOfBirth), 'dd MMM yyyy') : 'N/A'} />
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
                        <DetailItem label="Registered On" value={patient.registrationDate ? format(new Date(patient.registrationDate), 'dd MMM yyyy') : 'N/A'} />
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
                        <CardTitle>Medical History</CardTitle>
                        <CardDescription>A log of past diagnoses and treatments.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-2 gap-x-8 gap-y-4">
                        <div><h4 className="font-semibold text-sm">Allergies</h4><p className="text-sm text-muted-foreground">{patient.medicalHistory?.allergies || 'No known allergies'}</p></div>
                        <div><h4 className="font-semibold text-sm">Existing Chronic Diseases</h4><p className="text-sm text-muted-foreground">{patient.medicalHistory?.existingDiseases || 'None'}</p></div>
                        <div><h4 className="font-semibold text-sm">Current Medications</h4><p className="text-sm text-muted-foreground">{patient.medicalHistory?.currentMedications || 'None'}</p></div>
                        <div><h4 className="font-semibold text-sm">Past Surgeries</h4><p className="text-sm text-muted-foreground">{patient.medicalHistory?.pastSurgeries || 'None'}</p></div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
