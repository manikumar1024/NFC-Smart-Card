import React, { useState, useEffect } from 'react';
import { Student, ScanWebSocketEvent } from '../types';
import { CreditCard, Radio, CheckCircle2 } from 'lucide-react';

interface CardAssignProps {
  students: Student[];
  lastEvent: ScanWebSocketEvent | null;
  onAssignCard: (cardUid: string, studentId: string) => Promise<void>;
}

export const CardAssign: React.FC<CardAssignProps> = ({
  students,
  lastEvent,
  onAssignCard,
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [detectedUid, setDetectedUid] = useState<string>('');
  const [manualUid, setManualUid] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [assignSuccess, setAssignSuccess] = useState(false);

  // Auto-capture UID from real-time WebSocket scan events if student is selected
  useEffect(() => {
    if (lastEvent && lastEvent.card_uid) {
      setDetectedUid(lastEvent.card_uid);
      setAssignSuccess(false);
    }
  }, [lastEvent]);

  const activeStudents = students.filter((s) => s.status === 'active');
  const targetStudent = activeStudents.find((s) => s.student_id === selectedStudentId);

  const activeUid = detectedUid || manualUid;

  const handleAssign = async () => {
    if (!activeUid || !selectedStudentId) return;
    setIsSubmitting(true);
    try {
      await onAssignCard(activeUid, selectedStudentId);
      setAssignSuccess(true);
      setDetectedUid('');
      setManualUid('');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to assign card');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h3 className="text-lg font-bold text-gray-900">Assign NFC/RFID Card</h3>
        <p className="text-xs text-gray-500 mt-1">
          Link a physical card UID to a student record without writing data onto the card.
        </p>
      </div>

      {/* Step 1: Select Student */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">
          1. Select Student
        </label>
        <select
          value={selectedStudentId}
          onChange={(e) => {
            setSelectedStudentId(e.target.value);
            setAssignSuccess(false);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">-- Choose a student --</option>
          {activeStudents.map((s) => (
            <option key={s.student_id} value={s.student_id}>
              {s.student_id} — {s.name} ({s.department} Year {s.year})
            </option>
          ))}
        </select>
      </div>

      {/* Step 2: Waiting for Card Tap */}
      {selectedStudentId && (
        <div className="space-y-4">
          <label className="block text-xs font-semibold text-gray-700 uppercase">
            2. Tap Card on Hardware Reader
          </label>

          {activeUid ? (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CreditCard className="w-6 h-6 text-blue-600" />
                <div>
                  <span className="text-xs text-blue-700 font-semibold block uppercase">
                    Card Detected
                  </span>
                  <span className="font-mono text-base font-bold text-blue-950">
                    UID: {activeUid}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetectedUid('');
                  setManualUid('');
                }}
                className="text-xs text-gray-500 underline hover:text-gray-700"
              >
                Clear
              </button>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50">
              <Radio className="w-8 h-8 text-gray-400 mx-auto mb-2 animate-pulse" />
              <p className="text-sm font-semibold text-gray-700">Waiting for card...</p>
              <p className="text-xs text-gray-400 mt-1">Tap card on RC522 connected to ESP32</p>

              {/* Optional manual entry fallback for testing without physical card */}
              <div className="mt-4 pt-4 border-t border-gray-200 max-w-xs mx-auto">
                <span className="text-xs text-gray-400 block mb-1">Or enter card UID manually:</span>
                <input
                  type="text"
                  placeholder="e.g. A3 7F 21 9C"
                  value={manualUid}
                  onChange={(e) => setManualUid(e.target.value.toUpperCase())}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded text-xs text-center font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Confirmation Box */}
          {activeUid && targetStudent && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Student:</span>
                <span className="font-bold text-gray-900">
                  {targetStudent.name} ({targetStudent.student_id})
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Target Card UID:</span>
                <span className="font-mono text-gray-900">{activeUid}</span>
              </div>

              <button
                type="button"
                onClick={handleAssign}
                disabled={isSubmitting}
                className="w-full mt-2 py-2.5 px-4 bg-blue-600 text-white font-medium text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? 'Assigning Card...' : '[ASSIGN CARD]'}
              </button>
            </div>
          )}
        </div>
      )}

      {assignSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <div>
            <p className="text-sm font-bold text-emerald-900">Card Status: ACTIVE</p>
            <p className="text-xs text-emerald-700">Card mapping saved successfully in database.</p>
          </div>
        </div>
      )}
    </div>
  );
};
