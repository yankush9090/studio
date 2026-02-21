export type EmployeeRole = 'Admin' | 'Doctor' | 'Nurse' | 'Pharmacist' | 'Receptionist';

export type Employee = {
  id: string;
  name: string;
  email: string;
  role: EmployeeRole;
  status: 'Active' | 'On Leave';
  lastLogin: string;
  password?: string;
};

export type InventoryItem = {
  id: string;
  name: string;
  category: 'Medication' | 'Supply' | 'Equipment';
  stock: number;
  reorderLevel: number;
  unit: string;
};

export type Patient = {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  lastVisit: string;
  bloodType: string;
};

export type Appointment = {
  id: string;
  patientName: string;
  doctorName: string;
  date: string;
  reason: string;
};

export type Bed = {
  id: string;
  ward: 'General' | 'ICU' | 'Maternity' | 'Pediatric';
  status: 'Available' | 'Occupied' | 'Cleaning';
  patientId?: string;
};

export type Order = {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  notes?: string;
  date: string;
  status: 'Pending' | 'Delivered';
};
