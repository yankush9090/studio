'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { InventoryItem, Order, Bill, Patient, Notification, Employee, Bed, Appointment } from '@/lib/types';
import { inventory as initialInventory, patients as initialPatients, employees as initialEmployees, beds as initialBeds, appointments as initialAppointments } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';

type AppDataContextType = {
  inventory: InventoryItem[];
  orders: Order[];
  bills: Bill[];
  patients: Patient[];
  notifications: Notification[];
  employees: Employee[];
  beds: Bed[];
  appointments: Appointment[];
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (itemId: string, data: { quantityToAdd: number; reorderLevel: number }) => boolean;
  deleteInventoryItem: (itemId: string) => void;
  addOrder: (order: Omit<Order, 'id' | 'date' | 'status'>) => void;
  approveOrderRequest: (orderId: string) => void;
  addBill: (billData: Omit<Bill, 'id' | 'invoiceNumber' | 'date'>) => void;
  addPatient: (patientData: Omit<Patient, 'id' | 'registrationDate' | 'age' | 'name' | 'admissionDate' | 'ward'>) => void;
  addEmployee: (employeeData: Omit<Employee, 'id' | 'status' | 'lastLogin'>) => void;
  addAppointment: (appointmentData: Omit<Appointment, 'id'>) => void;
  markAllNotificationsAsRead: () => void;
  isDataLoaded: boolean;
};

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

