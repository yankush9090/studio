'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAppData } from '@/context/app-data-context';
import type { Order } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { OrderConfirmationDialog } from '@/components/dashboards/order-confirmation-dialog';
import { ShoppingCart } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function OrderApprovalsPage() {
  const { orders, approveOrderRequest } = useAppData();
  const [orderToConfirm, setOrderToConfirm] = useState<Order | null>(null);

  const pendingOrders = orders.filter(o => o.status === 'Pending');
  const approvedOrders = orders.filter(o => o.status === 'Approved');
  const deliveredOrders = orders.filter(o => o.status === 'Delivered');

  const handleConfirmOrder = (orderId: string, dealerId: string) => {
    approveOrderRequest(orderId);
    // In a real app, you'd probably save the dealerId with the order
    console.log(`Order ${orderId} placed with dealer ${dealerId}`);
    setOrderToConfirm(null);
  };
  
  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'Delivered':
        return <Badge variant="default" className="bg-accent text-accent-foreground">{status}</Badge>;
      case 'Approved':
        return <Badge variant="outline">{status}</Badge>;
      case 'Pending':
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  }

  const OrderTable = ({ orderList, showApproveButton }: { orderList: Order[], showApproveButton?: boolean }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Item</TableHead>
          <TableHead>Requested</TableHead>
          <TableHead>Status</TableHead>
          {showApproveButton && <TableHead className="text-right">Action</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {orderList.map((order) => (
          <TableRow key={order.id}>
            <TableCell>
              <div className="font-medium">{order.itemName}</div>
              <div className="text-xs text-muted-foreground">Qty: {order.quantity} {order.unit}</div>
              {order.notes && <div className="text-xs text-muted-foreground mt-1">Note: {order.notes}</div>}
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {formatDistanceToNow(new Date(order.date), { addSuffix: true })}
            </TableCell>
            <TableCell>
              {getStatusBadge(order.status)}
            </TableCell>
            {showApproveButton && (
                <TableCell className="text-right">
                    <Button size="sm" onClick={() => setOrderToConfirm(order)}>Approve</Button>
                </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <AppLayout>
      <div className="flex items-center gap-2">
        <ShoppingCart className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">Order Approvals</h1>
      </div>
      <p className="text-muted-foreground">Review and approve pending order requests from the pharmacy.</p>
      
      <Tabs defaultValue="pending" className="mt-6">
        <TabsList className="grid w-full grid-cols-3 md:w-[600px]">
          <TabsTrigger value="pending">Pending ({pendingOrders.length})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({approvedOrders.length})</TabsTrigger>
          <TabsTrigger value="delivered">Delivered ({deliveredOrders.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="mt-4">
            <Card>
                <CardHeader>
                    <CardTitle>Pending Requests</CardTitle>
                    <CardDescription>These requests need your review and approval.</CardDescription>
                </CardHeader>
                <CardContent>
                    {pendingOrders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
                            <p className="font-semibold">No Pending Requests</p>
                            <p className="text-sm text-muted-foreground">All order requests have been actioned.</p>
                        </div>
                    ) : (
                        <OrderTable orderList={pendingOrders} showApproveButton={true} />
                    )}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="approved" className="mt-4">
            <Card>
                <CardHeader>
                    <CardTitle>Approved Requests</CardTitle>
                    <CardDescription>These requests have been approved and are awaiting delivery from the dealer.</CardDescription>
                </CardHeader>
                <CardContent>
                    {approvedOrders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
                            <p className="font-semibold">No Approved Requests</p>
                        </div>
                    ) : (
                        <OrderTable orderList={approvedOrders} />
                    )}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="delivered" className="mt-4">
            <Card>
                <CardHeader>
                    <CardTitle>Delivered Requests</CardTitle>
                    <CardDescription>These orders have been delivered and the inventory has been updated.</CardDescription>
                </CardHeader>
                <CardContent>
                    {deliveredOrders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
                            <p className="font-semibold">No Delivered Requests</p>
                        </div>
                    ) : (
                        <OrderTable orderList={deliveredOrders} />
                    )}
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
      
      <OrderConfirmationDialog 
        order={orderToConfirm}
        onConfirm={handleConfirmOrder}
        onOpenChange={(open) => !open && setOrderToConfirm(null)}
      />
    </AppLayout>
  );
}
