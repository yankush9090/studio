import type { Employee, InventoryItem, Patient, Bed, Appointment, Dealer } from './types';

export const employees: Employee[] = [
  { id: 'EMP001', name: 'Dr. Evelyn Reed', email: 'e.reed@meditrack.pro', role: 'Doctor', status: 'Active', lastLogin: '2024-07-29 08:15 AM', password: 'password123', phone: '987-654-3210', alternatePhone: '876-543-2109', address: '123 Health St, Mumbai', department: 'Cardiology', dateOfJoining: '2020-01-15', shift: '10 AM - 6 PM', bgvStatus: 'Completed', leaveBalance: { sick: 5, personal: 10 }, baseSalary: 250000, overtimeHours: 5 },
  { id: 'EMP002', name: 'Markus Vance', email: 'm.vance@meditrack.pro', role: 'Nurse', status: 'Active', lastLogin: '2024-07-29 07:55 AM', password: 'password123', phone: '987-654-3211', address: '456 Care Ave, Mumbai', department: 'General Ward', dateOfJoining: '2021-06-01', shift: '7 AM - 3 PM', bgvStatus: 'Completed', leaveBalance: { sick: 8, personal: 12 }, baseSalary: 80000, overtimeHours: 12.5 },
  { id: 'EMP003', name: 'Aria Chen', email: 'yankush9090@gmail.com', role: 'Admin', status: 'Active', lastLogin: '2024-07-29 09:02 AM', password: 'password123', phone: '987-654-3212', alternatePhone: '876-543-2108', address: '789 Admin Rd, Mumbai', department: 'Administration', dateOfJoining: '2019-03-10', shift: '9 AM - 5 PM', bgvStatus: 'Completed', leaveBalance: { sick: 10, personal: 15 }, baseSalary: 120000, overtimeHours: 2 },
  { id: 'EMP004', name: 'Leo Martinez', email: 'l.martinez@meditrack.pro', role: 'Pharmacist', status: 'Active', lastLogin: '2024-07-29 08:30 AM', password: 'password123', phone: '987-654-3213', address: '101 Pharma Ln, Mumbai', department: 'Pharmacy', dateOfJoining: '2022-09-20', shift: '8 AM - 4 PM', bgvStatus: 'Pending', leaveBalance: { sick: 3, personal: 8 }, baseSalary: 95000, overtimeHours: 0 },
  { id: 'EMP005', name: 'Dr. Kenji Tanaka', email: 'k.tanaka@meditrack.pro', role: 'Doctor', status: 'On Leave', lastLogin: '2024-07-25 05:00 PM', password: 'password123', phone: '987-654-3214', address: '212 Wellness Ct, Mumbai', department: 'Orthopedics', dateOfJoining: '2018-11-05', shift: '12 PM - 8 PM', bgvStatus: 'Completed', leaveBalance: { sick: 0, personal: 2 }, baseSalary: 275000, overtimeHours: 0 },
  { id: 'EMP006', name: 'Sofia Rossi', email: 's.rossi@meditrack.pro', role: 'Receptionist', status: 'Active', lastLogin: '2024-07-29 07:48 AM', password: 'password123', phone: '987-654-3215', alternatePhone: '876-543-2107', address: '313 Welcome Dr, Mumbai', department: 'Front Desk', dateOfJoining: '2023-02-18', shift: '9 AM - 5 PM', bgvStatus: 'Not Started', leaveBalance: { sick: 7, personal: 10 }, baseSalary: 60000, overtimeHours: 8 },
];

export const inventory: InventoryItem[] = [
  { id: 'INV001', name: 'Paracetamol 500mg', category: 'Medication', stock: 1500, reorderLevel: 500, unit: 'Strips', mrp: 30, brand: 'Calpol', gst: 5 },
  { id: 'INV002', name: 'Amoxicillin 250mg', category: 'Medication', stock: 450, reorderLevel: 200, unit: 'Strips', mrp: 75, brand: 'Mox', gst: 12 },
  { id: 'INV003', name: 'Sterile Gauze Pads', category: 'Supply', stock: 5000, reorderLevel: 1000, unit: 'Boxes', mrp: 120, brand: 'Johnson\'s', gst: 5 },
  { id: 'INV004', name: 'Ibuprofen 200mg', category: 'Medication', stock: 180, reorderLevel: 300, unit: 'Strips', mrp: 25, brand: 'Brufen', gst: 12 },
  { id: 'INV005', name: 'Digital Thermometer', category: 'Equipment', stock: 85, reorderLevel: 20, unit: 'Units', mrp: 250, brand: 'Omron', gst: 18 },
  { id: 'INV006', name: 'Nitrile Gloves (Box)', category: 'Supply', stock: 350, reorderLevel: 100, unit: 'Boxes', mrp: 400, brand: 'Kleen', gst: 12 },
];

