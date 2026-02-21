'use client';
import { AppLayout } from '@/components/layout/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useAppData } from '@/context/app-data-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function OrdersPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const { inventory, orders, addOrder } = useAppData();
  
  const [selectedItemName, setSelectedItemName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [notes, setNotes] = useState('');

  const selectedItem = inventory.find(item => item.name === selectedItemName);

  const handleOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) {
      toast({
        title: "Error",
        description: "Please select an item to order.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    // Simulate some async operation
    setTimeout(() => {
      addOrder({
        itemName: selectedItem.name,
        quantity: parseInt(quantity, 10) || 1,
        unit: selectedItem.unit,
        notes,
      });

      setIsLoading(false);
      setSelectedItemName('');
      setQuantity('1');
      setNotes('');
      
      toast({
        title: "Order Placed Successfully",
        description: `${quantity} ${selectedItem.unit} of ${selectedItem.name} has been ordered with Pending status.`,
        variant: "default",
      })
    }, 500);
  }

  return (
    <AppLayout>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground">Create new orders and view recent order history.</p>
      </div>
      <Tabs defaultValue="create-order" className="mt-6">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="create-order">Create New Order</TabsTrigger>
          <TabsTrigger value="recent-orders">Recent Orders</TabsTrigger>
        </TabsList>
        <TabsContent value="create-order" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
              <CardDescription>Order medicines and supplies directly.</CardDescription>
            </CardHeader>
            <form onSubmit={handleOrder}>
              <CardContent className="grid gap-6">
                  <div className="grid gap-3">
                      <Label htmlFor="medicine">Medicine/Supply</Label>
                      <Select value={selectedItemName} onValueChange={setSelectedItemName}>
                          <SelectTrigger id="medicine">
                              <SelectValue placeholder="Select an item" />
                          </SelectTrigger>
                          <SelectContent>
                              {inventory.map(item => (
                                  <SelectItem key={item.id} value={item.name}>{item.name}</SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                  </div>
                  <div className="grid gap-3">
                      <Label htmlFor="quantity">Quantity</Label>
                      <div className="flex items-center gap-2">
                         <Input id="quantity" type="number" value={quantity} onChange={e => setQuantity(e.target.value)} min="1" className="w-24" disabled={!selectedItem} />
                         {selectedItem && <span className="text-sm font-medium text-muted-foreground">{selectedItem.unit}</span>}
                      </div>
                  </div>
                  <div className="grid gap-3">
                      <Label htmlFor="notes">Notes</Label>
                      <Textarea id="notes" placeholder="Add any special instructions..." value={notes} onChange={e => setNotes(e.target.value)}/>
                  </div>
              </CardContent>
              <CardContent>
                  <Button disabled={isLoading || !selectedItem} type="submit" className="w-full">
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {isLoading ? 'Placing Order...' : 'Place Order'}
                  </Button>
              </CardContent>
            </form>
          </Card>
        </TabsContent>
        <TabsContent value="recent-orders" className="mt-4">
          <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>Your past order history.</CardDescription>
              </CardHeader>
              <CardContent>
                  {orders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
                        <p className="font-semibold">No Recent Orders</p>
                        <p className="text-sm text-muted-foreground">Your recent orders will appear here.</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell>
                              <div className="font-medium">{order.itemName}</div>
                              <div className="text-xs text-muted-foreground">Qty: {order.quantity} {order.unit}</div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={order.status === 'Delivered' ? 'default' : 'secondary'} className={cn({'bg-accent text-accent-foreground': order.status === 'Delivered'})}>
                                  {order.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right text-xs">
                              {format(new Date(order.date), "dd MMM yyyy")}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
              </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}
