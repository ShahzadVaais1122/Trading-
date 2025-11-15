import React from 'react';
import { Trade } from '../types';
import TradeRow from './TradeRow';

interface TradeTableProps {
  trades: Trade[];
  requestSort: (key: keyof Trade) => void;
  sortConfig: { key: keyof Trade; direction: 'ascending' | 'descending' };
}

const headers: { label: string; key: keyof Trade | null; sortable: boolean }[] = [
    { label: 'Date', key: 'date', sortable: true },
    { label: 'Day', key: 'day', sortable: true },
    { label: 'Pair', key: 'pair', sortable: true },
    { label: 'Session', key: 'session', sortable: true },
    { label: 'Type', key: 'tradeType', sortable: true },
    { label: 'Entry', key: 'entry', sortable: true },
    { label: 'Exit', key: 'exit', sortable: true },
    { label: 'SL', key: 'stopLoss', sortable: true },
    { label: 'TP', key: 'takeProfit', sortable: true },
    { label: 'Result', key: 'result', sortable: true },
    { label: 'P/L', key: 'profit', sortable: true },
    { label: 'R/R', key: 'riskReward', sortable: true },
    { label: 'Notes', key: 'notes', sortable: false },
    { label: 'Method', key: 'method', sortable: false },
    { label: 'Actions', key: null, sortable: false }
];

const TradeTable: React.FC<TradeTableProps> = ({ trades, requestSort, sortConfig }) => {
  if (trades.length === 0) {
    return <div className="text-center p-8 text-gray-400">No trades found for the selected period.</div>;
  }
  
  const getSortIndicator = (key: keyof Trade) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? '▲' : '▼';
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-700">
        <thead className="bg-gray-800">
          <tr>
            {headers.map(header => (
                <th key={header.label} scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                   {header.sortable ? (
                     <button 
                       onClick={() => requestSort(header.key!)} 
                       className="flex items-center gap-1 hover:text-white focus:outline-none"
                     >
                       {header.label}
                       <span className="text-green-400 w-2">{getSortIndicator(header.key!)}</span>
                     </button>
                   ) : (
                     header.label
                   )}
                </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-gray-900 divide-y divide-gray-700">
          {trades.map(trade => (
            <TradeRow key={trade.id} trade={trade} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TradeTable;