import type { Employee, InventoryItem, Patient, Bed, Appointment, Dealer } from './types';

export const employees: Employee[] = [
  { id: 'EMP001', name: 'Dr. Evelyn Reed', email: 'e.reed@meditrack.pro', role: 'Doctor', status: 'Active', lastLogin: '2024-07-29 08:15 AM', password: 'password123', phone: '9820098200', alternatePhone: '9820198201', address: '12, A-Wing, Sunrise Apartments, J.P. Road, Andheri (W), Mumbai', department: 'Cardiology', dateOfJoining: '2020-01-15', shift: '10 AM - 6 PM', bgvStatus: 'Completed', leaveBalance: { sick: 5, personal: 10 }, baseSalary: 250000, overtimeHours: 5, achievements: 'Awarded "Cardiologist of the Year" in 2023. Published research on minimally invasive cardiac procedures.' },
  { id: 'EMP002', name: 'Markus Vance', email: 'm.vance@meditrack.pro', role: 'Nurse', status: 'Active', lastLogin: '2024-07-29 07:55 AM', password: 'password123', phone: '9876543211', address: 'B-101, Sagar Darshan, Worli Sea Face, Mumbai', department: 'General Ward', dateOfJoining: '2021-06-01', shift: '7 AM - 3 PM', bgvStatus: 'Completed', leaveBalance: { sick: 8, personal: 12 }, baseSalary: 80000, overtimeHours: 12.5 },
  { id: 'EMP003', name: 'Aria Chen', email: 'a.chen@meditrack.pro', role: 'Admin', status: 'Active', lastLogin: '2024-07-29 09:02 AM', password: 'password123', phone: '9988776655', alternatePhone: '9988776654', address: '404, Pearl Heights, Carter Road, Bandra (W), Mumbai', department: 'Administration', dateOfJoining: '2019-03-10', shift: '9 AM - 5 PM', bgvStatus: 'Completed', leaveBalance: { sick: 10, personal: 15 }, baseSalary: 120000, overtimeHours: 2 },
  { id: 'EMP004', name: 'Leo Martinez', email: 'l.martinez@meditrack.pro', role: 'Pharmacist', status: 'Active', lastLogin: '2024-07-29 08:30 AM', password: 'password123', phone: '9123456789', address: '5, Green Park, Chembur, Mumbai', department: 'Pharmacy', dateOfJoining: '2022-09-20', shift: '8 AM - 4 PM', bgvStatus: 'Pending', leaveBalance: { sick: 3, personal: 8 }, baseSalary: 95000, overtimeHours: 0 },
  { id: 'EMP005', name: 'Dr. Kenji Tanaka', email: 'k.tanaka@meditrack.pro', role: 'Doctor', status: 'On Leave', lastLogin: '2024-07-25 05:00 PM', password: 'password123', phone: '9821098210', address: 'C-301, Royal Palms, Goregaon (E), Mumbai', department: 'Orthopedics', dateOfJoining: '2018-11-05', shift: '12 PM - 8 PM', bgvStatus: 'Completed', leaveBalance: { sick: 0, personal: 2 }, baseSalary: 275000, overtimeHours: 0, achievements: 'Pioneered a new knee replacement technique. Voted "Top Orthopedic Surgeon" by City Medical Association.' },
  { id: 'EMP006', name: 'Sofia Rossi', email: 's.rossi@meditrack.pro', role: 'Receptionist', status: 'Active', lastLogin: '2024-07-29 07:48 AM', password: 'password123', phone: '9870098700', alternatePhone: '9870198701', address: '15, Gulmohar Society, Vile Parle (E), Mumbai', department: 'Front Desk', dateOfJoining: '2023-02-18', shift: '9 AM - 5 PM', bgvStatus: 'Not Started', leaveBalance: { sick: 7, personal: 10 }, baseSalary: 60000, overtimeHours: 8 },
  { id: 'EMP007', name: 'Chloe Lim', email: 'c.lim@meditrack.pro', role: 'Nurse', status: 'Active', lastLogin: '2024-07-29 07:58 AM', password: 'password123', phone: '9876543212', address: 'D-707, Imperial Heights, Oshiwara, Mumbai', department: 'ICU', dateOfJoining: '2022-11-10', shift: '7 PM - 7 AM', bgvStatus: 'Completed', leaveBalance: { sick: 6, personal: 10 }, baseSalary: 82000, overtimeHours: 4 },
  { id: 'EMP008', name: 'Ben Carter', email: 'b.carter@meditrack.pro', role: 'Nurse', status: 'Active', lastLogin: '2024-07-29 03:05 PM', password: 'password123', phone: '9876543213', address: 'A-1102, Hiranandani Estate, Thane West', department: 'Private Ward', dateOfJoining: '2023-08-01', shift: '3 PM - 11 PM', bgvStatus: 'Pending', leaveBalance: { sick: 4, personal: 9 }, baseSalary: 78000, overtimeHours: 10 },
  { id: 'EMP009', name: 'Isha Mehta', email: 'i.mehta@meditrack.pro', role: 'Insurance Manager', status: 'Active', lastLogin: '2024-07-29 10:00 AM', password: 'password123', phone: '9876543214', address: 'E-501, Hiranandani Gardens, Powai, Mumbai', department: 'Billing', dateOfJoining: '2023-10-01', shift: '9 AM - 5 PM', bgvStatus: 'Completed', leaveBalance: { sick: 5, personal: 10 }, baseSalary: 110000, overtimeHours: 0 },
];

