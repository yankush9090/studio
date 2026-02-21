'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { InventoryItem, Order, Bill, Patient } from '@/lib/types';
import { inventory as initialInventory, patients as initialPatients } from '@/lib/data';

type AppDataContextType = {
  inventory: InventoryItem[];
  orders: Order[];
  bills: Bill[];
  patients: Patient[];
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (itemId: string, data: { quantityToAdd: number; reorderLevel: number }) => boolean;
  deleteInventoryItem: (itemId: string) => void;
  addOrder: (order: Omit<Order, 'id' | 'date' | 'status'>) => void;
  addBill: (billData: Omit<Bill, 'id' | 'invoiceNumber' | 'date'>) => void;
  addPatient: (patientData: Omit<Patient, 'id' | 'admissionDate'>) => void;
  isDataLoaded: boolean;
};

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

// Helper function to generate a unique patient ID
const generatePatientId = (
  patient: Omit<Patient, 'id' | 'admissionDate'>,
  existingPatients: Patient[]
): string => {
  const nameParts = patient.name.split(' ').filter(Boolean);
  const firstName = nameParts[0] || 'X';
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : firstName;

  let baseId = (
    firstName.charAt(0) +
    lastName.substring(0, 3) +
    patient.age.toString() +
    patient.gender.charAt(0)
  ).toUpperCase();

  // Ensure minimum 6 chars
  while (baseId.length < 6) {
    baseId += 'X';
  }

  let finalId = baseId;
  let counter = 1;
  while (existingPatients.some(p => p.id === finalId)) {
    finalId = `${baseId}${counter}`;
    counter++;
  }
  return finalId;
};


export function AppDataProvider({ children }: { children: ReactNode }) {
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [orders, setOrders] = useState<Order[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedInventory = window.localStorage.getItem('inventory');
      setInventory(storedInventory ? JSON.parse(storedInventory) : initialInventory);
      const storedOrders = window.localStorage.getItem('orders');
      setOrders(storedOrders ? JSON.parse(storedOrders) : []);
      const storedBills = window.localStorage.getItem('bills');
      setBills(storedBills ? JSON.parse(storedBills) : []);
      const storedPatients = window.localStorage.getItem('patients');
      setPatients(storedPatients ? JSON.parse(storedPatients) : initialPatients);
    } catch (error) {
      console.error('Error reading from localStorage', error);
    } finally {
      setIsDataLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem('inventory', JSON.stringify(inventory));
      } catch (error) {
        console.error('Error saving inventory to localStorage', error);
      }
    }
  }, [inventory, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem('orders', JSON.stringify(orders));
      } catch (error) {
        console.error('Error saving orders to localStorage', error);
      }
    }
  }, [orders, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem('bills', JSON.stringify(bills));
      } catch (error) {
        console.error('Error saving bills to localStorage', error);
      }
    }
  }, [bills, isDataLoaded]);
  
  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem('patients', JSON.stringify(patients));
      } catch (error) {
        console.error('Error saving patients to localStorage', error);
      }
    }
  }, [patients, isDataLoaded]);


  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    setInventory(prev => [
      ...prev,
      {
        ...item,
        id: `I${(prev.length + 1).toString().padStart(3, '0')}`,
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
      id: `O${(orders.length + 1).toString().padStart(3, '0')}`,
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
      id: `B${(bills.length + 1).toString().padStart(3, '0')}`,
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

  const addPatient = (patientData: Omit<Patient, 'id' | 'admissionDate'>) => {
    setPatients(prev => {
        const newPatient: Patient = {
            ...patientData,
            id: generatePatientId(patientData, prev),
            admissionDate: new Date().toLocaleDateString('en-CA'),
        };
        return [...prev, newPatient];
    });
  };


  return (
    <AppDataContext.Provider
      value={{ inventory, orders, bills, patients, addInventoryItem, updateInventoryItem, addOrder, deleteInventoryItem, addBill, addPatient, isDataLoaded }}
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
