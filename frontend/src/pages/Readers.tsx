import React, { useEffect, useState, useCallback } from 'react';
import { Reader } from '../types';
import { api } from '../services/api';
import { ReaderTable } from '../components/ReaderTable';

export const ReadersPage: React.FC = () => {
  const [readers, setReaders] = useState<Reader[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadReaders = useCallback(async () => {
    try {
      const data = await api.getReaders();
      setReaders(data);
    } catch (err) {
      console.error('Failed to load readers:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReaders();
  }, [loadReaders]);

  const handleCreateReader = async (data: {
    reader_id: string;
    name?: string;
    location?: string;
    subject?: string;
  }) => {
    const created = await api.createReader(data);
    await loadReaders();
    return created;
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Hardware Readers</h2>
        <p className="text-sm text-gray-500">Manage ESP32 reader devices and credentials</p>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-sm text-gray-400">Loading reader directory...</div>
      ) : (
        <ReaderTable readers={readers} onCreateReader={handleCreateReader} />
      )}
    </div>
  );
};
