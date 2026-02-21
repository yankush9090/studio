'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { InventoryItem, Order, Bill } from '@/lib/types';
import { inventory as initialInventory } from '@/lib/data';

type AppDataContextType = {
  inventory: InventoryItem[];
  orders: Order[];
  bills: Bill[];
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (itemId: string, data: { quantityToAdd: number; reorderLevel: number }) => boolean;
  addOrder: (order: Omit<Order, 'id' | 'date' | 'status'>) => void;
  deleteInventoryItem: (itemId: string) => void;
  addBill: (billData: Omit<Bill, 'id' | 'invoiceNumber' | 'date'>) => void;
};

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    if (typeof window === 'undefined') {
      return initialInventory;
    }
    try {
      const storedInventory = window.localStorage.getItem('inventory');
      return storedInventory ? JSON.parse(storedInventory) : initialInventory;
    } catch (error) {
      console.error('Error reading inventory from localStorage', error);
      return initialInventory;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window === 'undefined') {
      return [];
    }
    try {
      const storedOrders = window.localStorage.getItem('orders');
      return storedOrders ? JSON.parse(storedOrders) : [];
    } catch (error) {
      console.error('Error reading orders from localStorage', error);
      return [];
    }
  });
  
  const [bills, setBills] = useState<Bill[]>(() => {
    if (typeof window === 'undefined') {
      return [];
    }
    try {
      const storedBills = window.localStorage.getItem('bills');
      return storedBills ? JSON.parse(storedBills) : [];
    } catch (error) {
      console.error('Error reading bills from localStorage', error);
      return [];
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('inventory', JSON.stringify(inventory));
      } catch (error) {
        console.error('Error saving inventory to localStorage', error);
      }
    }
  }, [inventory]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('orders', JSON.stringify(orders));
      } catch (error) {
        console.error('Error saving orders to localStorage', error);
      }
    }
  }, [orders]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('bills', JSON.stringify(bills));
      } catch (error) {
        console.error('Error saving bills to localStorage', error);
      }
    }
  }, [bills]);


  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    setInventory(prev => [
      ...prev,
      {
        ...item,
        id: `ITEM${(prev.length + 1).toString().padStart(3, '0')}`,
      }
    ]);
  };

  const updateInventoryItem = (itemId: string, data: { quantityToAdd: number, reorderLevel: number }): boolean => {
    const itemToUpdate = inventory.find(item => item.id === itemId);
    if (!itemToUpdate) return false;

    const updatedItemName = itemToUpdate.name;

    setInventory(prev =>
      prev.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            stock: item.stock + data.quantityToAdd,
            reorderLevel: data.reorderLevel,
           };
        }
        return item;
      })
    );

    const hadPendingOrders = data.quantityToAdd > 0 && orders.some(o => o.itemName === updatedItemName && o.status === 'Pending');

    if (hadPendingOrders) {
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.itemName === updatedItemName && order.status === 'Pending'
            ? { ...order, status: 'Delivered' }
            : order
        )
      );
    }
    
    return hadPendingOrders;
  };

  const addOrder = (order: Omit<Order, 'id' | 'date' | 'status'>) => {
    const newOrder: Order = {
      ...order,
      id: `ORD${(orders.length + 1).toString().padStart(3, '0')}`,
      date: new Date().toISOString(),
      status: 'Pending',
    };
    setOrders(prevOrders => [newOrder, ...prevOrders]);
  };

  const deleteInventoryItem = (itemId: string) => {
    setInventory(prev => prev.filter(item => item.id !== itemId));
  };
  
  const addBill = (billData: Omit<Bill, 'id' | 'invoiceNumber' | 'date'>) => {
    const newBill: Bill = {
      ...billData,
      id: `BILL${(bills.length + 1).toString().padStart(3, '0')}`,
      invoiceNumber: `INV-${new Date().getFullYear()}-${(bills.length + 1).toString().padStart(4, '0')}`,
      date: new Date().toISOString(),
    };
    
    setBills(prev => [newBill, ...prev]);

    setInventory(prevInventory => {
      const newInventory = [...prevInventory];
      newBill.items.forEach(billedItem => {
        const itemIndex = newInventory.findIndex(invItem => invItem.id === billedItem.itemId);
        if (itemIndex !== -1) {
            newInventory[itemIndex] = {
                ...newInventory[itemIndex],
                stock: newInventory[itemIndex].stock - billedItem.quantity,
            };
        }
      });
      return newInventory;
    });
  };


  return (
    <AppDataContext.Provider
      value={{ inventory, orders, bills, addInventoryItem, updateInventoryItem, addOrder, deleteInventoryItem, addBill }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
}
