'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/context/app-data-context';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { InventoryItem } from '@/lib/types';

const FormSchema = z.object({
  quantityToAdd: z.coerce.number().min(0, { message: 'Quantity must be a positive number.' }),
  reorderLevel: z.coerce.number().min(0, { message: 'Reorder level cannot be negative.' }),
});

type EditItemFormValues = z.infer<typeof FormSchema>;

interface EditItemFormProps {
  item: InventoryItem;
  setDialogOpen: (open: boolean) => void;
}

export function EditItemForm({ item, setDialogOpen }: EditItemFormProps) {
  const { updateInventoryItem } = useAppData();
  const { toast } = useToast();
  const form = useForm<EditItemFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      quantityToAdd: 0,
      reorderLevel: item.reorderLevel,
    },
  });

  function onSubmit(data: EditItemFormValues) {
    const newTotalStock = item.stock + data.quantityToAdd;
    const ordersWereUpdated = updateInventoryItem(item.id, data);

    let description = `Details for ${item.name} have been updated.`;
    if(data.quantityToAdd > 0) {
      description = `Stock for ${item.name} is now ${newTotalStock}. Reorder level is now ${data.reorderLevel}.`;
      if (ordersWereUpdated) {
        description += ` Approved order requests were marked as delivered.`
      }
    } else if (data.reorderLevel !== item.reorderLevel) {
      description = `Reorder level for ${item.name} is now ${data.reorderLevel}.`;
    } else {
        description = `No changes were made to ${item.name}.`
    }

    toast({
        title: 'Item Updated',
        description,
    });

    setDialogOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="quantityToAdd"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Quantity to Add</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reorderLevel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reorder Level (Stock Limit)</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Update Item
        </Button>
      </form>
    </Form>
  );
}
