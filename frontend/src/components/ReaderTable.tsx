import React, { useState } from 'react';
import { Reader } from '../types';
import { StatusBadge } from './StatusBadge';
import { Key, Plus } from 'lucide-react';

interface ReaderTableProps {
  readers: Reader[];
  onCreateReader: (data: { reader_id: string; name?: string; location?: string; subject?: string }) => Promise<Reader>;
}

export const ReaderTable: React.FC<ReaderTableProps> = ({ readers, onCreateReader }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newApiKey, setNewApiKey] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    reader_id: '',
    name: '',
    location: '',
    subject: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await onCreateReader(formData);
      if (created.api_key) {
        setNewApiKey(created.api_key);
      } else {
        setShowAddModal(false);
      }
      setFormData({ reader_id: '', name: '', location: '', subject: '' });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create reader');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">Hardware Readers</h3>
        <button
          onClick={() => {
            setNewApiKey(null);
            setShowAddModal(true);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Reader
        </button>
      </div>

      {showAddModal && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          {newApiKey ? (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-md p-4">
                <h4 className="text-sm font-bold text-emerald-900 flex items-center gap-2">
                  <Key className="w-4 h-4 text-emerald-600" /> Reader Registered Successfully!
                </h4>
                <p className="text-xs text-emerald-700 mt-1">
                  Save this API Key! You will need to program this into the ESP32 code.
                </p>
                <div className="mt-3 bg-white p-2.5 rounded border border-emerald-200 font-mono text-xs font-bold text-emerald-950 break-all select-all">
                  {newApiKey}
                </div>
              </div>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setNewApiKey(null);
                }}
                className="px-4 py-2 bg-gray-900 text-white text-xs font-medium rounded-md hover:bg-gray-800"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h4 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">
                Register New ESP32 Reader
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Reader ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CLASSROOM_01"
                    value={formData.reader_id}
                    onChange={(e) => setFormData({ ...formData, reader_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Classroom Attendance Reader"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Block A - Room 302"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Subject / Class
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Artificial Intelligence"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-xs text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  Register Reader
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 font-medium text-xs border-b border-gray-200">
              <tr>
                <th className="px-6 py-3">Reader ID</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Location</th>
                <th className="px-6 py-3">Assigned Subject</th>
                <th className="px-6 py-3">Last Active</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {readers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    No readers registered yet.
                  </td>
                </tr>
              ) : (
                readers.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-mono font-medium text-gray-900">{r.reader_id}</td>
                    <td className="px-6 py-3 font-medium text-gray-900">{r.name || '-'}</td>
                    <td className="px-6 py-3 text-gray-600">{r.location || '-'}</td>
                    <td className="px-6 py-3 text-gray-600">{r.subject || '-'}</td>
                    <td className="px-6 py-3 text-xs font-mono text-gray-500">
                      {r.last_seen ? new Date(r.last_seen).toLocaleString() : 'Never'}
                    </td>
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
