import React from 'react';

interface AgentStatusBadgeProps {
  status: 'active' | 'inactive';
  className?: string;
}

const statusStyles: Record<'active' | 'inactive', string> = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
};

const AgentStatusBadge: React.FC<AgentStatusBadgeProps> = ({ status, className = '' }) => {
  return (
    <span
      className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full capitalize ${statusStyles[status]} ${className}`}
    >
      {status}
    </span>
  );
};

export default AgentStatusBadge;