'use client';

import { useEffect, useState } from 'react';
import { useAppData } from '@/context/app-data-context';
import type { Patient } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Combobox, type ComboboxOption } from '@/components/ui/combobox';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TransferPatientDialogProps {
  patient: Patient | null;
  onOpenChange: (open: boolean) => void;
}

export function TransferPatientDialog({ patient, onOpenChange }: TransferPatientDialogProps) {
  const { employees, transferPatient } = useAppData();
  const { toast } = useToast();
  const [newDoctorName, setNewDoctorName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!patient) {
      setNewDoctorName('');
    }
  }, [patient]);

  const doctors = employees.filter(emp => emp.role === 'Doctor');
  
  const currentDoctor = patient?.visitType === 'IPD' 
    ? patient.ipdDetails?.admittingDoctor 
    : patient?.opdDetails?.doctorName;

  const doctorOptions: ComboboxOption[] = doctors
    .filter(doc => doc.name !== currentDoctor) // Don't show current doctor in list
    .map(doctor => ({
        value: doctor.name,
        label: doctor.name,
    }));

  const handleConfirmTransfer = () => {
    if (!patient || !newDoctorName) {
        toast({
            variant: 'destructive',
            title: 'Selection Required',
            description: 'Please select a new doctor to transfer the patient to.',
        });
        return;
    }
    setIsLoading(true);

    setTimeout(() => {
        transferPatient(patient.id, newDoctorName);
        setIsLoading(false);
        onOpenChange(false);
    }, 500);
  };

  return (
    <Dialog open={!!patient} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Transfer Patient: {patient?.fullName}</DialogTitle>
          <DialogDescription>
            Transfer the patient to a different doctor.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            <div className="grid grid-cols-3 items-center gap-4">
                <Label className="text-right">Current Doctor</Label>
                <div className="col-span-2 font-medium">{currentDoctor || 'N/A'}</div>
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
                <Label htmlFor="new-doctor" className="text-right">New Doctor</Label>
                <div className="col-span-2">
                    <Combobox
                        options={doctorOptions}
                        value={newDoctorName}
                        onValueChange={setNewDoctorName}
                        placeholder="Select a new doctor"
                        searchPlaceholder="Search doctors..."
                        noResultsMessage="No other doctors found."
                    />
                </div>
            </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleConfirmTransfer} disabled={isLoading || !newDoctorName}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Transfer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
