import React, { useState, useMemo, useEffect } from 'react';
import { useTradesStore } from '../store';
import Summary from './Summary';
import NewTradeForm from './NewTradeForm';
import TradeTable from './TradeTable';
import DateRangeFilter from './DateRangeFilter';
import AiAnalysisModal from './AiAnalysisModal';
import { Trade, TradeType } from '../types';
import AccountSummary from './AccountSummary';
import SupabaseSchemaNotice from './SupabaseSchemaNotice';
import { PAIR_OPTIONS, RESULT_OPTIONS } from '../constants';

const Spinner = () => (
    <svg className="animate-spin h-8 w-8 text-white mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const JournalView: React.FC = () => {
  const trades = useTradesStore((state) => state.trades);
  const fetchTrades = useTradesStore((state) => state.fetchTrades);
  const loading = useTradesStore((state) => state.loading);
  const error = useTradesStore((state) => state.error);
  
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [pairFilter, setPairFilter] = useState('');
  const [resultFilter, setResultFilter] = useState('');
  const [tradeTypeFilter, setTradeTypeFilter] = useState<TradeType | ''>('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Trade; direction: 'ascending' | 'descending' }>({ key: 'date', direction: 'descending' });

  useEffect(() => {
    fetchTrades();
  }, [fetchTrades]);

  const requestSort = (key: keyof Trade) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const processedTrades = useMemo(() => {
    // Filter trades first
    let filtered = trades.filter(trade => {
      const tradeDate = new Date(trade.date);
      const startDate = dateRange.start ? new Date(dateRange.start) : null;
      const endDate = dateRange.end ? new Date(new Date(dateRange.end).setDate(new Date(dateRange.end).getDate() + 1)) : null;
      if (startDate && tradeDate < startDate) return false;
      if (endDate && tradeDate >= endDate) return false;
      if (pairFilter && trade.pair !== pairFilter) return false;
      if (resultFilter && trade.result !== resultFilter) return false;
      if (tradeTypeFilter && trade.tradeType !== tradeTypeFilter) return false;
      return true;
    });

    // Then sort the filtered trades
    if (sortConfig.key) {
        filtered.sort((a, b) => {
            const valA = a[sortConfig.key];
            const valB = b[sortConfig.key];
            
            if (valA === null || valA === undefined) return 1;
            if (valB === null || valB === undefined) return -1;
            
            if (typeof valA === 'number' && typeof valB === 'number') {
                return sortConfig.direction === 'ascending' ? valA - valB : valB - valA;
            }
            
            if (String(valA) < String(valB)) {
                return sortConfig.direction === 'ascending' ? -1 : 1;
            }
            if (String(valA) > String(valB)) {
                return sortConfig.direction === 'ascending' ? 1 : -1;
            }
            return 0;
        });
    }

    return filtered;
  }, [trades, dateRange, pairFilter, resultFilter, tradeTypeFilter, sortConfig]);

  const stats = useMemo(() => {
    const wins = processedTrades.filter(t => t.result === 'Win').length;
    const losses = processedTrades.filter(t => t.result === 'Loss').length;
    const breakevens = processedTrades.filter(t => t.result === 'Breakeven').length;
    const totalProfit = processedTrades.reduce((acc, t) => acc + t.profit, 0);
    const totalTrades = wins + losses;
    const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
    const highRRTrades = processedTrades.filter(t => t.riskReward >= 3).length;
    return { wins, losses, breakevens, totalProfit, winRate, highRRTrades };
  }, [processedTrades]);

  const isSchemaError = error && (error.includes("relation \"public.trades\" does not exist") || error.includes("Could not find the table 'public.trades'"));

  const getButtonClass = (isActive: boolean) => {
      return `px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-green-500 ${isActive ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`;
  };

  return (
    <div className="space-y-8">
      <AccountSummary />
      <Summary stats={stats} />
      <NewTradeForm />

      <div className="bg-gray-800 rounded-lg shadow-lg">
        <div className="p-4 flex justify-between items-center border-b border-gray-700">
            <h2 className="text-xl font-semibold text-white">Trade History</h2>
            <button 
              onClick={() => setIsAiModalOpen(true)}
              disabled={processedTrades.length === 0}
              className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-md hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500"
            >
              Get AI Analysis
            </button>
        </div>
        <div className="p-4 flex flex-col sm:flex-row flex-wrap items-center gap-4">
            <h3 className="text-lg font-semibold text-green-400 mr-4">Filters</h3>
            <DateRangeFilter dateRange={dateRange} onDateChange={setDateRange} />
            <div className="flex items-center gap-2">
                <label htmlFor="pairFilter" className="text-sm font-medium text-gray-300">Pair:</label>
                <select
                    id="pairFilter"
                    name="pairFilter"
                    value={pairFilter}
                    onChange={(e) => setPairFilter(e.target.value)}
                    className="bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
                >
                    <option value="">All Pairs</option>
                    {PAIR_OPTIONS.map(pair => (
                        <option key={pair} value={pair}>{pair}</option>
                    ))}
                </select>
            </div>
            <div className="flex items-center gap-2">
                <label htmlFor="resultFilter" className="text-sm font-medium text-gray-300">Result:</label>
                <select
                    id="resultFilter"
                    name="resultFilter"
                    value={resultFilter}
                    onChange={(e) => setResultFilter(e.target.value)}
                    className="bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
                >
                    <option value="">All Results</option>
                    {RESULT_OPTIONS.map(result => (
                        <option key={result} value={result}>{result}</option>
                    ))}
                </select>
            </div>
             <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-300">Type:</span>
                <div className="flex rounded-md" role="group">
                    <button
                        type="button"
                        onClick={() => setTradeTypeFilter('')}
                        className={`${getButtonClass(!tradeTypeFilter)} rounded-l-md`}
                    >
                        All
                    </button>
                    <button
                        type="button"
                        onClick={() => setTradeTypeFilter(TradeType.Buy)}
                        className={`${getButtonClass(tradeTypeFilter === TradeType.Buy)} -ml-px`}
                    >
                        Buy
                    </button>
                    <button
                        type="button"
                        onClick={() => setTradeTypeFilter(TradeType.Sell)}
                        className={`${getButtonClass(tradeTypeFilter === TradeType.Sell)} rounded-r-md -ml-px`}
                    >
                        Sell
                    </button>
                </div>
            </div>
        </div>
        {loading ? (
            <div className="text-center p-8"><Spinner /></div>
        ) : isSchemaError ? (
            <SupabaseSchemaNotice />
        ) : error ? (
            <div className="text-center p-8 text-red-400">Error fetching trades: {error}</div>
        ) : (
            <TradeTable 
              trades={processedTrades} 
              requestSort={requestSort}
              sortConfig={sortConfig}
            />
        )}
      </div>

      <AiAnalysisModal 
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        trades={processedTrades as Trade[]}
      />
    </div>
  );
};

export default JournalView;