// Helper function to generate a unique patient ID using a base-36 encoding for a more robust alphanumeric sequence.
const generatePatientId = (
  existingPatients: Patient[]
): string => {
  const existingNumbers = existingPatients
    .map(p => {
      if (p.id.startsWith('PAT') && p.id.length === 7) {
        const alnumPart = p.id.substring(3);
        // parseInt can handle base 36, converting alphanumeric part to a number
        const numericValue = parseInt(alnumPart, 36);
        if (!isNaN(numericValue)) {
          return numericValue;
        }
      }
      return 0; // This ID doesn't match the format or is invalid
    });
    
  const maxNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
  const newIdNumber = maxNumber + 1;
  
  // Convert the new number to a base-36 string, make it uppercase, and pad with leading zeros to 4 characters
  // This creates a sequence like ..., PAT0009, PAT000A, ..., PAT000Z, PAT0010, ...
  const newAlnumPart = newIdNumber.toString(36).toUpperCase().padStart(4, '0');
  
  const finalId = `PAT${newAlnumPart}`;
  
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
  const { toast } = useToast();
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [orders, setOrders] = useState<Order[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [beds, setBeds] = useState<Bed[]>(initialBeds);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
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
      const storedNotifications = window.localStorage.getItem('notifications');
      setNotifications(storedNotifications ? JSON.parse(storedNotifications) : []);
      const storedEmployees = window.localStorage.getItem('employees');
      setEmployees(storedEmployees ? JSON.parse(storedEmployees) : initialEmployees);
      const storedBeds = window.localStorage.getItem('beds');
      setBeds(storedBeds ? JSON.parse(storedBeds) : initialBeds);
      const storedAppointments = window.localStorage.getItem('appointments');
      setAppointments(storedAppointments ? JSON.parse(storedAppointments) : initialAppointments);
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

  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem('notifications', JSON.stringify(notifications));
      } catch (error) {
        console.error('Error saving notifications to localStorage', error);
      }
    }
  }, [notifications, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem('employees', JSON.stringify(employees));
      } catch (error) {
        console.error('Error saving employees to localStorage', error);
      }
    }
  }, [employees, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem('beds', JSON.stringify(beds));
      } catch (error) {
        console.error('Error saving beds to localStorage', error);
      }
    }
  }, [beds, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem('appointments', JSON.stringify(appointments));
      } catch (error) {
        console.error('Error saving appointments to localStorage', error);
      }
    }
  }, [appointments, isDataLoaded]);

  const addNotification = (notification: Omit<Notification, 'id' | 'date' | 'read'>) => {
    setNotifications(prev => [
      {
        ...notification,
        id: `N${(prev.length + 1).toString().padStart(3, '0')}`,
        date: new Date().toISOString(),
        read: false,
      },
      ...prev,
    ]);
  };
  
  const markAllNotificationsAsRead = () => {
      setNotifications(prev => prev.map(n => ({...n, read: true})));
  }

  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    setInventory(prev => {
        const maxId = Math.max(0, ...prev.map(i => parseInt(i.id.replace('INV', '')) || 0));
        const newId = `INV${(maxId + 1).toString().padStart(3, '0')}`;
        return [
            ...prev,
            {
                ...item,
                id: newId,
            }
        ];
    });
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

    const hadApprovedOrders = data.quantityToAdd > 0 && orders.some(o => o.itemName === updatedItemName && o.status === 'Approved');

    if (hadApprovedOrders) {
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.itemName === updatedItemName && order.status === 'Approved'
            ? { ...order, status: 'Delivered' }
            : order
        )
      );
    }
    
    return hadApprovedOrders;
  };

  const addOrder = (order: Omit<Order, 'id' | 'date' | 'status'>) => {
    const newOrder: Order = {
      ...order,
      id: `O${(orders.length + 1).toString().padStart(3, '0')}`,
      date: new Date().toISOString(),
      status: 'Pending',
    };
    setOrders(prevOrders => [newOrder, ...prevOrders]);
    addNotification({
      title: 'New Order Request',
      description: `A new request for ${newOrder.quantity} ${newOrder.unit} of ${newOrder.itemName} needs approval.`,
      href: '/dashboard',
      roles: ['Admin'],
    });
  };

  const approveOrderRequest = (orderId: string) => {
    let approvedItemName = '';
    setOrders(prev =>
      prev.map(order => {
        if (order.id === orderId) {
          approvedItemName = order.itemName;
          return { ...order, status: 'Approved' };
        }
        return order;
      })
    );

    if (approvedItemName) {
      addNotification({
        title: 'Order Request Approved',
        description: `Your request for ${approvedItemName} has been approved and is being processed.`,
        href: '/orders',
        roles: ['Pharmacist'],
      });
      toast({
        title: 'Request Approved',
        description: `The order request for ${approvedItemName} has been approved.`,
      });
    }
  };

  const deleteInventoryItem = (itemId: string) => {
    setInventory(prev => prev.filter(item => item.id !== itemId));
  };
  
  const addBill = (billData: Omit<Bill, 'id' | 'invoiceNumber' | 'date'>) => {
    setBills(prev => {
        const maxBillId = prev.length > 0 ? Math.max(...prev.map(b => parseInt(b.id.replace('B', '') || '0'))) : 0;
        const newBillId = `B${(maxBillId + 1).toString().padStart(3, '0')}`;
        
        const maxInvNum = prev.length > 0 ? Math.max(...prev.map(b => parseInt(b.invoiceNumber.replace('INV', '') || '0'))) : 0;
        const newInvoiceNumber = `INV${(maxInvNum + 1).toString().padStart(4, '0')}`;

        const newBill: Bill = {
          ...billData,
          id: newBillId,
          invoiceNumber: newInvoiceNumber,
          date: new Date().toISOString(),
        };
        
        return [newBill, ...prev];
    });

    // This logic needs to run *after* the state has been updated.
    // We'll pass the new bill directly to the inventory update logic.
    const tempNewBill: Bill = {
      ...billData,
      id: '', // dummy
      invoiceNumber: '', // dummy
      date: new Date().toISOString(),
    };

    setInventory(prevInventory => {
      const newInventory = [...prevInventory];
      tempNewBill.items.forEach(billedItem => {
        const itemIndex = newInventory.findIndex(invItem => invItem.id === billedItem.itemId);
        if (itemIndex !== -1) {
            const originalItem = newInventory[itemIndex];
            const newStock = originalItem.stock - billedItem.quantity;
            newInventory[itemIndex] = {
                ...originalItem,
                stock: newStock,
            };

            const isAlreadyNotified = notifications.some(n => 
                n.title === 'Low Stock Alert' && 
                n.description.startsWith(`${originalItem.name} is running low`) && 
                !n.read
            );

            if (newStock > 0 && newStock <= originalItem.reorderLevel && !isAlreadyNotified) {
                const description = `${originalItem.name} is running low. Only ${newStock} ${originalItem.unit} left.`;
                addNotification({
                    title: 'Low Stock Alert',
                    description,
                    href: `/inventory#${originalItem.id}`,
                    roles: ['Admin', 'Pharmacist'],
                });
                toast({
                    title: 'Low Stock Alert',
                    description: description,
                    variant: 'destructive',
                });
            }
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

  const addEmployee = (employeeData: Omit<Employee, 'id' | 'status' | 'lastLogin'>) => {
    setEmployees(prev => {
      const maxId = Math.max(0, ...prev.map(e => parseInt(e.id.replace('EMP', '') || '0')));
      const newId = `EMP${(maxId + 1).toString().padStart(3, '0')}`;
      const newEmployee: Employee = {
        ...employeeData,
        id: newId,
        status: 'Active',
        lastLogin: new Date().toLocaleDateString(),
      };
      return [...prev, newEmployee];
    });
  };

  const addAppointment = (appointmentData: Omit<Appointment, 'id'>) => {
    setAppointments(prev => {
      const maxId = Math.max(0, ...prev.map(a => parseInt(a.id.replace('APP', '') || '0')));
      const newId = `APP${(maxId + 1).toString().padStart(3, '0')}`;
      const newAppointment: Appointment = { ...appointmentData, id: newId };
      const sortedAppointments = [...prev, newAppointment].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      return sortedAppointments;
    });
  };


  return (
    <AppDataContext.Provider
      value={{ inventory, orders, bills, patients, notifications, employees, beds, appointments, addInventoryItem, updateInventoryItem, addOrder, approveOrderRequest, deleteInventoryItem, addBill, addPatient, addEmployee, addAppointment, markAllNotificationsAsRead, isDataLoaded }}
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
