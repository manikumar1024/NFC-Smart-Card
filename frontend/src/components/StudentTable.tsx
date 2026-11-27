import React from 'react';
import { Student } from '../types';
import { StatusBadge } from './StatusBadge';
import { Edit2, UserX } from 'lucide-react';

interface StudentTableProps {
  students: Student[];
  onEdit: (student: Student) => void;
  onDeactivate: (studentId: string) => void;
}

export const StudentTable: React.FC<StudentTableProps> = ({ students, onEdit, onDeactivate }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 font-medium text-xs border-b border-gray-200">
            <tr>
              <th className="px-6 py-3">Student ID</th>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Dept</th>
              <th className="px-6 py-3">Year / Sec</th>
              <th className="px-6 py-3">Contact</th>
              <th className="px-6 py-3">Hostel</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                  No students found.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3 font-mono font-medium text-gray-900">{student.student_id}</td>
                  <td className="px-6 py-3 font-medium text-gray-900">{student.name}</td>
                  <td className="px-6 py-3 text-gray-600">{student.department || '-'}</td>
                  <td className="px-6 py-3 text-gray-600">
                    Year {student.year || '-'} • {student.section || '-'}
                  </td>
                  <td className="px-6 py-3 text-xs text-gray-500">
                    <div>{student.email || '-'}</div>
                    <div className="font-mono">{student.phone || ''}</div>
                  </td>
                  <td className="px-6 py-3 text-xs text-gray-500">
                    {student.hostel ? `${student.hostel} (${student.room || ''})` : '-'}
                  </td>
                  <td className="px-6 py-3">
                    <StatusBadge status={student.status} />
                  </td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(student)}
                        className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Edit Student"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {student.status === 'active' && (
                        <button
                          onClick={() => onDeactivate(student.student_id)}
                          className="p-1 text-gray-400 hover:text-rose-600 transition-colors"
                          title="Deactivate Student"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
