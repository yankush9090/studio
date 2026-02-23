'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAppData } from '@/context/app-data-context';
import type { Bed } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';

const AddBedSchema = z.object({
  bedId: z.string().min(1, 'Bed ID cannot be empty.').max(10, 'Bed ID seems too long.'),
});

type AddBedFormValues = z.infer<typeof AddBedSchema>;

interface AddBedDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  floor?: number;
  ward?: Bed['ward'];
}

export function AddBedDialog({ isOpen, onOpenChange, floor, ward }: AddBedDialogProps) {
  const { addBed } = useAppData();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<AddBedFormValues>({
    resolver: zodResolver(AddBedSchema),
    defaultValues: { bedId: '' },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({ bedId: '' });
    }
  }, [isOpen, form]);

  const handleFormSubmit = (data: AddBedFormValues) => {
    if (!floor || !ward) return;
    setIsLoading(true);

    addBed({ id: data.bedId, floor, ward });

    setIsLoading(false);
    onOpenChange(false);
  };

  if (!floor || !ward) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Bed</DialogTitle>
          <DialogDescription>
            Add a new bed to the <strong>{ward}</strong> ward on <strong>Floor {floor}</strong>.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="bedId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Bed ID</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., GEN307, PVT405" {...field} autoFocus />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Bed
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
