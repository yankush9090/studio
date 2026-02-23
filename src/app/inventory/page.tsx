'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { AddItemForm } from '@/components/inventory/add-item-form';
import { EditItemForm } from '@/components/inventory/update-stock-form';
import { useAppData } from '@/context/app-data-context';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function InventoryPage() {
  const { inventory, deleteInventoryItem, isDataLoaded } = useAppData();
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState<Record<string, boolean>>({});

  const getStockStatus = (stock: number, reorderLevel: number) => {
    const maxStock = reorderLevel * 3;
    const progress = Math.min((stock / maxStock) * 100, 100);
    if (stock === 0) return { label: 'Out of Stock', variant: 'destructive' as const, progress };
    if (stock <= reorderLevel) return { label: 'Low Stock', variant: 'secondary' as const, progress };
    return { label: 'In Stock', variant: 'default' as const, progress, className: 'bg-accent text-accent-foreground' };
  };

  const handleEditDialogChange = (itemId: string, open: boolean) => {
    setEditDialogOpen(prev => ({ ...prev, [itemId]: open }));
  };

  const handleDelete = (itemId: string, itemName: string) => {
    deleteInventoryItem(itemId);
    toast({
      title: 'Item Deleted',
      description: `${itemName} has been removed from the inventory.`,
      variant: 'destructive',
    });
  }
  
  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory Tracking</h1>
          <p className="text-muted-foreground">Track medicine and supply inventory levels.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Item
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Inventory Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-3 -mr-3">
              <AddItemForm setDialogOpen={setIsAddDialogOpen} />
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="mt-6">
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[300px]">Item Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!isDataLoaded ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-9 w-24" /></TableCell>
                  </TableRow>
                ))
              ) : (
              inventory.map((item) => {
                const status = getStockStatus(item.stock, item.reorderLevel);
                return (
                  <TableRow key={item.id} id={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <span>{item.stock} {item.unit}</span>
                        <Progress value={status.progress} className="h-2 w-24" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant} className={status.className}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Dialog open={editDialogOpen[item.id] || false} onOpenChange={(open) => handleEditDialogChange(item.id, open)}>
                        <DialogTrigger asChild>
                           <Button variant="ghost" size="sm">Edit</Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Edit: {item.name}</DialogTitle>
                            </DialogHeader>
                            <EditItemForm item={item} setDialogOpen={(open) => handleEditDialogChange(item.id, open)} />
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete "{item.name}" from your inventory.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(item.id, item.name)}
                              className="bg-destructive hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                )
              }))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
