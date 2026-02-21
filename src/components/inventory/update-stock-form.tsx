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
});

type UpdateStockFormValues = z.infer<typeof FormSchema>;

interface UpdateStockFormProps {
  item: InventoryItem;
  setDialogOpen: (open: boolean) => void;
}

export function UpdateStockForm({ item, setDialogOpen }: UpdateStockFormProps) {
  const { updateInventoryStock } = useAppData();
  const { toast } = useToast();
  const form = useForm<UpdateStockFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      quantityToAdd: 0,
    },
  });

  function onSubmit(data: UpdateStockFormValues) {
    const newTotalStock = item.stock + data.quantityToAdd;
    const ordersWereUpdated = updateInventoryStock(item.id, data.quantityToAdd);

    if (ordersWereUpdated) {
      toast({
        title: 'Stock Updated',
        description: `Stock for ${item.name} has been updated to ${newTotalStock}. Pending orders have been marked as delivered.`,
      });
    } else {
      toast({
        title: 'Stock Updated',
        description: `Stock for ${item.name} has been updated to ${newTotalStock}. No pending orders were affected.`,
      });
    }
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
        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Update Stock
        </Button>
      </form>
    </Form>
  );
}