export const inventory: InventoryItem[] = [
  { id: 'INV001', name: 'Paracetamol 500mg', category: 'Medication', stock: 1500, reorderLevel: 500, unit: 'Strips', mrp: 30, brand: 'Calpol', gst: 5, tabletsPerStrip: 15 },
  { id: 'INV002', name: 'Amoxicillin 250mg', category: 'Medication', stock: 450, reorderLevel: 200, unit: 'Strips', mrp: 75, brand: 'Mox', gst: 12, tabletsPerStrip: 10 },
  { id: 'INV003', name: 'Sterile Gauze Pads', category: 'Supply', stock: 250000, reorderLevel: 50000, unit: 'Pieces', mrp: 2.4, brand: 'Johnson\'s', gst: 5 },
  { id: 'INV004', name: 'Ibuprofen 200mg', category: 'Medication', stock: 180, reorderLevel: 300, unit: 'Strips', mrp: 25, brand: 'Brufen', gst: 12, tabletsPerStrip: 10 },
  { id: 'INV005', name: 'Digital Thermometer', category: 'Equipment', stock: 85, reorderLevel: 20, unit: 'Units', mrp: 250, brand: 'Omron', gst: 18 },
  { id: 'INV006', name: 'Nitrile Gloves', category: 'Supply', stock: 35000, reorderLevel: 10000, unit: 'Pieces', mrp: 4, brand: 'Kleen', gst: 12 },
];

