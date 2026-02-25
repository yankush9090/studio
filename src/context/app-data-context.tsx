'use client';

import { createContext, useContext, ReactNode, useEffect, useState } from 'react';
import type { InventoryItem, Order, Bill, Patient, Notification, Employee, Bed, Appointment, Ward, AppDataContextType, Prescription, Vitals } from '@/lib/types';
import { inventory as initialInventory, patients as initialPatients, employees as initialEmployees, beds as initialBeds, appointments as initialAppointments } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';

const DATA_VERSION = "1.6"; // Increment this version to force-clear local storage on data structure changes.

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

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
  const [isDataReady, setIsDataReady] = useState(false);
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedVersion = localStorage.getItem('data_version');
      if (storedVersion !== DATA_VERSION) {
        // Clear all app-related storage to force a reset from initial data.
        Object.keys(localStorage).forEach(key => {
            if (key !== 'data_version') { // Don't clear the version itself yet
                localStorage.removeItem(key);
            }
        });
        localStorage.setItem('data_version', DATA_VERSION);
        console.log("Forcing data reload due to version change.");
        window.location.reload();
      } else {
        setIsDataReady(true);
      }
    }
  }, []);

  const { toast } = useToast();
  const [inventory, setInventory, inventoryLoaded] = useLocalStorage<InventoryItem[]>('inventory', initialInventory);
  const [orders, setOrders, ordersLoaded] = useLocalStorage<Order[]>('orders', []);
  const [bills, setBills, billsLoaded] = useLocalStorage<Bill[]>('bills', []);
  const [patients, setPatients, patientsLoaded] = useLocalStorage<Patient[]>('patients', initialPatients);
  const [notifications, setNotifications, notificationsLoaded] = useLocalStorage<Notification[]>('notifications', []);
  const [employees, setEmployees, employeesLoaded] = useLocalStorage<Employee[]>('employees', initialEmployees);
  const [beds, setBeds, bedsLoaded] = useLocalStorage<Bed[]>('beds', initialBeds);
  const [appointments, setAppointments, appointmentsLoaded] = useLocalStorage<Appointment[]>('appointments', initialAppointments);
  
  // The data is considered loaded only when all hooks have loaded their data from localStorage.
  const isDataLoaded = isDataReady && inventoryLoaded && ordersLoaded && billsLoaded && patientsLoaded && notificationsLoaded && employeesLoaded && bedsLoaded && appointmentsLoaded;

  // Self-healing mechanism for employee data.
  // If local storage is corrupted or empty, it resets to the initial default data.
  useEffect(() => {
    if (employeesLoaded && (!Array.isArray(employees) || employees.length === 0)) {
      setEmployees(initialEmployees);
    }
  }, [employeesLoaded, employees, setEmployees]);


  // Effect to synchronize bed status with patient data on load and on any patient change.
  // This acts as a self-healing mechanism to prevent data inconsistencies.
  useEffect(() => {
    if (isDataLoaded) {
      // Create a map of beds that should be occupied based on the current patient list
      const occupiedBedsMap = new Map<string, string>();
      patients.forEach(patient => {
        if (patient.visitType === 'IPD' && patient.ipdDetails && patient.ipdDetails.status === 'Admitted') {
          occupiedBedsMap.set(patient.ipdDetails.bedNumber, patient.id);
        }
      });

      // Get a set of beds that are currently being cleaned to preserve their status
      const cleaningBeds = new Set(beds.filter(b => b.status === 'Cleaning').map(b => b.id));

      const syncedBeds = beds.map(bed => {
        if (occupiedBedsMap.has(bed.id)) {
          return { ...bed, status: 'Occupied' as const, patientId: occupiedBedsMap.get(bed.id) };
        }
        if (cleaningBeds.has(bed.id)) {
          return { ...bed, status: 'Cleaning' as const, patientId: undefined };
        }
        // If not occupied or cleaning, it must be available
        return { ...bed, status: 'Available' as const, patientId: undefined };
      });

      // Only update state if the synchronized list is different from the current state to prevent infinite loops.
      if (JSON.stringify(beds) !== JSON.stringify(syncedBeds)) {
        setBeds(syncedBeds);
      }
    }
  }, [isDataLoaded, patients, beds, setBeds]);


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
        const newId = `INV${(maxId + 1).toString().padStart(4, '0')}`;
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
      id: `ORD${(orders.length + 1).toString().padStart(4, '0')}`,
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
  
  const addBill = (billData: Omit<Bill, 'id' | 'invoiceNumber' | 'date'>): Bill => {
    const newBillDate = new Date().toISOString();
    let createdBill: Bill | null = null;

    setBills(prev => {
        const maxBillId = prev.length > 0 ? Math.max(...prev.map(b => parseInt(b.id.replace('B', '') || '0'))) : 0;
        const newBillId = `B${(maxBillId + 1).toString().padStart(3, '0')}`;
        
        const maxInvNum = prev.length > 0 ? Math.max(...prev.map(b => parseInt(b.invoiceNumber.replace('INV', '') || '0'))) : 0;
        const newInvoiceNumber = `INV${(maxInvNum + 1).toString().padStart(4, '0')}`;

        const newBill: Bill = {
          ...billData,
          id: newBillId,
          invoiceNumber: newInvoiceNumber,
          date: newBillDate,
        };
        createdBill = newBill;
        return [newBill, ...prev];
    });

    // Update inventory stock based on the bill
    setInventory(prevInventory => {
      const newInventory = [...prevInventory];
      billData.items.forEach(billedItem => {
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

    // Add dispensed medications to the patient's prescription history
    setPatients(prevPatients => {
        return prevPatients.map(p => {
            if (p.id === billData.patientId) {
                const medicationItems = billData.items.filter(billedItem => {
                    const inventoryItem = inventory.find(inv => inv.id === billedItem.itemId);
                    return inventoryItem?.category === 'Medication';
                });

                if (medicationItems.length === 0) {
                    return p;
                }

                const medicalRecord = p.medicalRecord || { vitals: [], labReports: [], imagingReports: [], prescriptions: [] };
                const prescriptions = medicalRecord.prescriptions || [];

                const maxPrescriptionId = Math.max(0, ...[...initialPatients, ...patients].flatMap(p => p.medicalRecord?.prescriptions || []).map(pr => parseInt(pr.id.replace('PRE', '')) || 0));
                let nextId = maxPrescriptionId + 1;
                
                const newPrescriptions: Prescription[] = medicationItems.map(medItem => {
                    const inventoryDetails = inventory.find(inv => inv.id === medItem.itemId);
                    return {
                        id: `PRE${(nextId++).toString().padStart(3, '0')}`,
                        date: newBillDate,
                        medication: medItem.name,
                        dosage: `${medItem.quantity} ${inventoryDetails?.unit || ''}`.trim(),
                        frequency: 'Dispensed from Pharmacy',
                        duration: 'As per bill',
                        doctorName: billData.doctorName,
                        dispensedByPharmacistId: billData.pharmacistId,
                        collectedByNurseId: billData.collectedByNurseId,
                    };
                });

                return {
                    ...p,
                    medicalRecord: {
                        ...medicalRecord,
                        prescriptions: [...prescriptions, ...newPrescriptions],
                    }
                };
            }
            return p;
        });
    });

    return createdBill!;
  };

  const addPatient = (patientData: Omit<Patient, 'id' | 'registrationDate' | 'age' | 'name' | 'admissionDate' | 'ward'>): Patient => {
    const registrationDate = new Date().toLocaleDateString('en-CA');
    let newPatient: Patient | null = null;
    
    const processedPatientData = { ...patientData };
    if (processedPatientData.visitType === 'IPD' && processedPatientData.ipdDetails) {
        (processedPatientData.ipdDetails as any).status = 'Admitted';
    }

    setPatients(prev => {
        // --- NEW ID GENERATION LOGIC ---
        let prefix = 'PAT'; // Fallback
        if (processedPatientData.visitType === 'OPD') {
            prefix = 'OPD';
        } else if (processedPatientData.visitType === 'IPD' && processedPatientData.ipdDetails?.bedNumber) {
            const selectedBed = beds.find(b => b.id === processedPatientData.ipdDetails!.bedNumber);
            if (selectedBed) {
                switch(selectedBed.ward) {
                    case 'ICU': prefix = 'ICU'; break;
                    case 'General': prefix = 'GEN'; break;
                    case 'Private Ward': prefix = 'PVT'; break;
                    case 'Semi-Private':
                    case 'Twin-Sharing':
                        prefix = 'SHR'; break;
                    case 'Maternity': prefix = 'MAT'; break;
                    case 'Pediatric': prefix = 'PED'; break;
                    default: prefix = 'IPD';
                }
            } else {
                 prefix = 'IPD'; // Fallback if bed not found
            }
        }

        const patientsWithPrefix = prev.filter(p => p.id.startsWith(prefix));
        const maxNum = patientsWithPrefix.reduce((max, p) => {
            const numPart = parseInt(p.id.substring(prefix.length), 10);
            return isNaN(numPart) ? max : Math.max(max, numPart);
        }, 0);
        
        const newId = `${prefix}${(maxNum + 1).toString().padStart(4, '0')}`;
        // --- END NEW ID GENERATION LOGIC ---
        
        newPatient = {
            ...processedPatientData,
            id: newId,
            registrationDate: registrationDate,
            age: calculateAge(processedPatientData.dateOfBirth),
            // Compatibility fields
            name: processedPatientData.fullName,
            admissionDate: registrationDate,
            ward: processedPatientData.visitType === 'IPD' ? processedPatientData.ipdDetails!.ward : 'OPD',
        };

        if (newPatient.visitType === 'IPD' && newPatient.ipdDetails) {
            const bedId = newPatient.ipdDetails.bedNumber;
            setBeds(prevBeds => prevBeds.map(bed => 
                bed.id.toLowerCase() === bedId.toLowerCase()
                ? { ...bed, status: 'Occupied', patientId: newPatient!.id }
                : bed
            ));
        }

        return [newPatient, ...prev];
    });
    return newPatient!;
  };

  const admitPatient = (patientId: string, ipdData: { ward: Ward; bedNumber: string; admittingDoctor?: string; advancePayment: number; provisionalDiagnosis: string; }) => {
    let admittedPatientName = '';

    setPatients(prevPatients => prevPatients.map(p => {
        if (p.id === patientId && p.visitType === 'OPD') {
            admittedPatientName = p.fullName;
            const assignedNurseId = p.opdDetails?.assignedNurseId;
            const nurseNotes = p.opdDetails?.nurseNotes;
            return {
                ...p,
                visitType: 'IPD',
                ward: ipdData.ward,
                ipdDetails: {
                    ...ipdData,
                    status: 'Admitted',
                    assignedNurseId: assignedNurseId,
                    nurseNotes: nurseNotes,
                }
            };
        }
        return p;
    }));

    // Update bed status
    const bedId = ipdData.bedNumber;
    setBeds(prevBeds => prevBeds.map(bed => 
        bed.id === bedId
        ? { ...bed, status: 'Occupied' as const, patientId: patientId }
        : bed
    ));

    if (admittedPatientName) {
        toast({
            title: 'Patient Admitted',
            description: `${admittedPatientName} has been admitted as an inpatient.`
        });
        addNotification({
            title: 'Patient Admitted',
            description: `Patient ${admittedPatientName} (ID: ${patientId}) has been admitted to ${ipdData.ward}.`,
            href: `/patients/${patientId.toLowerCase()}`,
            roles: ['Admin', 'Doctor', 'Receptionist', 'Nurse'],
        });
    }
  };

  const dischargePatient = (patientId: string) => {
    let patientToDischarge: Patient | undefined;
    let bedToFree: Bed | undefined;

    setPatients(prevPatients => prevPatients.map(p => {
        if (p.id === patientId && p.visitType === 'IPD' && p.ipdDetails && p.ipdDetails.status === 'Admitted') {
            patientToDischarge = p;
            bedToFree = beds.find(b => b.patientId === p.id);
            return {
                ...p,
                ward: 'Discharged',
                ipdDetails: {
                    ...p.ipdDetails,
                    status: 'Discharged',
                    dischargeDate: new Date().toISOString(),
                }
            };
        }
        return p;
    }));

    if (bedToFree) {
        setBeds(prevBeds => prevBeds.map(b => {
            if (b.id === (bedToFree as Bed).id) {
                return { ...b, status: 'Cleaning', patientId: undefined };
            }
            return b;
        }));
    }

    if (patientToDischarge) {
        toast({
            title: 'Patient Discharged',
            description: `${(patientToDischarge as Patient).fullName} has been discharged. Their bed is now being cleaned.`
        });
        addNotification({
            title: 'Patient Discharged',
            description: `Patient ${(patientToDischarge as Patient).fullName} (ID: ${patientId}) has been discharged. Please finalize billing.`,
            href: `/billing?patientId=${patientId}`,
            roles: ['Admin', 'Pharmacist'],
        });
    }
  };

  const completeOpdVisit = (patientId: string) => {
    let patientName = '';
    setPatients(prevPatients => prevPatients.map(p => {
        if (p.id === patientId && p.visitType === 'OPD') {
            patientName = p.fullName;
            return {
                ...p,
                ward: 'Discharged' // Mark as discharged
            };
        }
        return p;
    }));

    if (patientName) {
        toast({
            title: 'OPD Visit Completed',
            description: `${patientName}'s outpatient visit has been marked as complete.`
        });
    }
  };

  const transferPatient = (patientId: string, newDoctorName: string) => {
    let patientName = '';
    let oldDoctorName = 'N/A';

    setPatients(prevPatients => prevPatients.map(p => {
        if (p.id === patientId) {
            patientName = p.fullName;
            if (p.visitType === 'IPD' && p.ipdDetails) {
                oldDoctorName = p.ipdDetails.admittingDoctor || 'N/A';
                return {
                    ...p,
                    ipdDetails: {
                        ...p.ipdDetails,
                        admittingDoctor: newDoctorName,
                    }
                };
            }
            if (p.visitType === 'OPD' && p.opdDetails) {
                oldDoctorName = p.opdDetails.doctorName || 'N/A';
                return {
                    ...p,
                    opdDetails: {
                        ...p.opdDetails,
                        doctorName: newDoctorName,
                    }
                };
            }
        }
        return p;
    }));

    if (patientName) {
        toast({
            title: 'Patient Transferred',
            description: `${patientName} has been transferred to Dr. ${newDoctorName.split(' ').pop()}.`
        });
        addNotification({
            title: 'Patient Doctor Transfer',
            description: `Patient ${patientName} (ID: ${patientId}) has been transferred to Dr. ${newDoctorName.split(' ').pop()}.`,
            href: `/patients/${patientId.toLowerCase()}`,
            roles: ['Admin', 'Receptionist', 'Doctor'],
        });
    }
  };

  const reAdmitPatient = (patientId: string, newVisitData: any) => {
    let patientName = '';
    setPatients(prevPatients => prevPatients.map(p => {
        if (p.id === patientId) {
            patientName = p.fullName;
            const updatedPatient = {
                ...p,
                visitType: newVisitData.visitType,
                opdDetails: newVisitData.opdDetails,
                ipdDetails: newVisitData.ipdDetails,
                ward: newVisitData.visitType === 'IPD' ? newVisitData.ipdDetails.ward : 'OPD',
                admissionDate: new Date().toLocaleDateString('en-CA'),
            };

            // This is crucial: if it's an IPD re-admission, set status to 'Admitted'
            if (updatedPatient.visitType === 'IPD' && updatedPatient.ipdDetails) {
                updatedPatient.ipdDetails.status = 'Admitted';
            }
            
            return updatedPatient;
        }
        return p;
    }));

    if (newVisitData.visitType === 'IPD') {
        const bedId = newVisitData.ipdDetails.bedNumber;
        setBeds(prevBeds => prevBeds.map(bed => 
            bed.id === bedId
            ? { ...bed, status: 'Occupied' as const, patientId: patientId }
            : bed
        ));
    }

    if (patientName) {
        toast({
            title: 'Patient Re-admitted',
            description: `${patientName} has started a new visit.`
        });
        addNotification({
            title: 'Patient Re-admitted',
            description: `Patient ${patientName} (ID: ${patientId}) has started a new ${newVisitData.visitType} visit.`,
            href: `/patients/${patientId.toLowerCase()}`,
            roles: ['Admin', 'Doctor', 'Receptionist'],
        });
    }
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

  const updateEmployee = (employeeId: string, updatedData: Partial<Pick<Employee, 'phone' | 'address' | 'achievements'>>) => {
    setEmployees(prev =>
      prev.map(emp =>
        emp.id === employeeId ? { ...emp, ...updatedData } : emp
      )
    );
    toast({
      title: "Profile Updated",
      description: "Your profile details have been successfully updated.",
    });
  };

  const addAppointment = (appointmentData: Omit<Appointment, 'id'>) => {
    setAppointments(prev => {
      const maxId = Math.max(0, ...prev.map(a => parseInt(a.id.replace('APP', '') || '0')));
      const newId = `APP${(maxId + 1).toString().padStart(4, '0')}`;
      const newAppointment: Appointment = { ...appointmentData, id: newId };
      const sortedAppointments = [...prev, newAppointment].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      return sortedAppointments;
    });
  };

  const addVitals = (patientId: string, vitalsData: Omit<Vitals, 'timestamp'>) => {
    setPatients(prevPatients => prevPatients.map(p => {
      if (p.id === patientId) {
        const newVitals: Vitals = { ...vitalsData, timestamp: new Date().toISOString() };
        const medicalRecord = p.medicalRecord || { vitals: [], labReports: [], imagingReports: [], prescriptions: [] };
        const updatedVitals = [...(medicalRecord.vitals || []), newVitals];
        
        toast({
            title: 'Vitals Recorded',
            description: `Vitals for ${p.fullName} have been updated.`,
        });

        return {
          ...p,
          medicalRecord: {
            ...medicalRecord,
            vitals: updatedVitals,
          }
        };
      }
      return p;
    }));
  };

  const addNurseNote = (patientId: string, note: string, nurseId: string) => {
    setPatients(prevPatients => prevPatients.map(p => {
      if (p.id === patientId) {
        const newNote = { timestamp: new Date().toISOString(), note, nurseId };
        toast({
            title: 'Note Added',
            description: `A new note has been added for ${p.fullName}.`,
        });

        if (p.visitType === 'IPD' && p.ipdDetails) {
            const nurseNotes = p.ipdDetails.nurseNotes || [];
            return {
              ...p,
              ipdDetails: {
                ...p.ipdDetails,
                nurseNotes: [...nurseNotes, newNote],
              }
            };
        } else if (p.visitType === 'OPD' && p.opdDetails) {
            const nurseNotes = p.opdDetails.nurseNotes || [];
            return {
                ...p,
                opdDetails: {
                    ...p.opdDetails,
                    nurseNotes: [...nurseNotes, newNote],
                }
            };
        }
      }
      return p;
    }));
  };

  const assignNurseToPatient = (patientId: string, newNurseId: string, handoverNote: string) => {
    let patientName = '';
    let oldNurseId = '';

    setPatients(prevPatients => prevPatients.map(p => {
      if (p.id === patientId) {
        patientName = p.fullName;
        
        if (p.visitType === 'IPD' && p.ipdDetails) {
          oldNurseId = p.ipdDetails.assignedNurseId || 'Unassigned';
          const newNote = { timestamp: new Date().toISOString(), note: `Handover from Nurse ID ${oldNurseId}: ${handoverNote}`, nurseId: oldNurseId };
          const nurseNotes = p.ipdDetails.nurseNotes || [];
          
          return {
            ...p,
            ipdDetails: {
              ...p.ipdDetails,
              assignedNurseId: newNurseId,
              nurseNotes: handoverNote ? [...nurseNotes, newNote] : nurseNotes,
            }
          };
        } else if (p.visitType === 'OPD' && p.opdDetails) {
          oldNurseId = p.opdDetails.assignedNurseId || 'Unassigned';
          const newNote = { timestamp: new Date().toISOString(), note: `Handover from Nurse ID ${oldNurseId}: ${handoverNote}`, nurseId: oldNurseId };
          const nurseNotes = p.opdDetails.nurseNotes || [];

          return {
            ...p,
            opdDetails: {
              ...p.opdDetails,
              assignedNurseId: newNurseId,
              nurseNotes: handoverNote ? [...nurseNotes, newNote] : nurseNotes,
            }
          };
        }
      }
      return p;
    }));
    
    if (patientName) {
        const newNurse = employees.find(e => e.id === newNurseId);
        if (newNurse) {
            toast({
                title: 'Patient Handover Complete',
                description: `${patientName} has been assigned to ${newNurse.name}.`,
            });
            addNotification({
                title: 'Patient Assignment',
                description: `You have been assigned to patient ${patientName}.`,
                href: `/patients/${patientId.toLowerCase()}`,
                roles: ['Nurse'],
            });
        }
    }
  };

  const addBed = (bedData: { id: string; ward: Bed['ward']; floor: number; }) => {
    setBeds(prev => {
        if (prev.some(bed => bed.id.toLowerCase() === bedData.id.toLowerCase())) {
            toast({
                title: 'Error: Bed ID already exists',
                description: `A bed with ID ${bedData.id} already exists. Please use a unique ID.`,
                variant: 'destructive',
            });
            return prev;
        }
        const newBed: Bed = {
            ...bedData,
            status: 'Available',
        };
        toast({
            title: 'Bed Added',
            description: `Bed ${bedData.id} has been added to the ${bedData.ward} ward on Floor ${bedData.floor}.`,
        });
        return [...prev, newBed].sort((a, b) => a.id.localeCompare(b.id));
    });
  };

  const removeBed = (bedId: string) => {
    const bedToRemove = beds.find(bed => bed.id === bedId);

    if (bedToRemove?.status !== 'Available') {
        toast({
            title: 'Action Denied',
            description: `Bed ${bedId} is currently ${bedToRemove?.status}. Only available beds can be removed.`,
            variant: 'destructive',
        });
        return;
    }

    setBeds(prev => prev.filter(bed => bed.id !== bedId));
    toast({
        title: 'Bed Removed',
        description: `Bed ${bedId} has been successfully removed.`,
    });
  };

  if (!isDataReady) {
    // You can render a loading spinner here to prevent flash of old content
    return null;
  }

  return (
    <AppDataContext.Provider
      value={{ inventory, orders, bills, patients, notifications, employees, beds, appointments, addInventoryItem, updateInventoryItem, addOrder, approveOrderRequest, deleteInventoryItem, addBill, addPatient, admitPatient, dischargePatient, completeOpdVisit, transferPatient, reAdmitPatient, addEmployee, updateEmployee, addAppointment, markAllNotificationsAsRead, addVitals, assignNurseToPatient, addNurseNote, addBed, removeBed, isDataLoaded }}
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
