import { Student, StudentCreate, Card, AttendanceRecord, Reader } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
const ADMIN_KEY = localStorage.getItem('admin_key') || 'admin-secret-key-change-me';

async function fetchJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (!headers.has('X-Admin-Key')) {
    headers.set('X-Admin-Key', ADMIN_KEY);
  }

  const res = await fetch(`${API_BASE}${url}`, { ...options, headers });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(errorData.detail || 'API Request failed');
  }
  return res.json();
}

export const api = {
  // Students
  getStudents: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return fetchJson<Student[]>(`/students${query}`);
  },
  getStudent: (studentId: string) => fetchJson<Student>(`/students/${studentId}`),
  createStudent: (data: StudentCreate) =>
    fetchJson<Student>('/students', { method: 'POST', body: JSON.stringify(data) }),
  updateStudent: (studentId: string, data: Partial<StudentCreate>) =>
    fetchJson<Student>(`/students/${studentId}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStudent: (studentId: string) =>
    fetchJson<Student>(`/students/${studentId}`, { method: 'DELETE' }),

  // Cards
  getCards: () => fetchJson<Card[]>('/cards'),
  registerCard: (card_uid: string, student_id: string, card_type = 'student') =>
    fetchJson<Card>('/cards/register', {
      method: 'POST',
      body: JSON.stringify({ card_uid, student_id, card_type }),
    }),
  revokeCard: (card_uid: string) =>
    fetchJson<Card>(`/cards/${encodeURIComponent(card_uid)}/revoke`, { method: 'POST' }),

  // Attendance
  getAttendance: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return fetchJson<AttendanceRecord[]>(`/attendance${query}`);
  },
  getTodayAttendance: () => fetchJson<AttendanceRecord[]>('/attendance/today'),

  // Readers
  getReaders: () => fetchJson<Reader[]>('/readers'),
  createReader: (data: { reader_id: string; name?: string; location?: string; subject?: string }) =>
    fetchJson<Reader>('/readers', { method: 'POST', body: JSON.stringify(data) }),
};
