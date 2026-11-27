import React, { useEffect, useState, useCallback } from 'react';
import { Card, Student } from '../types';
import { api } from '../services/api';
import { useWebSocket } from '../hooks/useWebSocket';
import { CardAssign } from '../components/CardAssign';
import { StatusBadge } from '../components/StatusBadge';

export const CardsPage: React.FC = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { lastEvent } = useWebSocket();

  const loadData = useCallback(async () => {
    try {
      const [cardsData, studentsData] = await Promise.all([
        api.getCards(),
        api.getStudents(),
      ]);
      setCards(cardsData);
      setStudents(studentsData);
    } catch (err) {
      console.error('Failed to load cards/students data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAssignCard = async (cardUid: string, studentId: string) => {
    await api.registerCard(cardUid, studentId);
    await loadData();
  };

  const handleRevokeCard = async (cardUid: string) => {
    if (!confirm(`Are you sure you want to revoke card UID: ${cardUid}?`)) return;
    try {
      await api.revokeCard(cardUid);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to revoke card');
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">NFC / RFID Cards</h2>
        <p className="text-sm text-gray-500">Register new cards and manage active assignments</p>
      </div>

      {/* Card Registration Flow Component */}
      <CardAssign
        students={students}
        lastEvent={lastEvent}
        onAssignCard={handleAssignCard}
      />

      {/* Card Inventory Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-base font-semibold text-gray-900">Registered Cards Directory</h3>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-sm text-gray-400">Loading cards...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 font-medium text-xs border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3">Card UID</th>
                  <th className="px-6 py-3">Assigned Student</th>
                  <th className="px-6 py-3">Student ID</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Issued Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {cards.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                      No registered cards found.
                    </td>
                  </tr>
                ) : (
                  cards.map((card) => (
                    <tr key={card.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 font-mono font-bold text-gray-900">{card.card_uid}</td>
                      <td className="px-6 py-3 font-medium text-gray-900">
                        {card.student_name || '-'}
                      </td>
                      <td className="px-6 py-3 font-mono text-gray-600">
                        {card.student_code || '-'}
                      </td>
                      <td className="px-6 py-3 text-gray-600 capitalize">{card.card_type}</td>
                      <td className="px-6 py-3 text-xs font-mono text-gray-500">
                        {card.issued_at ? new Date(card.issued_at).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-6 py-3">
                        <StatusBadge status={card.status} />
                      </td>
                      <td className="px-6 py-3 text-right">
                        {card.status === 'active' && (
                          <button
                            onClick={() => handleRevokeCard(card.card_uid)}
                            className="text-xs text-rose-600 hover:text-rose-800 font-semibold underline"
                          >
                            Revoke Card
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
