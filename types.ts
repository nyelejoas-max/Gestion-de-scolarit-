
export type UserRole = 'admin' | 'accountant' | 'teacher' | 'parent';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export type StudentStatus = 'active' | 'suspended' | 'graduated';

export interface Guardian {
  name: string;
  phone: string;
  email: string;
  relationship: string;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  className: string;
  enrollmentDate: string;
  photo: string;
  guardians: Guardian[];
  status: StudentStatus;
  academicNotes?: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: PaymentStatus;
  paymentMethod?: string;
  receiptNumber?: string;
  notes?: string;
  type: 'tuition' | 'registration' | 'canteen' | 'transport';
}

export type ReminderChannel = 'push' | 'sms' | 'email';
export type ReminderType = 'preemptive' | 'due' | 'reminder1' | 'reminder2' | 'final';

export interface Reminder {
  id: string;
  paymentId: string;
  studentId: string;
  type: ReminderType;
  sentDate: string;
  channel: ReminderChannel;
  status: 'sent' | 'failed' | 'scheduled';
  templateUsed: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  level: string;
  teacherId: string;
  capacity: number;
}

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  email: string;
}

export type View = 'dashboard' | 'students' | 'payments' | 'reminders' | 'classes' | 'deployment' | 'unauthorized';
