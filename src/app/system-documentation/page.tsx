'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ArrowDown } from 'lucide-react';

function Section({ title, description, children }: { title: string, description: string, children: React.ReactNode }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none text-card-foreground">
                {children}
            </CardContent>
        </Card>
    )
}

export default function SystemDocumentationPage() {
    return (
        <AppLayout>
            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">System Documentation</h1>
                    <p className="text-muted-foreground">Software Requirements Specification (SRS) and System Flowchart for MediTrack Pro.</p>
                </div>

                <Section title="1. Introduction" description="High-level overview of the MediTrack Pro system.">
                    <div className="space-y-4">
                        <div>
                            <h4>1.1 Purpose</h4>
                            <p>The purpose of this document is to provide a detailed description of the requirements for the MediTrack Pro Hospital Management System. It will serve as a guide for developers, administrators, and stakeholders to understand the system's capabilities, constraints, and functionalities.</p>
                        </div>
                        <div>
                            <h4>1.2 Scope</h4>
                            <p>This system is a web-based application designed to manage the core operations of a small to medium-sized hospital. The scope includes user authentication, role-based access control, patient management (registration, admission, discharge), nursing workflows, inventory control, pharmacy billing, and administrative oversight.</p>
                        </div>
                    </div>
                </Section>
                
                <Section title="2. User Roles & Responsibilities" description="Definition of user roles and their permissions within the system.">
                    <ul>
                        <li><strong>Admin:</strong> Has full access to all system modules. Manages employees, hospital layout (beds/wards), and has oversight of all operations.</li>
                        <li><strong>Receptionist:</strong> Manages patient registration, creates new patient records (OPD/IPD), and can view patient/employee lists.</li>
                        <li><strong>Doctor:</strong> Can view their assigned patients, patient history, and medical records. Their dashboard provides an overview of their appointments and patient load.</li>
                        <li><strong>Nurse:</strong> Uses the central "Nursing Station" to manage patient care, including recording vitals, adding clinical notes, and executing shift handovers.</li>
                        <li><strong>Pharmacist:</strong> Manages the pharmacy, including creating patient bills, dispensing medication, viewing inventory, and requesting new stock orders.</li>
                    </ul>
                </Section>

                <Section title="3. Functional Requirements" description="Detailed breakdown of system features by module.">
                    <div className="space-y-4">
                        <div>
                            <h4>3.1 Authentication</h4>
                            <ul>
                                <li>Users shall log in with an email and password.</li>
                                <li>The system shall redirect users to their role-specific dashboard upon successful login.</li>
                            </ul>
                        </div>
                        <div>
                            <h4>3.2 Patient Management</h4>
                            <ul>
                                <li>Receptionists can register new patients as either Outpatient (OPD) or Inpatient (IPD).</li>
                                <li>Patient IDs are generated automatically with a prefix based on their admission type (e.g., OPD, ICU, GEN).</li>
                                <li>The IPD registration option is disabled if no beds are available.</li>
                                <li>All authorized users can view a list of all patients and access a detailed profile page for each patient.</li>
                                <li>The patient profile page displays personal info, visit history, medical records, prescription history, and billing history.</li>
                            </ul>
                        </div>
                        <div>
                            <h4>3.3 Nursing Station</h4>
                            <ul>
                                <li>A central workstation for all nursing staff, organized by hospital wards (ICU, Private, General, OPD).</li>
                                <li>Nurses can view all patients in a ward and see their currently assigned nurse.</li>
                                <li>Nurses can record patient vitals (BP, heart rate, temp, SpO2). The system requires the nurse to select their name for accountability.</li>
                                <li>Nurses can add clinical notes for any patient.</li>
                                <li>Nurses can perform a patient handover, re-assigning the patient to a nurse on the next shift and logging a detailed handover note.</li>
                            </ul>
                        </div>
                        <div>
                            <h4>3.4 Billing & Pharmacy</h4>
                            <ul>
                                <li>Pharmacists can create a new bill for a patient by searching their ID.</li>
                                <li>Medications and supplies can be added to the bill from the inventory.</li>
                                <li>The system allows for specifying the doctor who prescribed the medicine and the nurse who is collecting it.</li>
                                <li>Upon generating an invoice, the system automatically deducts items from inventory and logs dispensed medications in the patient's prescription history.</li>
                            </ul>
                        </div>
                         <div>
                            <h4>3.5 Administration</h4>
                            <ul>
                                <li>Admins can view and add new employees.</li>
                                <li>Admins can manage the hospital layout, including adding and removing beds from wards on different floors. Beds can only be removed if they are 'Available'.</li>
                                <li>Admins have access to the Order Approvals page to approve or deny stock requests from the pharmacy.</li>
                            </ul>
                        </div>
                    </div>
                </Section>
                
                <Card>
                    <CardHeader>
                        <CardTitle>4. System Workflows</CardTitle>
                        <CardDescription>A visual breakdown of the primary user flows within MediTrack Pro.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="rounded-lg border bg-secondary/30 p-6">
                            <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">1</div>
                                <h4 className="text-lg font-semibold">New Patient Registration (OPD)</h4>
                            </div>
                            <ol className="mt-4 list-decimal space-y-2 pl-16 text-sm">
                                <li>A <strong>Receptionist</strong> logs in and navigates to the "Patients" page.</li>
                                <li>They click "Add Patient" to open the registration form.</li>
                                <li>They fill in personal details and select "OPD" as the visit type.</li>
                                <li>They complete the OPD-specific fields (department, fee, reason for visit).</li>
                                <li>Upon submission, a unique ID (e.g., OPD0001) is generated, the patient is created, and an OPD receipt is shown.</li>
                                <li>The new patient now appears in the "OPD" tab of the Nursing Station.</li>
                            </ol>
                        </div>
                        
                        <div className="flex justify-center"><ArrowDown className="h-8 w-8 text-muted-foreground" /></div>

                        <div className="rounded-lg border bg-secondary/30 p-6">
                            <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">2</div>
                                <h4 className="text-lg font-semibold">Patient Admission (OPD to IPD)</h4>
                            </div>
                            <ol className="mt-4 list-decimal space-y-2 pl-16 text-sm">
                                <li>A <strong>Receptionist</strong> finds an existing OPD patient in the "Patients" list.</li>
                                <li>They click the "Admit" button for that patient.</li>
                                <li>A dialog appears, prompting for IPD details (Ward, Bed Number, Admitting Doctor, etc.).</li>
                                <li>Upon submission, the patient's status changes from OPD to IPD.</li>
                                <li>The patient's assigned bed status becomes "Occupied".</li>
                                <li>The patient is now visible in the appropriate ward on the Nursing Station page.</li>
                            </ol>
                        </div>
                        
                        <div className="flex justify-center"><ArrowDown className="h-8 w-8 text-muted-foreground" /></div>
                        
                        <div className="rounded-lg border bg-secondary/30 p-6">
                             <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">3</div>
                                <h4 className="text-lg font-semibold">Pharmacy Billing & Dispensing</h4>
                            </div>
                            <ol className="mt-4 list-decimal space-y-2 pl-16 text-sm">
                                <li>A <strong>Pharmacist</strong> logs in and navigates to "Create Bill".</li>
                                <li>They enter the patient's ID to fetch their details.</li>
                                <li>They add medications to the bill cart from inventory.</li>
                                <li>They select the collecting nurse from a dropdown.</li>
                                <li>They click "Generate Invoice" to finalize the bill.</li>
                                <li>The system deducts item quantities from inventory stock.</li>
                                <li>A permanent prescription record is added to the patient's medical file.</li>
                            </ol>
                        </div>

                        <div className="flex justify-center"><ArrowDown className="h-8 w-8 text-muted-foreground" /></div>

                        <div className="rounded-lg border bg-secondary/30 p-6">
                             <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">4</div>
                                <h4 className="text-lg font-semibold">Nursing Shift Handover</h4>
                            </div>
                            <ol className="mt-4 list-decimal space-y-2 pl-16 text-sm">
                                <li>A <strong>Nurse</strong> views their assigned patients in the "Nursing Station".</li>
                                <li>For a specific patient, they click "Handover".</li>
                                <li>A dialog opens. The nurse selects the incoming nurse.</li>
                                <li>They write a summary note detailing the patient's current status.</li>
                                <li>Upon submission, the patient's `assignedNurseId` is updated.</li>
                                <li>The handover note is logged in the patient's history.</li>
                            </ol>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
