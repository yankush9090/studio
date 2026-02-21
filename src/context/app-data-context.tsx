'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import type { InventoryItem, Order } from '@/lib/types';
import { inventory as initialInventory } from '@/lib/data';

type AppDataContextType = {
  inventory: InventoryItem[];
  orders: Order[];
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryStock: (itemId: string, newStock: number) => void;
  addOrder: (order: Omit<Order, 'id' | 'date' | 'status'>) => void;
};

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [orders, setOrders] = useState<Order[]>([]);

  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    setInventory(prev => [
      ...prev,
      {
        ...item,
        id: `ITEM${(prev.length + 1).toString().padStart(3, '0')}`,
      }
    ]);
  };

  const updateInventoryStock = (itemId: string, newStock: number) => {
    let updatedItemName: string | undefined;
    setInventory(prev =>
      prev.map(item => {
        if (item.id === itemId) {
          updatedItemName = item.name;
          return { ...item, stock: newStock };
        }
        return item;
      })
    );

    if (updatedItemName) {
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.itemName === updatedItemName && order.status === 'Pending'
            ? { ...order, status: 'Delivered' }
            : order
        )
      );
    }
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

  return (
    <AppDataContext.Provider
      value={{ inventory, orders, addInventoryItem, updateInventoryStock, addOrder }}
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
