import React, { useEffect, useState, useCallback } from 'react';
import { Student, StudentCreate } from '../types';
import { api } from '../services/api';
import { StudentTable } from '../components/StudentTable';
import { StudentForm } from '../components/StudentForm';
import { Plus, Search } from 'lucide-react';

export const StudentsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const loadStudents = useCallback(async () => {
    try {
      const data = await api.getStudents(searchTerm ? { search: searchTerm } : undefined);
      setStudents(data);
    } catch (err) {
      console.error('Failed to load students:', err);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleCreateStudent = async (data: StudentCreate) => {
    try {
      await api.createStudent(data);
      setShowForm(false);
      loadStudents();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create student');
    }
  };

  const handleUpdateStudent = async (data: StudentCreate) => {
    if (!editingStudent) return;
    try {
      await api.updateStudent(editingStudent.student_id, data);
      setEditingStudent(null);
      loadStudents();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update student');
    }
  };

  const handleDeactivate = async (studentId: string) => {
    if (!confirm(`Are you sure you want to deactivate student ${studentId}?`)) return;
    try {
      await api.deleteStudent(studentId);
      loadStudents();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to deactivate student');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Student Management</h2>
          <p className="text-sm text-gray-500">Register, edit, and deactivate student records</p>
        </div>

        <button
          onClick={() => {
            setEditingStudent(null);
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Student
        </button>
      </div>

      {showForm && (
        <StudentForm
          onSubmit={handleCreateStudent}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingStudent && (
        <StudentForm
          initialData={editingStudent}
          onSubmit={handleUpdateStudent}
          onCancel={() => setEditingStudent(null)}
        />
      )}

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
        <input
          type="text"
          placeholder="Search by student name or ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="p-8 text-center text-sm text-gray-400">Loading student directory...</div>
      ) : (
        <StudentTable
          students={students}
          onEdit={(s) => {
            setShowForm(false);
            setEditingStudent(s);
          }}
          onDeactivate={handleDeactivate}
        />
      )}
    </div>
  );
};
