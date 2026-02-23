'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppData } from '@/context/app-data-context';
import type { Bed } from '@/lib/types';
import { Building2, BedDouble, Trash2, PlusCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { AddBedDialog } from '@/components/hospital-layout/add-bed-dialog';

export default function HospitalLayoutPage() {
  const { beds, isDataLoaded, removeBed } = useAppData();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogProps, setDialogProps] = useState<{ floor: number; ward: Bed['ward'] } | null>(null);

  const handleAddBedClick = (floor: number, ward: Bed['ward']) => {
    setDialogProps({ floor, ward });
    setDialogOpen(true);
  };

  const getStatusInfo = (status: Bed['status']) => {
    switch (status) {
      case 'Available': return { card: 'bg-accent/20 border-accent', text: 'text-accent-foreground' };
      case 'Occupied': return { card: 'bg-destructive/10 border-destructive/50', text: 'text-destructive' };
      case 'Cleaning': return { card: 'bg-secondary', text: 'text-secondary-foreground' };
      default: return { card: 'bg-muted', text: 'text-muted-foreground' };
    }
  };

  const bedsByFloor = beds.reduce((acc, bed) => {
    const floorKey = `Floor ${bed.floor}`;
    if (!acc[floorKey]) {
      acc[floorKey] = {};
    }
    if (!acc[floorKey][bed.ward]) {
      acc[floorKey][bed.ward] = [];
    }
    acc[floorKey][bed.ward].push(bed);
    return acc;
  }, {} as Record<string, Record<string, Bed[]>>);

  const sortedFloors = Object.keys(bedsByFloor).sort((a, b) => parseInt(a.replace('Floor ', '')) - parseInt(b.replace('Floor ', '')));

  return (
    <AppLayout>
      <div className="flex items-center gap-2">
        <Building2 className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">Hospital Layout Management</h1>
      </div>
      <p className="text-muted-foreground">Configure wards, floors, and bed arrangements.</p>

      <div className="mt-6 space-y-8">
        {!isDataLoaded ? (
          <Skeleton className="h-96 w-full" />
        ) : (
          sortedFloors.map(floorLabel => (
            <Card key={floorLabel} className="bg-secondary/30">
              <CardHeader>
                <CardTitle className="text-xl">{floorLabel}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(bedsByFloor[floorLabel]).map(([wardLabel, wardBeds]) => (
                  <Card key={wardLabel}>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{wardLabel}</CardTitle>
                        <CardDescription>{wardBeds.length} beds</CardDescription>
                      </div>
                      <Button size="sm" onClick={() => handleAddBedClick(wardBeds[0].floor, wardBeds[0].ward)}>
                        <PlusCircle className="mr-2" /> Add Bed
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
                        {wardBeds.sort((a,b) => a.id.localeCompare(b.id)).map(bed => (
                          <div key={bed.id} className={cn('group relative flex flex-col items-center justify-center gap-2 rounded-lg border p-4 text-center transition-colors', getStatusInfo(bed.status).card)}>
                            <BedDouble className="h-8 w-8 text-foreground/70" />
                            <p className="font-semibold">{bed.id}</p>
                            <p className="text-xs text-muted-foreground">{bed.status}</p>

                            {bed.status === 'Available' && (
                               <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently remove bed <strong>{bed.id}</strong> from the <strong>{bed.ward}</strong> ward.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => removeBed(bed.id)} className="bg-destructive hover:bg-destructive/90">
                                        Delete Bed
                                    </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                               </AlertDialog>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <AddBedDialog
        isOpen={dialogOpen}
        onOpenChange={setDialogOpen}
        floor={dialogProps?.floor}
        ward={dialogProps?.ward}
      />
    </AppLayout>
  );
}