export const patients: Patient[] = [
  {
    id: 'A1B2C',
    fullName: 'Rajesh Kumar',
    name: 'Rajesh Kumar',
    age: 45,
    gender: 'Male',
    dateOfBirth: '1979-07-15',
    mobileNumber: '9820012345',
    bloodGroup: 'O+',
    maritalStatus: 'Married',
    address: { street: '15, M.G. Road, Sector 14', city: 'Gurgaon', state: 'Haryana', pincode: '122001' },
    emergencyContact: { name: 'Sunita Kumar', relationship: 'Wife', contactNumber: '9820012346' },
    visitType: 'IPD',
    registrationDate: '2024-07-15',
    admissionDate: '2024-07-15',
    ward: 'General',
    ipdDetails: {
      ward: 'General',
      bedNumber: 'GEN301',
      admittingDoctor: 'Dr. Evelyn Reed',
      advancePayment: 5000,
      provisionalDiagnosis: 'Viral Fever',
      status: 'Admitted',
      assignedNurseId: 'EMP002',
      nurseNotes: [],
    },
    insuranceDetails: {
      provider: 'Star Health Insurance',
      policyNumber: 'SHI123456789',
    },
    medicalHistory: {
      allergies: 'None',
      existingDiseases: 'Hypertension (controlled)',
    },
    medicalRecord: {
      vitals: [
        { timestamp: '2024-07-29 09:00 AM', bloodPressure: '130/85', heartRate: 88, temperature: 38.5, spo2: 97, nurseId: 'EMP002' },
      ],
      labReports: [
        { id: 'LAB001', testName: 'Complete Blood Count (CBC)', result: 'Within Normal Limits', referenceRange: 'N/A', date: '2024-07-29' }
      ],
      imagingReports: [
        { id: 'IMG001', modality: 'X-Ray', title: 'Chest X-Ray', findings: 'Lungs are clear. No signs of pneumonia.', impression: 'No acute cardiopulmonary process.', imageUrl: 'xray-placeholder', date: '2024-07-29' }
      ],
      prescriptions: [
        { id: 'PRE001', medication: 'Paracetamol 500mg', dosage: '1 tablet', frequency: 'Thrice a day', duration: '5 days', date: '2024-07-29', doctorName: 'Dr. Evelyn Reed', dispensedByPharmacistId: 'EMP004', collectedByNurseId: 'EMP002' },
      ]
    }
  },
  {
    id: 'D4E5F',
    fullName: 'Priya Singh',
    name: 'Priya Singh',
    age: 32,
    gender: 'Female',
    dateOfBirth: '1992-03-22',
    mobileNumber: '9988771122',
    bloodGroup: 'A-',
    maritalStatus: 'Single',
    address: { street: 'H-5, Green Park Main', city: 'New Delhi', state: 'Delhi', pincode: '110016' },
    emergencyContact: { name: 'Arjun Singh', relationship: 'Father', contactNumber: '9988771123' },
    visitType: 'IPD',
    registrationDate: '2024-07-22',
    admissionDate: '2024-07-22',
    ward: 'Private',
    ipdDetails: {
      ward: 'Private',
      bedNumber: 'PVT401',
      admittingDoctor: 'Dr. Kenji Tanaka',
      advancePayment: 12000,
      provisionalDiagnosis: 'Minor surgery follow-up',
      status: 'Admitted',
      assignedNurseId: 'EMP008',
      nurseNotes: [
        { timestamp: '2024-07-29 03:00 PM', note: 'Patient settled in. Vitals stable. Handing over to Ben Carter for evening shift.', nurseId: 'EMP002' }
      ],
    },
     medicalHistory: { allergies: 'Penicillin' },
  },
  {
    id: 'G7H8I',
    fullName: 'Anjali Desai',
    name: 'Anjali Desai',
    age: 28,
    gender: 'Female',
    dateOfBirth: '1996-11-10',
    mobileNumber: '9102938475',
    bloodGroup: 'AB+',
    maritalStatus: 'Single',
    address: { street: '101, Indiranagar, 12th Main', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' },
    emergencyContact: { name: 'Mihir Desai', relationship: 'Brother', contactNumber: '9102938476' },
    visitType: 'OPD',
    registrationDate: '2024-07-28',
    admissionDate: '2024-07-28',
    ward: 'OPD',
    opdDetails: {
      department: 'General Medicine',
      doctorName: 'Dr. Evelyn Reed',
      reasonForVisit: 'General check-up',
      consultationFee: 500,
      paymentMode: 'UPI'
    }
  },
  {
    id: 'J9K1L',
    fullName: 'Amit Sharma',
    name: 'Amit Sharma',
    age: 55,
    gender: 'Male',
    dateOfBirth: '1969-05-20',
    mobileNumber: '9811122333',
    bloodGroup: 'B+',
    maritalStatus: 'Married',
    address: { street: '12B, Windsor Apartments', city: 'Pune', state: 'Maharashtra', pincode: '411007' },
    emergencyContact: { name: 'Reena Sharma', relationship: 'Wife', contactNumber: '9811122334' },
    visitType: 'OPD',
    registrationDate: '2024-07-29',
    admissionDate: '2024-07-29',
    ward: 'OPD',
    opdDetails: {
      department: 'Cardiology',
      doctorName: 'Dr. Evelyn Reed',
      reasonForVisit: 'Follow-up on chest pain',
      consultationFee: 750,
      paymentMode: 'Card'
    },
  },
];

// Create all 24 beds with a default 'Available' status.
const allBeds: Bed[] = Array.from({ length: 24 }, (_, i) => {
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
        ward = 'Semi-Private';
        floor = 2;
        wardCode = 'SPR';
        bedIndex = i - 4 + 1;
    } else if (i < 12) {
        ward = 'Twin-Sharing';
        floor = 2;
        wardCode = 'TWS';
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
    
    return {
        id: `${wardCode}${floor.toString()}${(bedIndex).toString().padStart(2, '0')}`,
        ward,
        floor,
        status: 'Available', // Default to Available
        patientId: undefined,
    }
});

// Get all admitted patients and map their bed to their ID
const occupiedBedsMap = new Map<string, string>();
patients.forEach(patient => {
    if (patient.visitType === 'IPD' && patient.ipdDetails && patient.ipdDetails.status === 'Admitted') {
        occupiedBedsMap.set(patient.ipdDetails.bedNumber, patient.id);
    }
});

// Update the status of beds based on the patient data
export const beds: Bed[] = allBeds.map((bed) => {
    if (occupiedBedsMap.has(bed.id)) {
        return {
            ...bed,
            status: 'Occupied',
            patientId: occupiedBedsMap.get(bed.id),
        };
    }

    return bed; // It's 'Available' by default
});

export const appointments: Appointment[] = [
    { id: 'APP001', patientName: 'Anjali Desai', doctorName: 'Dr. Evelyn Reed', date: '2024-08-05 10:00 AM', reason: 'Follow-up consultation' },
    { id: 'APP002', patientName: 'Rajesh Kumar', doctorName: 'Dr. Evelyn Reed', date: '2024-08-05 11:30 AM', reason: 'Annual Check-up' },
    { id: 'APP003', patientName: 'Priya Singh', doctorName: 'Dr. Kenji Tanaka', date: '2024-08-06 02:00 PM', reason: 'Post-operative care' },
];

export const dealers: Dealer[] = [
  { id: 'DLR001', name: 'Surya Pharma Distributors', contactPerson: 'Ramesh Kumar', phone: '9876543210' },
  { id: 'DLR002', name: 'Bharat Medical Supplies', contactPerson: 'Sunita Sharma', phone: '9871234567' },
  { id: 'DLR003', name: 'Deccan Healthcare', contactPerson: 'Amit Patel', phone: '9988776655' },
];
