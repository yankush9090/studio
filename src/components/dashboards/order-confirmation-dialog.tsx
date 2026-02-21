'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Combobox, type ComboboxOption } from '@/components/ui/combobox';
import { Label } from '@/components/ui/label';
import { dealers } from '@/lib/data';
import type { Order, Dealer } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface OrderConfirmationDialogProps {
  order: Order | null;
  onConfirm: (orderId: string, dealerId: string) => void;
  onOpenChange: (open: boolean) => void;
}

export function OrderConfirmationDialog({ order, onConfirm, onOpenChange }: OrderConfirmationDialogProps) {
  const [selectedDealerId, setSelectedDealerId] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);

  const dealerOptions: ComboboxOption[] = dealers.map((dealer: Dealer) => ({
    value: dealer.id,
    label: `${dealer.name} (${dealer.contactPerson})`,
  }));

  const handleConfirm = () => {
    if (!order || !selectedDealerId) return;
    setIsConfirming(true);
    // Simulate API call
    setTimeout(() => {
      onConfirm(order.id, selectedDealerId);
      setIsConfirming(false);
    }, 500);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedDealerId('');
    }
    onOpenChange(open);
  }

  if (!order) return null;

  return (
    <Dialog open={!!order} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Order Request</DialogTitle>
          <DialogDescription>
            Review the details and select a preferred dealer to place the order.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="item-name" className="text-right">
              Item
            </Label>
            <div id="item-name" className="col-span-2 font-semibold">{order.itemName}</div>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="quantity" className="text-right">
              Quantity
            </Label>
            <div id="quantity" className="col-span-2 font-semibold">{order.quantity} {order.unit}</div>
          </div>
           {order.notes && (
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="notes" className="text-right">
                Notes
              </Label>
              <div id="notes" className="col-span-2 text-sm text-muted-foreground">{order.notes}</div>
            </div>
          )}
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="dealer" className="text-right">
              Dealer
            </Label>
            <div className="col-span-2">
              <Combobox
                options={dealerOptions}
                value={selectedDealerId}
                onValueChange={setSelectedDealerId}
                placeholder="Select a dealer..."
                searchPlaceholder="Search dealers..."
                noResultsMessage="No dealer found."
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleConfirm} disabled={!selectedDealerId || isConfirming}>
            {isConfirming && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm & Approve
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
