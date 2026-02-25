'use client';

import { Suspense, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import type { EmployeeRole } from '@/lib/types';
import { AdminDashboard } from '@/components/dashboards/admin-dashboard';
import { ReceptionistDashboard } from '@/components/dashboards/receptionist-dashboard';
import { DoctorDashboard } from '@/components/dashboards/doctor-dashboard';
import { PharmacistDashboard } from '@/components/dashboards/pharmacist-dashboard';
import { Skeleton } from '@/components/ui/skeleton';

function DashboardView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const role = searchParams.get('role') as EmployeeRole | null;

  // This effect ensures that any user with the 'Nurse' role who lands here is redirected.
  useEffect(() => {
    if (role === 'Nurse') {
      const queryString = searchParams.toString();
      router.replace(`/nursing-station?${queryString}`);
    }
  }, [role, router, searchParams]);

  const renderDashboard = () => {
    switch (role) {
      case 'Admin':
        return <AdminDashboard />;
      case 'Receptionist':
        return <ReceptionistDashboard />;
      case 'Doctor':
        return <DoctorDashboard />;
      case 'Pharmacist':
        return <PharmacistDashboard />;
      case 'Nurse':
        // Nurses are redirected, so we show a skeleton as a fallback during the brief transition.
        return <DashboardSkeleton />;
      default:
        // Default to Admin dashboard if role is not specified or invalid
        return <AdminDashboard />;
    }
  };

  // If the role is nurse, we want to avoid rendering any other dashboard to prevent flashes of incorrect content.
  if (role === 'Nurse') {
    return <DashboardSkeleton />;
  }

  return <>{renderDashboard()}</>;
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-9 w-1/3" />
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <Skeleton className="h-[400px] xl:col-span-2" />
        <Skeleton className="h-[400px]" />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <AppLayout>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardView />
      </Suspense>
    </AppLayout>
  );
}
