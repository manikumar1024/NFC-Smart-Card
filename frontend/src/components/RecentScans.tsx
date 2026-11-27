import React from 'react';
import { AttendanceRecord } from '../types';
import { StatusBadge } from './StatusBadge';

interface RecentScansProps {
  scans: AttendanceRecord[];
}

export const RecentScans: React.FC<RecentScansProps> = ({ scans }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">Recent Scans</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 font-medium text-xs border-b border-gray-200">
            <tr>
              <th className="px-6 py-3">Time</th>
              <th className="px-6 py-3">Student</th>
              <th className="px-6 py-3">Student ID</th>
              <th className="px-6 py-3">Card UID</th>
              <th className="px-6 py-3">Reader</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {scans.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                  No attendance scans recorded today yet.
                </td>
              </tr>
            ) : (
              scans.slice(0, 10).map((scan) => (
                <tr key={scan.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3 font-mono text-gray-600">{scan.attendance_time}</td>
                  <td className="px-6 py-3 font-medium text-gray-900">{scan.student_name}</td>
                  <td className="px-6 py-3 font-mono text-gray-600">{scan.student_id}</td>
                  <td className="px-6 py-3 font-mono text-gray-500">{scan.card_uid}</td>
                  <td className="px-6 py-3 text-gray-600">{scan.reader_id}</td>
                  <td className="px-6 py-3">
                    <StatusBadge status={scan.status} />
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
