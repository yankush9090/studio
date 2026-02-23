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
import { Textarea } from '../ui/textarea';

const FormSchema = z.object({
  quantityReceived: z.coerce.number().min(0).default(0),
  quantityDamaged: z.coerce.number().min(0).default(0),
  notes: z.string().optional(),
  reorderLevel: z.coerce.number().min(0, { message: 'Reorder level cannot be negative.' }),
}).refine(data => data.quantityDamaged <= data.quantityReceived, {
  message: "Damaged quantity cannot exceed received quantity.",
  path: ["quantityDamaged"],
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
      quantityReceived: 0,
      quantityDamaged: 0,
      notes: '',
      reorderLevel: item.reorderLevel,
    },
  });

  function onSubmit(data: EditItemFormValues) {
    const netQuantityReceived = data.quantityReceived - data.quantityDamaged;
    
    const ordersWereUpdated = updateInventoryItem(item.id, {
      quantityToAdd: netQuantityReceived, // The context function expects the quantity in the item's main unit (e.g., strips, boxes)
      reorderLevel: data.reorderLevel
    });

    const newTotalStock = item.stock + netQuantityReceived;

    let description = `Stock for ${item.name} updated to ${newTotalStock}. Reorder level is now ${data.reorderLevel}.`;
    if (data.quantityDamaged > 0) {
      description += ` ${data.quantityDamaged} ${item.unit} were marked as damaged.`
    }
    if (ordersWereUpdated) {
      description += ` Approved order requests were marked as delivered.`
    }
    if (data.notes) {
      description += ` Note: ${data.notes}`;
    }

    toast({
        title: 'Stock Updated',
        description,
    });

    setDialogOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="quantityReceived"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity Received <span className="text-muted-foreground">({item.unit})</span></FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="quantityDamaged"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity Damaged <span className="text-muted-foreground">({item.unit})</span></FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Note any expired items or other issues..." {...field} />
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
              <FormLabel>New Reorder Level</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Update Stock
        </Button>
      </form>
    </Form>
  );
}
