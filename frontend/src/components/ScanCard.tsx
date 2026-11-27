import React from 'react';
import { ScanWebSocketEvent } from '../types';
import { CheckCircle2, AlertCircle, Radio, CreditCard, User, Clock } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

interface ScanCardProps {
  lastEvent: ScanWebSocketEvent | null;
}

export const ScanCard: React.FC<ScanCardProps> = ({ lastEvent }) => {
  if (!lastEvent) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-10 text-center shadow-sm">
        <div className="mx-auto w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
          <CreditCard className="w-8 h-8 text-blue-600 animate-pulse" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 tracking-tight">READY FOR CARD</h2>
        <p className="text-sm text-gray-500 mt-1">Tap your student card on the RC522 reader</p>
        <div className="mt-6 inline-flex items-center gap-2 text-xs text-gray-400 bg-gray-50 px-3 py-1.5 rounded-md border border-gray-100">
          <Radio className="w-3.5 h-3.5 text-gray-400" />
          Listening for scan events...
        </div>
      </div>
    );
  }

  const { success, status, student, attendance, card_uid, reader_id, error_code, message } = lastEvent;

  if (success && student) {
    const isDuplicate = status === 'ALREADY_MARKED';
    return (
      <div className={`bg-white border rounded-lg p-6 shadow-sm ${isDuplicate ? 'border-amber-200 bg-amber-50/20' : 'border-emerald-200 bg-emerald-50/20'}`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <CheckCircle2 className={`w-8 h-8 ${isDuplicate ? 'text-amber-600' : 'text-emerald-600'}`} />
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isDuplicate ? 'ALREADY MARKED' : '✓ ATTENDANCE MARKED'}
              </h2>
              <p className="text-xs text-gray-500">Scan verified by server</p>
            </div>
          </div>
          <StatusBadge status={status || 'PRESENT'} />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Student details */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-gray-400 text-xs font-semibold uppercase tracking-wider">
              <User className="w-3.5 h-3.5" /> Student Details
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{student.name}</p>
              <p className="text-sm font-mono text-gray-600">{student.student_id}</p>
            </div>
            <p className="text-xs font-medium text-gray-600 bg-gray-100 px-2.5 py-1 rounded inline-block">
              {student.department || 'N/A'} • Year {student.year || '-'} • Section {student.section || '-'}
            </p>
          </div>

          {/* Scan meta */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-gray-400 text-xs font-semibold uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5" /> Scan Context
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs text-gray-400 block">Time</span>
                <span className="font-semibold text-gray-900">{attendance?.time}</span>
              </div>
              <div>
                <span className="text-xs text-gray-400 block">Card UID</span>
                <span className="font-mono text-gray-900">{card_uid || 'N/A'}</span>
              </div>
              <div>
                <span className="text-xs text-gray-400 block">Reader</span>
                <span className="font-medium text-gray-900">{reader_id || 'N/A'}</span>
              </div>
              <div>
                <span className="text-xs text-gray-400 block">Location</span>
                <span className="text-gray-900">{attendance?.classroom || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error case
  return (
    <div className="bg-white border border-rose-200 bg-rose-50/20 rounded-lg p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <AlertCircle className="w-8 h-8 text-rose-600" />
        <div>
          <h2 className="text-lg font-bold text-rose-900">CARD SCAN REJECTED</h2>
          <p className="text-sm text-rose-700 font-medium">{message || error_code}</p>
        </div>
      </div>
      {card_uid && (
        <div className="mt-4 pt-4 border-t border-rose-100 flex items-center gap-4 text-xs font-mono text-gray-600">
          <span>Card UID: {card_uid}</span>
          <span>Error Code: {error_code}</span>
        </div>
      )}
    </div>
  );
};
