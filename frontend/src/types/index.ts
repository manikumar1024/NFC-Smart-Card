export interface Student {
  id: number;
  student_id: string;
  name: string;
  department?: string;
  year?: number;
  section?: string;
  email?: string;
  phone?: string;
  hostel?: string;
  room?: string;
  bus_id?: string;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export type StudentCreate = Omit<Student, 'id' | 'status' | 'created_at' | 'updated_at'>;

export interface Card {
  id: number;
  card_uid: string;
  student_id?: number;
  student_code?: string;
  student_name?: string;
  card_type: string;
  status: 'active' | 'revoked';
  issued_at?: string;
  revoked_at?: string;
  created_at: string;
  updated_at: string;
}

export interface AttendanceRecord {
  id: number;
  student_id: string;
  student_name: string;
  department?: string;
  card_uid: string;
  reader_id: string;
  reader_location?: string;
  attendance_date: string;
  attendance_time: string;
  subject?: string;
  class_name?: string;
  status: string;
  created_at?: string;
}

export interface Reader {
  id: number;
  reader_id: string;
  name?: string;
  location?: string;
  type: string;
  subject?: string;
  status: string;
  last_seen?: string;
  created_at: string;
  api_key?: string; // only present upon creation
}

export interface ScanWebSocketEvent {
  type: 'attendance_scan';
  success: boolean;
  status?: 'PRESENT' | 'ALREADY_MARKED';
  error_code?: string;
  message?: string;
  student?: {
    student_id: string;
    name: string;
    department?: string;
    year?: number;
    section?: string;
  };
  attendance?: {
    date: string;
    time: string;
    subject?: string;
    classroom?: string;
  };
  card_uid?: string;
  reader_id?: string;
}
