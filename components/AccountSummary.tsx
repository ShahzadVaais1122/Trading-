import React from 'react';
import StatCard from './StatCard';
import { useTradesStore } from '../store';

const AccountSummary: React.FC = () => {
  const initialBalance = useTradesStore(state => state.initialBalance);
  const setInitialBalance = useTradesStore(state => state.setInitialBalance);
  const trades = useTradesStore(state => state.trades);

  const totalProfit = React.useMemo(() => trades.reduce((acc, t) => acc + t.profit, 0), [trades]);

  const currentBalance = initialBalance + totalProfit;
  const totalReturn = initialBalance > 0 ? (totalProfit / initialBalance) * 100 : 0;

  const handleBalanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setInitialBalance(isNaN(value) ? 0 : value);
  };


  return (
    <div className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-4">Account Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg text-center flex flex-col justify-center">
                <label htmlFor="initialBalance" className="text-sm text-gray-400 uppercase">Initial Balance</label>
                <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 text-2xl">$</span>
                    <input
                        id="initialBalance"
                        type="number"
                        value={initialBalance}
                        onChange={handleBalanceChange}
                        className="w-full bg-transparent border-none text-blue-400 text-3xl font-bold text-center pl-8 pr-3 py-1 focus:outline-none focus:ring-0"
                        placeholder="0.00"
                    />
                </div>
            </div>
            <StatCard 
                label="Current Balance" 
                value={`$${currentBalance.toFixed(2)}`} 
                color={currentBalance >= initialBalance ? 'text-green-500' : 'text-red-500'} 
            />
            <StatCard 
                label="Total Return" 
                value={`${totalReturn.toFixed(2)}%`} 
                color={totalReturn >= 0 ? 'text-green-500' : 'text-red-500'} 
            />
        </div>
    </div>
  );
};

export default AccountSummary;