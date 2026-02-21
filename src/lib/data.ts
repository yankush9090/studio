import type { Employee, InventoryItem, Patient, Bed, Appointment } from './types';

export const employees: Employee[] = [
  { id: 'EMP001', name: 'Dr. Evelyn Reed', email: 'e.reed@meditrack.pro', role: 'Doctor', status: 'Active', lastLogin: '2024-07-29 08:15 AM', password: 'password123' },
  { id: 'EMP002', name: 'Markus Vance', email: 'm.vance@meditrack.pro', role: 'Nurse', status: 'Active', lastLogin: '2024-07-29 07:55 AM', password: 'password123' },
  { id: 'EMP003', name: 'Aria Chen', email: 'a.chen@meditrack.pro', role: 'Admin', status: 'Active', lastLogin: '2024-07-29 09:02 AM', password: 'password123' },
  { id: 'EMP004', name: 'Leo Martinez', email: 'l.martinez@meditrack.pro', role: 'Pharmacist', status: 'Active', lastLogin: '2024-07-29 08:30 AM', password: 'password123' },
  { id: 'EMP005', name: 'Dr. Kenji Tanaka', email: 'k.tanaka@meditrack.pro', role: 'Doctor', status: 'On Leave', lastLogin: '2024-07-25 05:00 PM', password: 'password123' },
  { id: 'EMP006', name: 'Sofia Rossi', email: 's.rossi@meditrack.pro', role: 'Receptionist', status: 'Active', lastLogin: '2024-07-29 07:48 AM', password: 'password123' },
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
  { id: 'JDOE45M', name: 'John Doe', age: 45, gender: 'Male', admissionDate: '2024-07-15', bloodType: 'O+', ward: 'General', admissionFee: 5000 },
  { id: 'JSMI32F', name: 'Jane Smith', age: 32, gender: 'Female', admissionDate: '2024-07-22', bloodType: 'A-', ward: 'Private', admissionFee: 12000 },
  { id: 'PJON67M', name: 'Peter Jones', age: 67, gender: 'Male', admissionDate: '2024-06-01', bloodType: 'B+', ward: 'ICU', admissionFee: 25000 },
  { id: 'MWIL28F', name: 'Mary Williams', age: 28, gender: 'Female', admissionDate: '2024-07-28', bloodType: 'AB+', ward: 'OPD', opdFee: 500 },
];

export const beds: Bed[] = Array.from({ length: 20 }, (_, i) => {
    const ward = i < 5 ? 'ICU' : i < 10 ? 'Maternity' : i < 15 ? 'Pediatric' : 'General';
    let status: Bed['status'];
    switch (i % 4) {
        case 0:
            status = 'Occupied';
            break;
        case 1:
            status = 'Available';
            break;
        case 2:
            status = 'Cleaning';
            break;
        default:
            status = 'Available';
            break;
    }
    const patientIds = ['JDOE45M', 'JSMI32F', 'PJON67M', 'MWIL28F'];
    return {
        id: `B${ward.charAt(0)}${(i + 1).toString().padStart(2, '0')}`,
        ward,
        status,
        patientId: status === 'Occupied' ? patientIds[i % patientIds.length] : undefined,
    }
});

export const appointments: Appointment[] = [
    { id: 'APP001', patientName: 'Mary Williams', doctorName: 'Dr. Evelyn Reed', date: '2024-08-05 10:00 AM', reason: 'Follow-up consultation' },
    { id: 'APP002', patientName: 'John Doe', doctorName: 'Dr. Kenji Tanaka', date: '2024-08-05 11:30 AM', reason: 'Annual Check-up' },
    { id: 'APP003', patientName: 'Jane Smith', doctorName: 'Dr. Evelyn Reed', date: '2024-08-06 02:00 PM', reason: 'Post-operative care' },
];
