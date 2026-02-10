import React, { useState } from 'react';
import { useTradesStore } from '../store';
import { Trade, Day, Pair, Session, TradeType, Result } from '../types';
import { DAY_OPTIONS, PAIR_OPTIONS, SESSION_OPTIONS, TRADE_TYPE_OPTIONS, RESULT_OPTIONS } from '../constants';

const NewTradeForm: React.FC = () => {
  const addTrade = useTradesStore(state => state.addTrade);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const getInitialState = () => ({
    date: new Date().toISOString().split('T')[0],
    day: new Date().toLocaleDateString('en-US', { weekday: 'long' }) as Day,
    pair: Pair.EURUSD,
    session: Session.NewYork,
    tradeType: TradeType.Buy,
    entry: 0,
    exit: 0,
    stopLoss: 0,
    takeProfit: 0,
    lotSize: 0.01, // Default lot size
    result: Result.Win,
    profit: 0,
    method: '',
    notes: '',
  });

  const [trade, setTrade] = useState(getInitialState);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTrade(prev => ({ 
      ...prev, 
      [name]: (['entry', 'exit', 'stopLoss', 'takeProfit', 'profit', 'lotSize'].includes(name)) 
        ? parseFloat(value || '0') 
        : value 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await addTrade(trade as Omit<Trade, 'id' | 'riskReward' | 'user_id'>);
    setTrade(getInitialState());
    setIsSubmitting(false);
  };
  
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-semibold mb-4 text-white">Log New Trade</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Row 1 */}
            <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-300">Date</label>
                <input type="date" name="date" id="date" value={trade.date} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
            </div>
            <div>
                <label htmlFor="day" className="block text-sm font-medium text-gray-300">Day</label>
                <select name="day" id="day" value={trade.day} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500">
                    {DAY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="pair" className="block text-sm font-medium text-gray-300">Pair</label>
                <select name="pair" id="pair" value={trade.pair} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500">
                    {PAIR_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="session" className="block text-sm font-medium text-gray-300">Session</label>
                <select name="session" id="session" value={trade.session} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500">
                    {SESSION_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
            </div>

            {/* Row 2 */}
            <div>
                <label htmlFor="tradeType" className="block text-sm font-medium text-gray-300">Type</label>
                <select name="tradeType" id="tradeType" value={trade.tradeType} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500">
                    {TRADE_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="entry" className="block text-sm font-medium text-gray-300">Entry</label>
                <input type="number" name="entry" id="entry" value={trade.entry} onChange={handleChange} step="any" required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
            </div>
            <div>
                <label htmlFor="stopLoss" className="block text-sm font-medium text-gray-300">Stop Loss</label>
                <input type="number" name="stopLoss" id="stopLoss" value={trade.stopLoss} onChange={handleChange} step="any" required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
            </div>
             <div>
                <label htmlFor="takeProfit" className="block text-sm font-medium text-gray-300">Take Profit</label>
                <input type="number" name="takeProfit" id="takeProfit" value={trade.takeProfit} onChange={handleChange} step="any" required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
            </div>
            
            {/* Row 3 */}
            <div>
                <label htmlFor="exit" className="block text-sm font-medium text-gray-300">Exit</label>
                <input type="number" name="exit" id="exit" value={trade.exit} onChange={handleChange} step="any" required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
            </div>
            <div>
                <label htmlFor="lotSize" className="block text-sm font-medium text-gray-300">Lot Size</label>
                <input type="number" name="lotSize" id="lotSize" value={trade.lotSize} onChange={handleChange} step="0.01" required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
            </div>
            <div>
                <label htmlFor="result" className="block text-sm font-medium text-gray-300">Result</label>
                <select name="result" id="result" value={trade.result} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500">
                    {RESULT_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
            </div>
             <div>
                <label htmlFor="profit" className="block text-sm font-medium text-gray-300">P/L ($)</label>
                <input type="number" name="profit" id="profit" value={trade.profit} onChange={handleChange} step="any" required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
            </div>

            {/* Full width rows */}
            <div className="col-span-1 sm:col-span-2 lg:col-span-4">
                <label htmlFor="method" className="block text-sm font-medium text-gray-300">Method / Strategy</label>
                <input id="method" name="method" type="text" value={trade.method} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
            </div>
             <div className="col-span-1 sm:col-span-2 lg:col-span-4">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-300">Notes</label>
                <textarea id="notes" name="notes" rows={3} value={trade.notes} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500"></textarea>
            </div>
            <div className="col-span-1 sm:col-span-2 lg:col-span-4 flex justify-end">
                <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-green-500 disabled:bg-gray-500 disabled:cursor-wait">
                    {isSubmitting ? 'Adding...' : 'Add Trade'}
                </button>
            </div>
        </form>
    </div>
  );
};

export default NewTradeForm;