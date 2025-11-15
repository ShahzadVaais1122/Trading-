import React from 'react';

interface StatCardProps {
    label: string;
    value: string;
    color: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, color }) => (
  <div className={`bg-gray-800 p-6 rounded-lg shadow-lg text-center`}>
    <p className="text-sm text-gray-400 uppercase">{label}</p>
    <p className={`text-3xl font-bold ${color}`}>{value}</p>
  </div>
);

export default StatCard;
