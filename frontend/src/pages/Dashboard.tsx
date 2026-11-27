import React, { useEffect, useState, useCallback } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { ScanCard } from '../components/ScanCard';
import { RecentScans } from '../components/RecentScans';
import { AttendanceRecord, Reader } from '../types';
import { api } from '../services/api';
import { Radio } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { lastEvent } = useWebSocket();
  const [scans, setScans] = useState<AttendanceRecord[]>([]);
  const [readers, setReaders] = useState<Reader[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [todayAttendance, readersList] = await Promise.all([
        api.getTodayAttendance(),
        api.getReaders(),
      ]);
      setScans(todayAttendance);
      setReaders(readersList);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // When a new WebSocket scan event arrives, update the recent scans list dynamically
  useEffect(() => {
    if (lastEvent && lastEvent.success && lastEvent.student && lastEvent.attendance) {
      const newRecord: AttendanceRecord = {
        id: Date.now(),
        student_id: lastEvent.student.student_id,
        student_name: lastEvent.student.name,
        department: lastEvent.student.department,
        card_uid: lastEvent.card_uid || '',
        reader_id: lastEvent.reader_id || 'CLASSROOM_01',
        attendance_date: lastEvent.attendance.date,
        attendance_time: lastEvent.attendance.time,
        subject: lastEvent.attendance.subject,
        class_name: lastEvent.attendance.classroom,
        status: lastEvent.status || 'PRESENT',
      };
      setScans((prev) => [newRecord, ...prev]);
    }
  }, [lastEvent]);

  const activeReader = readers[0];

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Smart Student Card</h2>
          <p className="text-sm text-gray-500">Live Attendance Monitoring Station</p>
        </div>

        {/* Reader Status indicator */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-gray-200 shadow-sm text-xs font-semibold text-gray-700">
          <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
          <span>
            {activeReader ? `${activeReader.reader_id} • ONLINE` : 'CLASSROOM 01 • ONLINE'}
          </span>
        </div>
      </div>

      {/* Main Scan Area */}
      <ScanCard lastEvent={lastEvent} />

      {/* Recent Scans Table */}
      {isLoading ? (
        <div className="p-8 text-center text-sm text-gray-400">Loading recent scans...</div>
      ) : (
        <RecentScans scans={scans} />
      )}
    </div>
  );
};
