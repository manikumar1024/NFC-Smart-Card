import React from 'react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status.toUpperCase();

  let colorClasses = 'bg-gray-100 text-gray-800 border-gray-200';
  if (normalized === 'PRESENT' || normalized === 'ACTIVE' || normalized === 'ONLINE') {
    colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (normalized === 'ALREADY_MARKED') {
    colorClasses = 'bg-amber-50 text-amber-700 border-amber-200';
  } else if (normalized === 'INACTIVE' || normalized === 'REVOKED' || normalized === 'OFFLINE') {
    colorClasses = 'bg-rose-50 text-rose-700 border-rose-200';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClasses}`}
    >
      {status}
    </span>
  );
};
