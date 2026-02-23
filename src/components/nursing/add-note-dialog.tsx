'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAppData } from '@/context/app-data-context';
import type { Patient } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';

const NoteFormSchema = z.object({
  note: z.string().min(1, { message: 'Note cannot be empty.' }),
});

type NoteFormValues = z.infer<typeof NoteFormSchema>;

interface AddNoteDialogProps {
  patient: Patient | null;
  nurseId: string;
  onOpenChange: (open: boolean) => void;
}

export function AddNoteDialog({ patient, nurseId, onOpenChange }: AddNoteDialogProps) {
  const { addNurseNote } = useAppData();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<NoteFormValues>({
    resolver: zodResolver(NoteFormSchema),
    defaultValues: { note: '' },
  });

  useEffect(() => {
    form.reset();
  }, [patient, form]);

  const handleFormSubmit = (data: NoteFormValues) => {
    if (!patient) return;
    setIsLoading(true);

    setTimeout(() => {
      addNurseNote(patient.id, data.note, nurseId);
      setIsLoading(false);
      onOpenChange(false);
    }, 500);
  };

  return (
    <Dialog open={!!patient} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Note for: {patient?.fullName}</DialogTitle>
          <DialogDescription>
            Add a clinical note or observation for this patient.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Patient reported mild headache at 2 PM. Administered Paracetamol as per prescription." rows={5} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Note
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
