'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppData } from '@/context/app-data-context';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const FormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  brand: z.string().min(1, { message: 'Brand is required.' }),
  category: z.enum(['Medication', 'Supply', 'Equipment']),
  stock: z.coerce.number().min(0, { message: 'Stock cannot be negative.' }),
  reorderLevel: z.coerce.number().min(0, { message: 'Reorder level cannot be negative.' }),
  unit: z.string().min(1, { message: 'Unit is required.' }),
  mrp: z.coerce.number().positive({ message: 'MRP must be a positive number.' }),
  gst: z.coerce.number().min(0, { message: "GST can't be negative." }).max(100, { message: 'GST seems too high.' }),
  tabletsPerStrip: z.coerce.number().positive({ message: 'Must be a positive number.' }).optional(),
});

type AddItemFormValues = z.infer<typeof FormSchema>;

export function AddItemForm({ setDialogOpen }: { setDialogOpen: (open: boolean) => void }) {
  const { addInventoryItem } = useAppData();
  const { toast } = useToast();
  const form = useForm<AddItemFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: '',
      brand: '',
      stock: 0,
      reorderLevel: 10,
      unit: '',
      mrp: 0,
      gst: 0,
      tabletsPerStrip: undefined,
    },
  });

  const watchedCategory = form.watch('category');

  function onSubmit(data: AddItemFormValues) {
    addInventoryItem(data);
    toast({
      title: 'Item Added',
      description: `${data.name} has been added to the inventory.`,
    });
    form.reset();
    setDialogOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-3 -mr-3">
            <FormField name="name" render={({ field }) => (<FormItem><FormLabel>Item Name</FormLabel><FormControl><Input placeholder="e.g., Atorvastatin 40mg" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField name="brand" render={({ field }) => (<FormItem><FormLabel>Brand</FormLabel><FormControl><Input placeholder="e.g., Lipitor" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField name="category" render={({ field }) => (<FormItem><FormLabel>Category</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Medication">Medication</SelectItem><SelectItem value="Supply">Supply</SelectItem><SelectItem value="Equipment">Equipment</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
            
            {watchedCategory === 'Medication' && (
              <FormField
                control={form.control}
                name="tabletsPerStrip"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tablets per Strip (if applicable)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 10"
                        {...field}
                        value={field.value ?? ''}
                        onChange={e => field.onChange(e.target.value === '' ? undefined : e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField name="stock" render={({ field }) => (<FormItem><FormLabel>Opening Stock</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField name="reorderLevel" render={({ field }) => (<FormItem><FormLabel>Reorder Level</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField name="unit" render={({ field }) => (<FormItem><FormLabel>Measuring Unit</FormLabel><FormControl><Input placeholder="e.g., Strips, Pieces, Units" {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField name="mrp" render={({ field }) => (<FormItem><FormLabel>MRP (per unit)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
            </div>
            <FormField name="gst" render={({ field }) => (<FormItem><FormLabel>GST (%)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
        </div>

        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Add Item
        </Button>
      </form>
    </Form>
  );
}
