export type EmployeeRole = 'Admin' | 'Doctor' | 'Nurse' | 'Pharmacist' | 'Receptionist' | 'Insurance Manager';

export type Employee = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  alternatePhone?: string;
  address?: string;
  role: EmployeeRole;
  department?: string;
  status: 'Active' | 'On Leave';
  dateOfJoining?: string;
  password?: string;
  shift?: string;
};

export type InventoryItem = {
  id: string;
  name:string;
  category: 'Medication' | 'Supply' | 'Equipment';
  stock: number;
  reorderLevel: number;
  unit: string;
  mrp: number;
  brand: string;
  gst: number; // as a percentage, e.g., 5 for 5%
  tabletsPerStrip?: number;
};

export type Ward = 'General' | 'Private' | 'ICU';
export type VisitType = 'OPD' | 'IPD';

export type Vitals = {
  timestamp: string;
  bloodPressure: string; // e.g., '120/80'
  heartRate: number;
  temperature: number; // in Celsius
  spo2: number;
  nurseId: string;
};

export type LabReport = {
  id: string;
  testName: string;
  result: string;
  referenceRange: string;
  date: string;
};

export type ImagingReport = {
  id: string;
  modality: 'X-Ray' | 'MRI' | 'CT Scan';
  title: string;
  findings: string;
  impression: string;
  imageUrl?: string;
  date: string;
};

export type Prescription = {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  date: string;
  doctorName: string;
  dispensedByPharmacistId: string;
  collectedByNurseId?: string;
};

export type MedicalRecord = {
  vitals: Vitals[];
  labReports: LabReport[];
  imagingReports: ImagingReport[];
  prescriptions: Prescription[];
};

export type FinancialTransaction = {
    id: string;
    patientId: string;
    type: 'Registration' | 'Consultation' | 'Pharmacy' | 'Lab' | 'Procedure' | 'AdmissionAdvance' | 'Refund';
    amount: number;
    paymentMode: PaymentMode;
    transactionId?: string;
    date: string;
    handlerId: string; // Employee ID
    notes?: string;
};

export type Patient = {
  id: string; // Auto-generated UHID
  
  // 1. Basic Personal Details
  fullName: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string; // YYYY-MM-DD
  age: number; // calculated from DOB
  mobileNumber: string;
  bloodGroup: string;
  maritalStatus?: 'Single' | 'Married' | 'Divorced' | 'Widowed';
  
  // 2. Address Details
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
  };

  // 3. Insurance Details
  insurance?: {
    provider: string;
    policyNumber: string;
  };

  // 4. Emergency Contact
  emergencyContact: {
    name: string;
    relationship: string;
    contactNumber: string;
  };

  // 5. Visit / Admission Details
  visitType: VisitType;
  registrationDate: string;
  
  opdDetails?: {
    department: string;
    doctorName?: string;
    reasonForVisit: string;
    consultationFee: number;
    paymentMode: PaymentMode;
    assignedNurseId?: string;
    nurseNotes?: { timestamp: string; note: string; nurseId: string; }[];
  };
  
  ipdDetails?: {
    ward: Ward;
    bedNumber: string;
    admittingDoctor?: string;
    advancePayment: number;
    provisionalDiagnosis: string;
    status: 'Admitted' | 'Discharged';
    dischargeDate?: string;
    assignedNurseId?: string;
    nurseNotes?: { timestamp: string; note: string; nurseId: string; }[];
  };

  financials?: {
    totalBilled: number;
    totalPaid: number;
    advanceBalance: number;
  }
  
  // 7. Medical History
  medicalHistory?: {
    allergies?: string;
    existingDiseases?: string;
    currentMedications?: string;
    pastSurgeries?: string;
  };

  // New Medical Record
  medicalRecord?: MedicalRecord;

  // For compatibility
  name: string;
  admissionDate: string;
  ward: 'General' | 'Private' | 'ICU' | 'OPD' | 'Discharged';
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
  ward: 'General' | 'ICU' | 'Maternity' | 'Pediatric' | 'Private Ward' | 'Semi-Private' | 'Twin-Sharing';
  floor: number;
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
  status: 'Pending' | 'Approved' | 'Delivered';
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

export type PaymentMode = 'Cash' | 'UPI' | 'Card' | 'Insurance' | 'Corporate';

export type Bill = {
  id: string;
  invoiceNumber: string;
  date: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  pharmacistId: string;
  collectedByNurseId?: string;
  items: BillItem[];
  subTotal: number;
  discountAmount: number;
  gstAmount: number;
  grandTotal: number;
  paymentMode: PaymentMode;
  transactionId?: string;
};

export type Notification = {
  id: string;
  title: string;
  description: string;
  date: string;
  read: boolean;
  href?: string;
  roles?: EmployeeRole[];
};

export type Dealer = {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
};

export type AppDataContextType = {
  inventory: InventoryItem[];
  orders: Order[];
  bills: Bill[];
  patients: Patient[];
  notifications: Notification[];
  employees: Employee[];
  beds: Bed[];
  appointments: Appointment[];
  transactions: FinancialTransaction[];
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (itemId: string, data: { quantityToAdd: number; reorderLevel: number }) => boolean;
  deleteInventoryItem: (itemId: string) => void;
  addOrder: (order: Omit<Order, 'id' | 'date' | 'status'>) => void;
  approveOrderRequest: (orderId: string) => void;
  addBill: (billData: Omit<Bill, 'id' | 'invoiceNumber' | 'date'>) => Bill;
  addPatient: (patientData: Omit<Patient, 'id' | 'registrationDate' | 'age' | 'name' | 'admissionDate' | 'ward'>) => Patient;
  admitPatient: (patientId: string, ipdData: { ward: Ward; bedNumber: string; admittingDoctor?: string; advancePayment: number; provisionalDiagnosis: string; }) => void;
  dischargePatient: (patientId: string) => boolean; // Returns true on success, false on failure (e.g. pending balance)
  completeOpdVisit: (patientId: string) => void;
  transferPatient: (patientId: string, newDoctorName: string) => void;
  reAdmitPatient: (patientId: string, newVisitData: any) => void;
  addEmployee: (employeeData: Omit<Employee, 'id' | 'status'>) => void;
  updateEmployee: (employeeId: string, updatedData: Partial<Pick<Employee, 'phone' | 'address'>>) => void;
  addAppointment: (appointmentData: Omit<Appointment, 'id'>) => void;
  markAllNotificationsAsRead: () => void;
  addVitals: (patientId: string, vitalsData: Omit<Vitals, 'timestamp'>) => void;
  assignNurseToPatient: (patientId: string, newNurseId: string, handoverNote: string) => void;
  addNurseNote: (patientId: string, note: string, nurseId: string) => void;
  addBed: (bedData: { id: string; ward: Bed['ward']; floor: number }) => void;
  removeBed: (bedId: string) => void;
  isDataLoaded: boolean;
};
