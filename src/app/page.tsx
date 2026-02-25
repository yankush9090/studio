'use client';

import Link from 'next/link';
import Image from 'next/image';
import * as React from 'react';
import Autoplay from 'embla-carousel-autoplay';
import { Button } from '@/components/ui/button';
import { Stethoscope, CheckCircle, Mail, Phone, MapPin, HeartPulse, Workflow, TrendingUp, LayoutDashboard, Users, Receipt, DollarSign, Package } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';

function FeatureCard({ imageUrl, imageHint, title, description }: { imageUrl: string, imageHint: string, title: string, description: string }) {
  return (
    <div className="flex flex-col bg-card rounded-lg shadow-md transition-transform hover:scale-105 overflow-hidden">
      <div className="relative h-48 w-full">
         <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-cover"
            data-ai-hint={imageHint}
        />
      </div>
      <div className="p-6 text-center">
        <h3 className="mb-2 text-xl font-bold">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function DetailedFeature({ icon: Icon, title, description }: { icon: React.ElementType, title: string, description: string }) {
    return (
        <div className="flex gap-4">
            <Icon className="h-8 w-8 text-primary mt-1 shrink-0" />
            <div>
                <h4 className="font-bold">{title}</h4>
                <p className="text-muted-foreground text-sm">{description}</p>
            </div>
        </div>
    );
}

export default function LandingPage() {
    const plugin = React.useRef(
        Autoplay({ delay: 5000, stopOnInteraction: true })
    );

    const heroImages = [
        PlaceHolderImages.find(p => p.id === 'landing-hero-1'),
        PlaceHolderImages.find(p => p.id === 'landing-hero-2'),
        PlaceHolderImages.find(p => p.id === 'landing-hero-3'),
    ].filter(Boolean);

    const featureDashboard = PlaceHolderImages.find(p => p.id === 'feature-dashboard');
    const featurePatientManagement = PlaceHolderImages.find(p => p.id === 'feature-patient-management');
    const featureInventory = PlaceHolderImages.find(p => p.id === 'feature-inventory');
    const featureBilling = PlaceHolderImages.find(p => p.id === 'feature-billing');

    return (
        <div className="bg-background text-foreground">
            {/* Header */}
            <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
                    <Link href="/" className="flex items-center gap-2 font-bold text-lg">
                        <Stethoscope className="h-6 w-6 text-primary" />
                        <span>MediTrack Pro</span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <Button asChild variant="outline">
                            <Link href="#contact">Contact Us</Link>
                        </Button>
                        <Button asChild>
                            <Link href="/login">Sign In</Link>
                        </Button>
                    </div>
                </div>
            </header>

            <main>
                {/* Hero Section */}
                <section className="relative h-[60vh] min-h-[500px] text-white">
                    <Carousel
                        plugins={[plugin.current]}
                        className="absolute inset-0 w-full h-full"
                        onMouseEnter={plugin.current.stop}
                        onMouseLeave={plugin.current.reset}
                    >
                        <CarouselContent className="h-full">
                            {heroImages.map((image, index) => image && (
                                <CarouselItem key={index} className="h-full">
                                    <Image
                                        src={image.imageUrl}
                                        alt={image.description}
                                        fill
                                        className="object-cover"
                                        priority={index === 0}
                                        data-ai-hint={image.imageHint}
                                    />
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                    </Carousel>

                    <div className="absolute inset-0 bg-black/50" />

                    <div className="relative z-10 p-4 flex flex-col items-center justify-center text-center h-full">
                        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl">
                            Revolutionize Your Hospital Management
                        </h1>
                        <p className="max-w-3xl mx-auto mt-4 text-lg md:text-xl text-gray-200">
                            MediTrack Pro is an all-in-one solution designed to streamline operations, enhance patient care, and boost efficiency.
                        </p>
                        <Button size="lg" className="mt-8" asChild>
                            <Link href="/login">Get Started</Link>
                        </Button>
                    </div>
                </section>

                {/* What We Do Section */}
                <section id="features" className="py-16 md:py-24 bg-secondary/50">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="text-center max-w-3xl mx-auto">
                            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">What We Do</h2>
                            <p className="mt-4 text-lg text-muted-foreground">
                                We provide a powerful, role-based platform to manage every aspect of your hospital's workflow.
                            </p>
                        </div>
                        <div className="grid gap-8 mt-12 md:grid-cols-2 lg:grid-cols-4">
                           {featureDashboard && (
                                <FeatureCard
                                    imageUrl={featureDashboard.imageUrl}
                                    imageHint={featureDashboard.imageHint}
                                    title="Comprehensive Dashboards"
                                    description="Role-specific dashboards provide instant insights into key metrics for admins, doctors, and pharmacists."
                                />
                           )}
                           {featurePatientManagement && (
                                <FeatureCard
                                    imageUrl={featurePatientManagement.imageUrl}
                                    imageHint={featurePatientManagement.imageHint}
                                    title="Seamless Patient Management"
                                    description="From registration and admission to discharge and reporting, manage the complete patient lifecycle."
                                />
                           )}
                           {featureInventory && (
                                <FeatureCard
                                    imageUrl={featureInventory.imageUrl}
                                    imageHint={featureInventory.imageHint}
                                    title="Smart Inventory Control"
                                    description="Track medicine stock, get low-stock alerts, and manage order requests to prevent stockouts."
                                />
                           )}
                           {featureBilling && (
                                <FeatureCard
                                    imageUrl={featureBilling.imageUrl}
                                    imageHint={featureBilling.imageHint}
                                    title="Integrated Billing & Orders"
                                    description="Generate patient bills, manage pharmacy sales, and approve new inventory orders all in one place."
                                />
                           )}
                        </div>
                    </div>
                </section>
                
                {/* How We Do It Section */}
                <section id="how-it-works" className="py-16 md:py-24">
                     <div className="container mx-auto px-4 md:px-6">
                        <div className="text-center max-w-3xl mx-auto">
                            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">How It Works</h2>
                            <p className="mt-4 text-lg text-muted-foreground">
                                A simple, intuitive process to get your hospital running smarter.
                            </p>
                        </div>
                        <div className="relative mt-12">
                             <div className="absolute left-1/2 top-0 h-full w-px bg-border -translate-x-1/2 hidden md:block" aria-hidden="true"></div>
                            <div className="grid gap-12 md:grid-cols-3">
                                <div className="text-center">
                                    <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-primary text-primary-foreground font-bold text-2xl">1</div>
                                    <h3 className="text-xl font-bold">Login & Access</h3>
                                    <p className="mt-2 text-muted-foreground">Staff log in to a secure, role-based dashboard tailored to their specific tasks and permissions.</p>
                                </div>
                                <div className="text-center">
                                    <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-primary text-primary-foreground font-bold text-2xl">2</div>
                                    <h3 className="text-xl font-bold">Manage & Track</h3>
                                    <p className="mt-2 text-muted-foreground">Access real-time data on patients, bed occupancy, inventory, and appointments from anywhere.</p>
                                </div>
                                <div className="text-center">
                                    <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-primary text-primary-foreground font-bold text-2xl">3</div>
                                    <h3 className="text-xl font-bold">Analyze & Optimize</h3>
                                    <p className="mt-2 text-muted-foreground">Utilize AI-powered tools and comprehensive reports to make data-driven decisions and optimize hospital operations.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* New Feature List Section */}
                <section id="core-features" className="py-16 md:py-24 bg-background">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="text-center max-w-3xl mx-auto">
                            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">A Feature for Every Need</h2>
                            <p className="mt-4 text-lg text-muted-foreground">
                                MediTrack Pro is packed with powerful tools to cover every aspect of hospital management.
                            </p>
                        </div>
                        <div className="grid gap-x-8 gap-y-10 mt-12 md:grid-cols-2 lg:grid-cols-3">
                            <DetailedFeature 
                                icon={LayoutDashboard}
                                title="Role-Based Dashboards"
                                description="Custom-tailored dashboards for Admins, Doctors, Pharmacists, and Receptionists, providing relevant data at a glance."
                            />
                            <DetailedFeature 
                                icon={HeartPulse}
                                title="Centralized Nursing Station"
                                description="A floor-wise command center for nurses to manage patient care, vitals, notes, and shift handovers efficiently."
                            />
                            <DetailedFeature 
                                icon={Users}
                                title="Complete Patient Lifecycle"
                                description="Manage everything from patient registration (OPD/IPD), admission, transfers, to final discharge and medical history access."
                            />
                            <DetailedFeature 
                                icon={Receipt}
                                title="Integrated Pharmacy & Billing"
                                description="Generate invoices, dispense medicines, and automatically update inventory and patient prescription records in one seamless flow."
                            />
                            <DetailedFeature 
                                icon={DollarSign}
                                title="Real-Time Financial Dashboard"
                                description="Track daily revenue, analyze payment modes, and manage transactions with a live financial overview for administrators."
                            />
                            <DetailedFeature 
                                icon={Package}
                                title="Inventory & Order Management"
                                description="Smart stock tracking with reorder-level alerts, plus a full workflow for creating and approving new stock orders."
                            />
                        </div>
                    </div>
                </section>

                {/* Why Choose Us Section */}
                <section id="advantages" className="py-16 md:py-24 bg-secondary/50">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="text-center max-w-3xl mx-auto">
                            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Why Choose MediTrack Pro?</h2>
                            <p className="mt-4 text-lg text-muted-foreground">
                                Discover the unique features and core advantages that set our platform apart from the rest.
                            </p>
                        </div>
                        <div className="grid gap-12 mt-12 md:grid-cols-2 lg:gap-16">
                            <div>
                                <h3 className="text-2xl font-bold mb-6 text-center md:text-left">What Makes Us Unique</h3>
                                <div className="space-y-6">
                                    <div className="flex gap-4">
                                        <HeartPulse className="h-8 w-8 text-primary mt-1 shrink-0" />
                                        <div>
                                            <h4 className="font-bold">Centralized Nursing Command Center</h4>
                                            <p className="text-muted-foreground">Our unified Nursing Station provides a real-time overview of all wards and OPD, enabling nurses to manage patient assignments, record vitals, and execute detailed shift handovers seamlessly.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <Workflow className="h-8 w-8 text-primary mt-1 shrink-0" />
                                        <div>
                                            <h4 className="font-bold">Fully Integrated Role-Based Experience</h4>
                                            <p className="text-muted-foreground">MediTrack Pro isn't just a collection of modules. It's a cohesive ecosystem where the interface and functionality adapt to each user's role, from receptionist to admin, ensuring a focused and efficient workflow.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <TrendingUp className="h-8 w-8 text-primary mt-1 shrink-0" />
                                        <div>
                                            <h4 className="font-bold">Real-Time Hospital-Wide Sync</h4>
                                            <p className="text-muted-foreground">When a patient is admitted, a bed is occupied, or a bill is generated, the entire system updates instantly. This live synchronization provides unparalleled operational awareness.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold mb-6 text-center md:text-left">Core Advantages</h3>
                                <div className="space-y-6">
                                    <div className="flex gap-4">
                                        <CheckCircle className="h-8 w-8 text-accent-foreground mt-1 shrink-0" />
                                        <div>
                                            <h4 className="font-bold">Centralized & Secure Data</h4>
                                            <p className="text-muted-foreground">Eliminate data silos. Access all patient, employee, and inventory data from a single, secure platform, ensuring consistency and reliability.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <CheckCircle className="h-8 w-8 text-accent-foreground mt-1 shrink-0" />
                                        <div>
                                            <h4 className="font-bold">Drastically Improved Efficiency</h4>
                                            <p className="text-muted-foreground">Automate routine tasks like patient admission, billing, and inventory requests. This frees up valuable staff time to focus on what matters most: patient care.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <CheckCircle className="h-8 w-8 text-accent-foreground mt-1 shrink-0" />
                                        <div>
                                            <h4 className="font-bold">Enhanced Clinical Decision-Making</h4>
                                            <p className="text-muted-foreground">Provide doctors with a complete, at-a-glance view of patient history, lab reports, and prescriptions, leading to safer and more informed clinical decisions.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Contact Section */}
                <section id="contact" className="py-16 md:py-24">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="text-center max-w-3xl mx-auto">
                            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Get in Touch</h2>
                            <p className="mt-4 text-lg text-muted-foreground">
                                Have questions or want to request a personalized demo? Contact us today.
                            </p>
                        </div>
                        <div className="mt-12 max-w-lg mx-auto bg-card p-8 rounded-lg shadow-lg">
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <Mail className="h-6 w-6 text-primary"/>
                                    <a href="mailto:sales@meditrack.pro" className="hover:underline">sales@meditrack.pro</a>
                                </div>
                                <div className="flex items-center gap-4">
                                    <Phone className="h-6 w-6 text-primary"/>
                                    <span>+91 98765 43210</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <MapPin className="h-6 w-6 text-primary"/>
                                    <span>123 Medi-Tech Avenue, Health City, Mumbai, India</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="bg-muted border-t">
                <div className="container mx-auto py-8 px-4 md:px-6">
                    <div className="grid gap-8 md:grid-cols-3">
                        <div>
                             <Link href="/" className="flex items-center gap-2 font-bold text-lg mb-2">
                                <Stethoscope className="h-6 w-6 text-primary" />
                                <span>MediTrack Pro</span>
                            </Link>
                            <p className="text-sm text-muted-foreground">Advanced Hospital Management System</p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Quick Links</h4>
                            <nav className="flex flex-col gap-1">
                                <Link href="#core-features" className="text-sm hover:underline text-muted-foreground">Features</Link>
                                <Link href="#advantages" className="text-sm hover:underline text-muted-foreground">Advantages</Link>
                                <Link href="#contact" className="text-sm hover:underline text-muted-foreground">Contact</Link>
                            </nav>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Legal</h4>
                            <nav className="flex flex-col gap-1">
                                <Link href="#" className="text-sm hover:underline text-muted-foreground">Privacy Policy</Link>
                                <Link href="#" className="text-sm hover:underline text-muted-foreground">Terms of Service</Link>
                            </nav>
                        </div>
                    </div>
                    <div className="mt-8 border-t pt-4 text-center">
                         <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} MediTrack Pro. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
