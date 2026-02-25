'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowDown, Database, AlertTriangle, ShieldCheck } from 'lucide-react';

function Section({ title, description, children, icon: Icon }: { title: string, description: string, children: React.ReactNode, icon: React.ElementType }) {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-start gap-4">
                    <Icon className="h-8 w-8 text-primary mt-1" />
                    <div>
                        <CardTitle>{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none text-card-foreground prose-headings:text-foreground prose-strong:text-foreground">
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
                    <h1 className="text-3xl font-bold tracking-tight">System Architecture & Database Design</h1>
                    <p className="text-muted-foreground">An architectural analysis of MediTrack Pro for long-term stability and scale.</p>
                </div>

                <Section title="Step 1: Normalized Database Schema" description="A foundational, normalized relational schema designed for data integrity." icon={Database}>
                    <p>
                        The first step in designing a robust system is to define a normalized data structure. This ensures data integrity and minimizes redundancy. The following tables represent the core entities of MediTrack Pro.
                    </p>
                    <div className="space-y-4">
                        <Table>
                            <TableHeader><TableRow><TableHead>Table Name</TableHead><TableHead>Description</TableHead></TableRow></TableHeader>
                            <TableBody>
                                <TableRow><TableCell><strong>employees</strong></TableCell><TableCell>Stores user data, including credentials and roles (doctors, nurses, admins).</TableCell></TableRow>
                                <TableRow><TableCell><strong>patients</strong></TableCell><TableCell>Core patient demographic and contact information.</TableCell></TableRow>
                                <TableRow><TableCell><strong>patient_visits</strong></TableCell><TableCell>Tracks every patient interaction (OPD or IPD) as a distinct visit. Links to `patients`.</TableCell></TableRow>
                                <TableRow><TableCell><strong>ipd_admissions</strong></TableCell><TableCell>Details for inpatient stays, including bed assignment and diagnosis. Links to `patient_visits`.</TableCell></TableRow>
                                <TableRow><TableCell><strong>vitals</strong></TableCell><TableCell>Time-series data for patient vital signs. Links to `patient_visits`.</TableCell></TableRow>
                                <TableRow><TableCell><strong>inventory_items</strong></TableCell><TableCell>Master list of all medications and supplies.</TableCell></TableRow>
                                <TableRow><TableCell><strong>inventory_stock</strong></TableCell><TableCell>Tracks the current quantity of each item. Links to `inventory_items`.</TableCell></TableRow>
                                <TableRow><TableCell><strong>invoices</strong></TableCell><TableCell>Header information for each bill. Links to `patient_visits`.</TableCell></TableRow>
                                <TableRow><TableCell><strong>invoice_items</strong></TableCell><TableCell>Line items for each invoice. Links to `invoices` and `inventory_items`.</TableCell></TableRow>
                                <TableRow><TableCell><strong>payments</strong></TableCell><TableCell>Records every financial transaction against an invoice. Links to `invoices`.</TableCell></TableRow>
                            </TableBody>
                        </Table>
                        <p><strong>Indexing Strategy:</strong> Primary keys are on `id` fields. Foreign keys (`*_id`) are indexed to accelerate joins. Additionally, `patients(mobileNumber)`, `employees(email)`, `vitals(visit_id, timestamp)`, and `payments(payment_date)` are indexed for common query patterns.</p>
                    </div>
                </Section>
                
                <div className="flex justify-center"><ArrowDown className="h-8 w-8 text-muted-foreground" /></div>

                <Section title="Step 2: Analysis of Weaknesses Under Load" description="Simulating 10,000 daily active users to identify critical architectural flaws." icon={AlertTriangle}>
                    <p>A normalized schema is clean but performs poorly under high load. With 10,000 DAUs in a multi-hundred-bed hospital, the following critical failures will occur:</p>
                    <h4>1. Write Contention on `inventory_stock`</h4>
                    <ul>
                        <li><strong>Problem:</strong> Every pharmacy sale for a popular item like Paracetamol attempts to lock and update the same row in the `inventory_stock` table. With hundreds of concurrent sales, this leads to massive lock contention, deadlocks, and transaction timeouts. The pharmacy billing system will grind to a halt.</li>
                        <li><strong>Impact:</strong> Catastrophic failure of the billing and pharmacy module.</li>
                    </ul>
                    <h4>2. Slow Patient Dashboard & Profile Rendering</h4>
                    <ul>
                        <li><strong>Problem:</strong> To display a patient's current status (e.g., bed number, outstanding balance), the system must perform multiple `JOIN` operations across `patients`, `patient_visits`, `ipd_admissions`, `invoices`, and `payments`. For a patient with a long history, these queries become prohibitively slow.</li>
                        <li><strong>Impact:</strong> Unresponsive UI, especially in high-traffic areas like the Nursing Station and Reception.</li>
                    </ul>
                    <h4>3. Unscalable Vitals and Medical Records</h4>
                     <ul>
                        <li><strong>Problem:</strong> The `vitals` table will grow by millions of records per year. Querying for a patient's complete vital history for a chart will require a full table scan over a massive dataset, leading to high latency and database load.</li>
                        <li><strong>Impact:</strong> Sluggish patient charts; doctors unable to get a quick overview of a patient's history.</li>
                    </ul>
                    <h4>4. Financial Dashboard Inefficiency</h4>
                    <ul>
                        <li><strong>Problem:</strong> Calculating "Total Daily Revenue" requires a `SUM()` aggregation over all transactions for the day. While fast initially, generating weekly or monthly summaries on the fly will become progressively slower as the `payments` table grows.</li>
                        <li><strong>Impact:</strong> Financial dashboard becomes slow and resource-intensive, potentially impacting other database operations.</li>
                    </ul>
                </Section>

                <div className="flex justify-center"><ArrowDown className="h-8 w-8 text-muted-foreground" /></div>

                <Section title="Step 3: Proposed Architecture for Scale" description="A denormalized, event-driven architecture optimized for high-throughput and long-term stability." icon={ShieldCheck}>
                    <p>The solution is to abandon the purely normalized approach and embrace strategic denormalization and asynchronous processing. We must separate read and write concerns (CQRS pattern).</p>
                    
                    <h4>1. Solution for Inventory: Event Sourcing</h4>
                    <p>Instead of updating stock in-place, we treat inventory changes as immutable events.</p>
                     <ul>
                        <li><strong>New Table: `inventory_ledger` (Append-Only):</strong> We create a log of all stock movements: `(item_id, quantity_change, source_id, timestamp)`. Examples: `('INV001', -2, 'Invoice-123')`, `('INV001', +500, 'PO-456')`.</li>
                        <li><strong>Process:</strong> Writes are now incredibly fast `INSERT` operations to the ledger. A separate, asynchronous process (e.g., a nightly job or a database trigger) reads this ledger to calculate and update the `inventory_stock` table.</li>
                        <li><strong>Benefit:</strong> This eliminates write contention entirely. The billing system remains highly responsive, and we gain a perfect, auditable history of every stock movement.</li>
                    </ul>

                    <h4>2. Solution for Patient Data: Patient Summary Record</h4>
                    <p>We create a denormalized summary document for each patient that is optimized for fast reads.</p>
                     <ul>
                        <li><strong>New Table: `patient_summaries`</strong>: A single record per patient containing frequently accessed data: `patient_id`, `fullName`, `current_visit_id`, `current_bed`, `current_doctor`, `outstanding_balance`, `last_vitals_summary`.</li>
                        <li><strong>Process:</strong> Whenever a critical event occurs (e.g., a new vital is recorded, a payment is made, a patient is admitted), a background process updates this single summary document.</li>
                        <li><strong>Benefit:</strong> Loading the patient list for the Nursing Station now requires reading from one table with no joins. A patient's outstanding balance is a simple field read, making the discharge check instantaneous.</li>
                    </ul>

                     <h4>3. Solution for Vitals: Time-Series Partitioning</h4>
                    <p>To manage the massive growth of the `vitals` table, we partition it by time.</p>
                     <ul>
                        <li><strong>New Structure:</strong> Instead of one giant `vitals` table, we create `vitals_2026_Q1`, `vitals_2026_Q2`, etc.</li>
                        <li><strong>Process:</strong> The application logic writes to the current partition. Queries for recent data only hit the small, active partition. Historical queries can scan older partitions.</li>
                        <li><strong>Benefit:</strong> This keeps the active write/read table small and fast, ensuring patient charts load quickly while retaining historical data.</li>
                    </ul>

                     <h4>4. Solution for Financials: Materialized Views</h4>
                    <p>We pre-calculate financial summaries instead of computing them on every page load.</p>
                     <ul>
                        <li><strong>New Tables: `daily_financial_summary`, `monthly_financial_summary`</strong>. These tables store aggregated data like `total_revenue` and `revenue_by_mode`.</li>
                        <li><strong>Process:</strong> A trigger on the `payments` table or a scheduled job updates these summary tables upon each new transaction.</li>
                        <li><strong>Benefit:</strong> The financial dashboard reads from these small, pre-aggregated tables, making it load instantly regardless of the size of the main transaction log.</li>
                    </ul>
                </Section>
            </div>
        </AppLayout>
    );
}
