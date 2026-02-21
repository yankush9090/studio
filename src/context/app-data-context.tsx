'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { InventoryItem, Order, Bill, Patient, VisitType } from '@/lib/types';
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
  addPatient: (patientData: Omit<Patient, 'id' | 'registrationDate' | 'age' | 'name' | 'admissionDate' | 'ward'>) => void;
  isDataLoaded: boolean;
};

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

// Helper function to generate a unique patient ID
const generatePatientId = (
  existingPatients: Patient[]
): string => {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  
  let counter = 1;
  let finalId = '';
  do {
    const randomSuffix = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + counter;
    finalId = `PAT${year}${month}${day}${randomSuffix}`;
    counter++;
  } while (existingPatients.some(p => p.id === finalId))
  
  return finalId;
};

// Helper to calculate age from DOB
const calculateAge = (dateOfBirth: string): number => {
    const dob = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDifference = today.getMonth() - dob.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < dob.getDate())) {
        age--;
    }
    return age;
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
      setPatients(storedPatients ? JSON.parse(storedPatients) : []);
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

  const addPatient = (patientData: Omit<Patient, 'id' | 'registrationDate' | 'age' | 'name' | 'admissionDate' | 'ward'>) => {
    setPatients(prev => {
        const registrationDate = new Date().toLocaleDateString('en-CA');
        const newPatient: Patient = {
            ...patientData,
            id: generatePatientId(prev),
            registrationDate: registrationDate,
            age: calculateAge(patientData.dateOfBirth),
            // Compatibility fields
            name: patientData.fullName,
            admissionDate: registrationDate,
            ward: patientData.visitType === 'IPD' ? patientData.ipdDetails!.ward : 'OPD',
        };
        return [newPatient, ...prev];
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
