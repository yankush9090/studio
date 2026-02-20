import { AppLayout } from '@/components/layout/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { inventory } from '@/lib/data';
import { PlusCircle } from 'lucide-react';

export default function InventoryPage() {
  const getStockStatus = (stock: number, reorderLevel: number) => {
    const maxStock = reorderLevel * 3;
    const progress = Math.min((stock / maxStock) * 100, 100);
    if (stock === 0) return { label: 'Out of Stock', variant: 'destructive' as const, progress };
    if (stock <= reorderLevel) return { label: 'Low Stock', variant: 'secondary' as const, progress };
    return { label: 'In Stock', variant: 'default' as const, progress, className: 'bg-accent text-accent-foreground' };
  };
  
  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory Tracking</h1>
          <p className="text-muted-foreground">Track medicine and supply inventory levels.</p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Item
        </Button>
      </div>

      <Card className="mt-6">
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[300px]">Item Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Stock Level</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((item) => {
                const status = getStockStatus(item.stock, item.reorderLevel);
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <span>{item.stock}</span>
                        <Progress value={status.progress} className="h-2 w-24" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant} className={status.className}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">Update</Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
