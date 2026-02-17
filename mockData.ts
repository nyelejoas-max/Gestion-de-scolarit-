
import { Student, Payment, SchoolClass, Teacher } from './types';

export const MOCK_STUDENTS: Student[] = [
  {
    id: 's1',
    firstName: 'Alice',
    lastName: 'Dubois',
    dateOfBirth: '2015-05-12',
    className: 'CP-A',
    enrollmentDate: '2023-09-01',
    photo: 'https://picsum.photos/seed/alice/200',
    guardians: [{ name: 'Marc Dubois', phone: '+33612345678', email: 'marc@example.com', relationship: 'Père' }],
    status: 'active'
  },
  {
    id: 's2',
    firstName: 'Jean',
    lastName: 'Renard',
    dateOfBirth: '2014-03-20',
    className: 'CE1-B',
    enrollmentDate: '2022-09-01',
    photo: 'https://picsum.photos/seed/jean/200',
    guardians: [{ name: 'Claire Renard', phone: '+33687654321', email: 'claire@example.com', relationship: 'Mère' }],
    status: 'active'
  },
  {
    id: 's3',
    firstName: 'Sonia',
    lastName: 'Kouame',
    dateOfBirth: '2016-11-02',
    className: 'CP-A',
    enrollmentDate: '2023-09-01',
    photo: 'https://picsum.photos/seed/sonia/200',
    guardians: [{ name: 'Paul Kouame', phone: '+33655443322', email: 'paul@example.com', relationship: 'Père' }],
    status: 'active'
  }
];

export const MOCK_PAYMENTS: Payment[] = [
  {
    id: 'p1',
    studentId: 's1',
    amount: 1200,
    dueDate: '2024-01-05',
    paidDate: '2024-01-04',
    status: 'paid',
    paymentMethod: 'Virement',
    receiptNumber: 'REC-2024-001',
    type: 'tuition'
  },
  {
    id: 'p2',
    studentId: 's2',
    amount: 1200,
    dueDate: '2024-02-05',
    status: 'overdue',
    type: 'tuition'
  },
  {
    id: 'p3',
    studentId: 's3',
    amount: 450,
    dueDate: '2024-03-10',
    status: 'pending',
    type: 'tuition'
  }
];

export const MOCK_CLASSES: SchoolClass[] = [
  { id: 'c1', name: 'CP-A', level: 'Primaire', teacherId: 't1', capacity: 25 },
  { id: 'c2', name: 'CE1-B', level: 'Primaire', teacherId: 't2', capacity: 22 }
];

export const MOCK_TEACHERS: Teacher[] = [
  { id: 't1', name: 'M. Morel', subject: 'Général', email: 'morel@school.com' },
  { id: 't2', name: 'Mme. Durand', subject: 'Mathématiques', email: 'durand@school.com' }
];
