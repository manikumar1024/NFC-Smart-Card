import React, { useState } from 'react';

export const SettingsPage: React.FC = () => {
  const [adminKey, setAdminKey] = useState(
    localStorage.getItem('admin_key') || 'admin-secret-key-change-me'
  );
  const [duplicateWindow, setDuplicateWindow] = useState('60');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('admin_key', adminKey);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">System Settings</h2>
        <p className="text-sm text-gray-500">Configure global parameters and security keys</p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-gray-200 rounded-lg p-6 space-y-6 shadow-sm">
        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
            Admin API Key
          </label>
          <input
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Used to authenticate administrative management actions (Student/Card/Reader creation).
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
            Duplicate Attendance Prevention Window (Seconds)
          </label>
          <input
            type="number"
            value={duplicateWindow}
            onChange={(e) => setDuplicateWindow(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Multiple card taps from the same student within this timeframe will return ALREADY_MARKED.
          </p>
        </div>

        {savedSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-md">
            Settings saved successfully!
          </div>
        )}

        <div className="pt-4 border-t border-gray-200 flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition-colors"
          >
            Save Configuration
          </button>
        </div>
      </form>

      {/* System Information card */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-3 shadow-sm">
        <h3 className="text-sm font-bold text-gray-900 uppercase">System Information</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <span className="text-gray-500">Frontend Stack:</span>
          <span className="font-semibold text-gray-900">React 18 + Vite + TypeScript</span>

          <span className="text-gray-500">Backend Stack:</span>
          <span className="font-semibold text-gray-900">FastAPI + SQLAlchemy 2.x</span>

          <span className="text-gray-500">Database Engine:</span>
          <span className="font-semibold text-gray-900">PostgreSQL</span>

          <span className="text-gray-500">Hardware Interface:</span>
          <span className="font-semibold text-gray-900">ESP32 + RC522 RFID + SSD1306 OLED</span>

          <span className="text-gray-500">Real-Time Protocol:</span>
          <span className="font-semibold text-gray-900">WebSocket broadcast (/ws/scans)</span>
        </div>
      </div>
    </div>
  );
};
