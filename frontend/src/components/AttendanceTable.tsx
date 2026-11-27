import React from 'react';
import { AttendanceRecord } from '../types';
import { StatusBadge } from './StatusBadge';
import { Download } from 'lucide-react';

interface AttendanceTableProps {
  records: AttendanceRecord[];
  filters: {
    date: string;
    department: string;
    year: string;
    section: string;
    subject: string;
    reader: string;
  };
  onFilterChange: (name: string, value: string) => void;
  onResetFilters: () => void;
}

export const AttendanceTable: React.FC<AttendanceTableProps> = ({
  records,
  filters,
  onFilterChange,
  onResetFilters,
}) => {
  const exportToCsv = () => {
    if (records.length === 0) return;
    const headers = [
      'Student ID',
      'Name',
      'Department',
      'Date',
      'Time',
      'Subject',
      'Reader',
      'Status',
    ];
    const rows = records.map((r) => [
      r.student_id,
      `"${r.student_name}"`,
      r.department || '',
      r.attendance_date,
      r.attendance_time,
      `"${r.subject || ''}"`,
      r.reader_id,
      r.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `attendance_${filters.date || 'export'}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Filters Bar */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={filters.date}
            onChange={(e) => onFilterChange('date', e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
          />

          <select
            value={filters.department}
            onChange={(e) => onFilterChange('department', e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Depts</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="ME">ME</option>
            <option value="CE">CE</option>
          </select>

          <select
            value={filters.year}
            onChange={(e) => onFilterChange('year', e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Years</option>
            <option value="1">Year 1</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
          </select>

          <input
            type="text"
            placeholder="Section (e.g. A)"
            value={filters.section}
            onChange={(e) => onFilterChange('section', e.target.value)}
            className="w-24 px-3 py-1.5 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
          />

          <button
            onClick={onResetFilters}
            className="text-xs text-gray-500 hover:text-gray-900 underline"
          >
            Reset
          </button>
        </div>

        <button
          onClick={exportToCsv}
          disabled={records.length === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-md transition-colors disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      {/* Attendance Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 font-medium text-xs border-b border-gray-200">
              <tr>
                <th className="px-6 py-3">Student ID</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Department</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Time</th>
                <th className="px-6 py-3">Subject</th>
                <th className="px-6 py-3">Reader</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                    No attendance records found matching filters.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-mono font-medium text-gray-900">{r.student_id}</td>
                    <td className="px-6 py-3 font-medium text-gray-900">{r.student_name}</td>
                    <td className="px-6 py-3 text-gray-600">{r.department || '-'}</td>
                    <td className="px-6 py-3 font-mono text-gray-600">{r.attendance_date}</td>
                    <td className="px-6 py-3 font-mono text-gray-600">{r.attendance_time}</td>
                    <td className="px-6 py-3 text-gray-600">{r.subject || '-'}</td>
                    <td className="px-6 py-3 text-gray-600">{r.reader_id}</td>
                    <td className="px-6 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
