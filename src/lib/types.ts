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
  mrp: number;
  brand: string;
  gst: number; // as a percentage, e.g., 5 for 5%
};

export type Ward = 'General' | 'Private' | 'ICU' | 'OPD';

export type Patient = {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  admissionDate: string;
  bloodType: string;
  ward: Ward;
  admissionFee?: number;
  opdFee?: number;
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

export type BillItem = {
  itemId: string;
  name: string;
  brand: string;
  quantity: number;
  mrp: number;
  unitPrice: number;
  gst: number;
  total: number;
}

export type Bill = {
  id: string;
  invoiceNumber: string;
  date: string;
  patientName: string;
  doctorName: string;
  pharmacistId: string;
  items: BillItem[];
  subTotal: number;
  discountAmount: number;
  gstAmount: number;
  grandTotal: number;
  paymentMode: 'Cash' | 'UPI' | 'Card';
};
