import React from 'react';
import StatCard from './StatCard';

interface SummaryProps {
  stats: {
    wins: number;
    losses: number;
    breakevens: number;
    totalProfit: number;
    winRate: number;
    highRRTrades: number;
  };
}

const Summary: React.FC<SummaryProps> = ({ stats }) => {
  return (
    <div>
        <h2 className="text-xl font-semibold text-white mb-4">Performance Summary</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
            <StatCard label="Total Wins" value={stats.wins.toString()} color="text-green-500" />
            <StatCard label="Total Losses" value={stats.losses.toString()} color="text-red-500" />
            <StatCard label="Breakeven" value={stats.breakevens.toString()} color="text-yellow-500" />
            <StatCard 
                label="Net P/L" 
                value={`$${stats.totalProfit.toFixed(2)}`} 
                color={stats.totalProfit >= 0 ? 'text-green-500' : 'text-red-500'} 
            />
            <StatCard label="Win Rate" value={`${stats.winRate.toFixed(1)}%`} color="text-blue-400" />
            <StatCard label="High R/R Trades (≥3)" value={stats.highRRTrades.toString()} color="text-purple-400" />
        </div>
    </div>
  );
};

export default Summary;