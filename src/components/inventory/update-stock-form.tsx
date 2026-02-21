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
  stock: z.coerce.number().min(0, { message: 'Stock cannot be negative.' }),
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
      stock: item.stock,
    },
  });

  function onSubmit(data: UpdateStockFormValues) {
    updateInventoryStock(item.id, data.stock);
    toast({
      title: 'Stock Updated',
      description: `Stock for ${item.name} has been updated to ${data.stock}. Pending orders may have been marked as delivered.`,
    });
    setDialogOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="stock"
          render={({ field }) => (
            <FormItem>
              <FormLabel>New Stock Quantity</FormLabel>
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
