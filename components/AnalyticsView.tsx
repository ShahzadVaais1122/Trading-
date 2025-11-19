import React, { useMemo } from 'react';
import { useTradesStore } from '../store';
import StatCard from './StatCard';
import { Result, TradeType, Trade } from '../types';

// A reusable circular chart component to represent data in an "oval" shape.
const OvalChart = ({ percentage, label, value, color }: { percentage: number, label: string, value: number, color: string }) => {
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

const CumulativeProfitChart = ({ trades }: { trades: Trade[] }) => {
    const dataPoints = useMemo(() => {
        const sorted = [...trades].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        let currentTotal = 0;
        const points = sorted.map(t => {
            currentTotal += t.profit;
            return { date: t.date, value: currentTotal };
        });
        // Prepend start point
        return [{ date: 'Start', value: 0 }, ...points];
    }, [trades]);

    if (dataPoints.length < 2) return <div className="text-gray-500 text-center py-12 italic">Add more trades to visualize your equity curve.</div>;

    const values = dataPoints.map(d => d.value);
    const minVal = Math.min(...values, 0);
    const maxVal = Math.max(...values, 0);
    
    const range = maxVal - minVal || 100;
    const padding = range * 0.1;
    const yMin = minVal - padding;
    const yMax = maxVal + padding;
    const yRange = yMax - yMin;

    const width = 800;
    const height = 300;
    const margin = { top: 20, right: 20, bottom: 30, left: 60 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const getX = (index: number) => (index / (dataPoints.length - 1)) * chartWidth;
    const getY = (value: number) => chartHeight - ((value - yMin) / yRange) * chartHeight;

    const pointsString = dataPoints.map((d, i) => `${getX(i)},${getY(d.value)}`).join(' ');
    const zeroY = getY(0);

    return (
        <div className="w-full overflow-x-auto">
             <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[600px]">
                <g transform={`translate(${margin.left},${margin.top})`}>
                    {/* Grid Lines */}
                     {[0, 0.25, 0.5, 0.75, 1].map(pct => {
                         const y = chartHeight * pct;
                         return <line key={pct} x1="0" y1={y} x2={chartWidth} y2={y} stroke="#374151" strokeWidth="1" opacity="0.5" />
                     })}

                    {/* Zero Line */}
                    <line x1="0" y1={zeroY} x2={chartWidth} y2={zeroY} stroke="#9CA3AF" strokeWidth="1" strokeDasharray="4" opacity="0.8" />

                    {/* Chart Line */}
                    <polyline fill="none" stroke="#10B981" strokeWidth="3" points={pointsString} strokeLinejoin="round" strokeLinecap="round" />

                    {/* Y Axis Text */}
                    <text x="-10" y={getY(maxVal)} fill="#10B981" fontSize="11" textAnchor="end" alignmentBaseline="middle">${maxVal.toFixed(0)}</text>
                    <text x="-10" y={getY(minVal)} fill="#EF4444" fontSize="11" textAnchor="end" alignmentBaseline="middle">${minVal.toFixed(0)}</text>
                    
                    {/* X Axis Labels */}
                    {dataPoints.map((d, i) => {
                        // Only show start, end, and middle
                        if (i === 0 || i === dataPoints.length - 1 || i === Math.floor(dataPoints.length / 2)) {
                             return (
                                <text key={i} x={getX(i)} y={chartHeight + 20} fill="#9CA3AF" fontSize="11" textAnchor="middle">
                                    {d.date}
                                </text>
                             );
                        }
                        return null;
                    })}
                </g>
             </svg>
        </div>
    );
};

const ProfitByPairChart = ({ trades }: { trades: Trade[] }) => {
    const pairStats = useMemo(() => {
        const stats: Record<string, number> = {};
        trades.forEach(t => {
            stats[t.pair] = (stats[t.pair] || 0) + t.profit;
        });
        return Object.entries(stats)
            .sort((a, b) => b[1] - a[1]) // Sort by profit descending
            .filter(([, profit]) => profit !== 0);
    }, [trades]);

    if (pairStats.length === 0) return <div className="text-gray-500 text-center py-8 italic">No Profit/Loss data by pair available.</div>;

    const maxAbsVal = Math.max(...pairStats.map(([, val]) => Math.abs(val)), 0) || 1;

    return (
        <div className="space-y-4">
            {pairStats.map(([pair, profit]) => {
                 const isPositive = profit >= 0;
                 // Calculate width relative to 50% of the container (since it's a diverging bar chart)
                 const widthPct = (Math.abs(profit) / maxAbsVal) * 50;
                 
                 return (
                    <div key={pair} className="flex items-center text-sm h-8">
                        <div className="w-24 text-gray-300 text-right pr-4 font-medium truncate">{pair}</div>
                        <div className="flex-grow relative h-full flex items-center bg-gray-900/30 rounded-lg">
                             {/* Center Line */}
                             <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gray-600 z-10"></div>
                             
                             {/* Bar */}
                             <div 
                                className={`absolute h-3 rounded-sm transition-all duration-500 ${isPositive ? 'bg-green-500 left-1/2' : 'bg-red-500 right-1/2'}`}
                                style={{ width: `${widthPct}%` }}
                             ></div>
                        </div>
                        <div className={`w-24 text-left pl-4 font-mono font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                            {profit > 0 ? '+' : ''}{profit.toFixed(2)}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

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
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg text-center max-w-2xl mx-auto mt-8">
                <h2 className="text-2xl font-bold text-white mb-4">Trade Analytics</h2>
                <p className="text-gray-400">No trades logged yet. Add some trades in the Journal to see your analytics.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                <StatCard label="Total Trades" value={stats.totalTrades.toString()} color="text-blue-400" />
                <StatCard label="Win Rate" value={`${stats.winRate.toFixed(1)}%`} color="text-purple-400" />
                <StatCard label="Total Wins" value={stats.wins.toString()} color="text-green-500" />
                <StatCard label="Total Losses" value={stats.losses.toString()} color="text-red-500" />
            </div>

            {/* Equity Curve */}
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold text-white mb-2">Equity Curve</h3>
                <p className="text-sm text-gray-400 mb-6">Cumulative Profit/Loss over time.</p>
                <CumulativeProfitChart trades={trades} />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Profit/Loss Breakdown */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-semibold text-white mb-2">Performance by Outcome</h3>
                    <p className="text-sm text-gray-400 mb-6">Visual breakdown of wins versus losses.</p>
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
                            + {stats.breakevens} Breakeven trade{stats.breakevens !== 1 ? 's' : ''}
                        </p>
                    )}
                </div>

                {/* Trade Type Breakdown */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-semibold text-white mb-2">Long vs. Short</h3>
                    <p className="text-sm text-gray-400 mb-6">Distribution of Buy (Long) and Sell (Short) trades.</p>
                     <div className="flex flex-col sm:flex-row justify-around items-center gap-8 pt-4">
                         <OvalChart
                            label="Buys"
                            value={stats.buys}
                            percentage={stats.buyPercentage}
                            color="text-sky-500"
                        />
                         <OvalChart
                            label="Sells"
                            value={stats.sells}
                            percentage={stats.sellPercentage}
                            color="text-rose-500"
                        />
                    </div>
                </div>

                {/* Profit by Pair */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-lg lg:col-span-2">
                    <h3 className="text-xl font-semibold text-white mb-2">Performance by Pair</h3>
                    <p className="text-sm text-gray-400 mb-6">Net Profit/Loss for each currency pair.</p>
                    <ProfitByPairChart trades={trades} />
                </div>
            </div>
        </div>
    );
};

export default AnalyticsView;