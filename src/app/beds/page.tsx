'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppData } from '@/context/app-data-context';
import { cn } from '@/lib/utils';
import { BedDouble, User } from 'lucide-react';
import type { Bed } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function BedsPage() {
  const { beds, isDataLoaded } = useAppData();

  const bedStats = beds.reduce((acc, bed) => {
    acc[bed.status] = (acc[bed.status] || 0) + 1;
    return acc;
  }, {} as Record<Bed['status'], number>);

  const bedsByFloor = beds.reduce((acc, bed) => {
    const floorKey = `Floor ${bed.floor}`;
    if (!acc[floorKey]) {
      acc[floorKey] = [];
    }
    acc[floorKey].push(bed);
    return acc;
  }, {} as Record<string, Bed[]>);

  // Sort floors numerically
  const sortedFloors = Object.keys(bedsByFloor).sort((a, b) => {
    const floorA = parseInt(a.replace('Floor ', ''));
    const floorB = parseInt(b.replace('Floor ', ''));
    return floorA - floorB;
  });

  const getStatusInfo = (status: Bed['status']) => {
    switch (status) {
      case 'Available':
        return { card: 'bg-accent/20 border-accent', text: 'text-accent-foreground' };
      case 'Occupied':
        return { card: 'bg-destructive/10 border-destructive/50', text: 'text-destructive' };
      case 'Cleaning':
        return { card: 'bg-secondary', text: 'text-secondary-foreground' };
      default:
        return { card: 'bg-muted', text: 'text-muted-foreground' };
    }
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bed Availability</h1>
        <p className="text-muted-foreground">Track real-time bed availability within the hospital.</p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Available</CardTitle></CardHeader>
          <CardContent>{!isDataLoaded ? <Skeleton className="h-8 w-12" /> : <p className={cn("text-3xl font-bold", getStatusInfo('Available').text)}>{bedStats.Available || 0}</p>}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Occupied</CardTitle></CardHeader>
          <CardContent>{!isDataLoaded ? <Skeleton className="h-8 w-12" /> : <p className={cn("text-3xl font-bold", getStatusInfo('Occupied').text)}>{bedStats.Occupied || 0}</p>}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Cleaning</CardTitle></CardHeader>
          <CardContent>{!isDataLoaded ? <Skeleton className="h-8 w-12" /> : <p className={cn("text-3xl font-bold", getStatusInfo('Cleaning').text)}>{bedStats.Cleaning || 0}</p>}</CardContent>
        </Card>
      </div>

      <div className="mt-6 space-y-6">
        {!isDataLoaded ? (
          <>
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </>
        ) : (
          sortedFloors.map(floor => (
            <Card key={floor}>
              <CardHeader><CardTitle>{floor}</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                  {bedsByFloor[floor].map(bed => (
                    <div key={bed.id} className={cn('flex flex-col items-center justify-center gap-2 rounded-lg border p-4 transition-colors', getStatusInfo(bed.status).card)}>
                      <BedDouble className="h-8 w-8 text-foreground/70" />
                      <p className="font-semibold">{bed.id}</p>
                      <p className="text-xs text-muted-foreground">{bed.ward}</p>
                      {bed.status === 'Occupied' && bed.patientId && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <User className="h-3 w-3" />
                          <span>{bed.patientId}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </AppLayout>
  );
}