export const patients: Patient[] = [
  {
    id: 'PAT240730A1',
    fullName: 'John Doe',
    name: 'John Doe',
    age: 45,
    gender: 'Male',
    dateOfBirth: '1979-07-15',
    mobileNumber: '9876543210',
    bloodGroup: 'O+',
    maritalStatus: 'Married',
    address: { street: '123 Sunshine Blvd', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
    emergencyContact: { name: 'Jane Doe', relationship: 'Wife', contactNumber: '9876543211' },
    visitType: 'IPD',
    registrationDate: '2024-07-15',
    admissionDate: '2024-07-15',
    ward: 'General',
    ipdDetails: {
      ward: 'General',
      bedNumber: 'B-101',
      admittingDoctor: 'Dr. Evelyn Reed',
      advancePayment: 5000,
      provisionalDiagnosis: 'Viral Fever'
    },
  },
  {
    id: 'PAT240730B2',
    fullName: 'Jane Smith',
    name: 'Jane Smith',
    age: 32,
    gender: 'Female',
    dateOfBirth: '1992-03-22',
    mobileNumber: '9876541234',
    bloodGroup: 'A-',
    maritalStatus: 'Single',
    address: { street: '456 Moonlight Ave', city: 'Delhi', state: 'Delhi', pincode: '110001' },
    emergencyContact: { name: 'John Smith', relationship: 'Father', contactNumber: '9876541235' },
    visitType: 'IPD',
    registrationDate: '2024-07-22',
    admissionDate: '2024-07-22',
    ward: 'Private',
    ipdDetails: {
      ward: 'Private',
      bedNumber: 'P-05',
      admittingDoctor: 'Dr. Kenji Tanaka',
      advancePayment: 12000,
      provisionalDiagnosis: 'Minor surgery follow-up'
    },
  },
  {
    id: 'PAT240730C3',
    fullName: 'Mary Williams',
    name: 'Mary Williams',
    age: 28,
    gender: 'Female',
    dateOfBirth: '1996-11-10',
    mobileNumber: '9123456789',
    bloodGroup: 'AB+',
    maritalStatus: 'Single',
    address: { street: '789 Starlight Ln', city: 'Bengaluru', state: 'Karnataka', pincode: '560001' },
    emergencyContact: { name: 'David Williams', relationship: 'Brother', contactNumber: '9123456780' },
    visitType: 'OPD',
    registrationDate: '2024-07-28',
    admissionDate: '2024-07-28',
    ward: 'OPD',
    opdDetails: {
      department: 'General Medicine',
      doctorName: 'Dr. Evelyn Reed',
      reasonForVisit: 'General check-up',
      consultationFee: 500,
    }
  },
];

export const beds: Bed[] = Array.from({ length: 24 }, (_, i) => {
    let ward: Bed['ward'];
    let floor: number;
    let wardCode: string;
    let bedIndex: number;

    if (i < 4) {
        ward = 'ICU';
        floor = 1;
        wardCode = 'ICU';
        bedIndex = i + 1;
    } else if (i < 8) {
        ward = 'Maternity';
        floor = 2;
        wardCode = 'MAT';
        bedIndex = i - 4 + 1;
    } else if (i < 12) {
        ward = 'Pediatric';
        floor = 2;
        wardCode = 'PED';
        bedIndex = i - 8 + 1;
    } else if (i < 18) {
        ward = 'General';
        floor = 3;
        wardCode = 'GEN';
        bedIndex = i - 12 + 1;
    } else {
        ward = 'Private Ward';
        floor = 4;
        wardCode = 'PVT';
        bedIndex = i - 18 + 1;
    }

    let status: Bed['status'];
    switch (i % 4) {
        case 0: status = 'Occupied'; break;
        case 1: status = 'Available'; break;
        case 2: status = 'Cleaning'; break;
        default: status = 'Available'; break;
    }
    const patientIds = ['PAT240730A1', 'PAT240730B2'];
    
    return {
        id: `${wardCode}-${floor}${bedIndex.toString().padStart(2, '0')}`, // e.g. ICU-101, GEN-301
        ward,
        floor,
        status,
        patientId: status === 'Occupied' ? patientIds[i % patientIds.length] : undefined,
    }
});

export const appointments: Appointment[] = [
    { id: 'APP001', patientName: 'Mary Williams', doctorName: 'Dr. Evelyn Reed', date: '2024-08-05 10:00 AM', reason: 'Follow-up consultation' },
    { id: 'APP002', patientName: 'John Doe', doctorName: 'Dr. Kenji Tanaka', date: '2024-08-05 11:30 AM', reason: 'Annual Check-up' },
    { id: 'APP003', patientName: 'Jane Smith', doctorName: 'Dr. Evelyn Reed', date: '2024-08-06 02:00 PM', reason: 'Post-operative care' },
];

export const dealers: Dealer[] = [
  { id: 'DLR001', name: 'MedLife Distributors', contactPerson: 'Ramesh Kumar', phone: '9876543210' },
  { id: 'DLR002', name: 'PharmaChoice Inc.', contactPerson: 'Sunita Sharma', phone: '9871234567' },
  { id: 'DLR003', name: 'Global Health Supplies', contactPerson: 'Amit Patel', phone: '9988776655' },
];
