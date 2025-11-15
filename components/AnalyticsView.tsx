import React, { useMemo } from 'react';
import { useTradesStore } from '../store';
import StatCard from './StatCard';
import { Result, TradeType } from '../types';

// A reusable circular chart component to represent data in an "oval" shape.
const OvalChart = ({ percentage, label, value, color }) => {
    const size = 120;
    const strokeWidth = 12;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    // Calculate the stroke offset to represent the percentage
    const offset = circumference - (percentage / 100) * circumference;
  
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="transform -rotate-90">
            {/* Background circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
              className="text-gray-700"
              fill="transparent"
              stroke="currentColor"
            />
            {/* Foreground progress circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
              className={color}
              fill="transparent"
              stroke="currentColor"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
            />
          </svg>
          {/* Percentage text in the center */}
          <span className="absolute text-xl font-bold text-white">
            {percentage.toFixed(1)}%
          </span>
        </div>
        <div>
          <p className="text-base font-medium text-gray-300">{label}</p>
          <p className="text-sm text-gray-400">({value} trades)</p>
        </div>
      </div>
    );
};


const AnalyticsView: React.FC = () => {
    const trades = useTradesStore(state => state.trades);

    const stats = useMemo(() => {
        const totalTrades = trades.length;
        if (totalTrades === 0) return null;

        const wins = trades.filter(t => t.result === Result.Win).length;
        const losses = trades.filter(t => t.result === Result.Loss).length;
        const breakevens = trades.filter(t => t.result === Result.Breakeven).length;
        const buys = trades.filter(t => t.tradeType === TradeType.Buy).length;
        const sells = trades.filter(t => t.tradeType === TradeType.Sell).length;
        
        const totalDecidedTrades = wins + losses;
        const winRate = totalDecidedTrades > 0 ? (wins / totalDecidedTrades) * 100 : 0;
        
        // Percentages for graphs
        const winPercentage = totalDecidedTrades > 0 ? (wins / totalDecidedTrades) * 100 : 0;
        const lossPercentage = totalDecidedTrades > 0 ? (losses / totalDecidedTrades) * 100 : 0;
        
        const buyPercentage = totalTrades > 0 ? (buys / totalTrades) * 100 : 0;
        const sellPercentage = totalTrades > 0 ? (sells / totalTrades) * 100 : 0;


        return { totalTrades, wins, losses, breakevens, buys, sells, winRate, winPercentage, lossPercentage, buyPercentage, sellPercentage };
    }, [trades]);

    if (!stats) {
        return (
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg text-center max-w-2xl mx-auto">
                <h2 className="text-2xl font-bold text-white mb-4">Trade Analytics</h2>
                <p className="text-gray-400">No trades logged yet. Add some trades in the Journal to see your analytics.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-white">Trade Analytics</h2>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                <StatCard label="Total Trades" value={stats.totalTrades.toString()} color="text-blue-400" />
                <StatCard label="Win Rate" value={`${stats.winRate.toFixed(1)}%`} color="text-purple-400" />
                <StatCard label="Total Wins" value={stats.wins.toString()} color="text-green-500" />
                <StatCard label="Total Losses" value={stats.losses.toString()} color="text-red-500" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Profit/Loss Breakdown */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-semibold text-white mb-2">Trade Results Breakdown</h3>
                    <p className="text-sm text-gray-400 mb-6">Compares winning vs. losing trades.</p>
                    <div className="flex flex-col sm:flex-row justify-around items-center gap-8 pt-4">
                        <OvalChart
                            label="Wins"
                            value={stats.wins}
                            percentage={stats.winPercentage}
                            color="text-green-500"
                        />
                         <OvalChart
                            label="Losses"
                            value={stats.losses}
                            percentage={stats.lossPercentage}
                            color="text-red-500"
                        />
                    </div>
                     {stats.breakevens > 0 && (
                        <p className="text-center text-sm text-gray-500 pt-8">
                            You also have {stats.breakevens} breakeven trade{stats.breakevens !== 1 ? 's' : ''} (not included in this chart).
                        </p>
                    )}
                </div>

                {/* Buy/Sell Breakdown */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-semibold text-white mb-2">Trade Type Breakdown</h3>
                    <p className="text-sm text-gray-400 mb-6">Compares buy vs. sell trades.</p>
                     <div className="flex flex-col sm:flex-row justify-around items-center gap-8 pt-4">
                         <OvalChart
                            label="Buy Trades"
                            value={stats.buys}
                            percentage={stats.buyPercentage}
                            color="text-sky-500"
                        />
                         <OvalChart
                            label="Sell Trades"
                            value={stats.sells}
                            percentage={stats.sellPercentage}
                            color="text-rose-500"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsView;