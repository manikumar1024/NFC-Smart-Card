import React, { useEffect, useState, useCallback } from 'react';
import { AttendanceRecord } from '../types';
import { api } from '../services/api';
import { AttendanceTable } from '../components/AttendanceTable';

export const AttendancePage: React.FC = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split('T')[0],
    department: '',
    year: '',
    section: '',
    subject: '',
    reader: '',
  });

  const loadAttendance = useCallback(async () => {
    setIsLoading(true);
    try {
      const activeFilters: Record<string, string> = {};
      if (filters.date) activeFilters.date = filters.date;
      if (filters.department) activeFilters.department = filters.department;
      if (filters.year) activeFilters.year = filters.year;
      if (filters.section) activeFilters.section = filters.section;
      if (filters.subject) activeFilters.subject = filters.subject;
      if (filters.reader) activeFilters.reader_id = filters.reader;

      const data = await api.getAttendance(activeFilters);
      setRecords(data);
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      date: new Date().toISOString().split('T')[0],
      department: '',
      year: '',
      section: '',
      subject: '',
      reader: '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Attendance Logs</h2>
        <p className="text-sm text-gray-500">Filter, review, and export attendance records</p>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-sm text-gray-400">Loading attendance records...</div>
      ) : (
        <AttendanceTable
          records={records}
          filters={filters}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
        />
      )}
    </div>
  );
};
