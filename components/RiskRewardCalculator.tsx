import React, { useState, useEffect, useMemo } from 'react';
import { useTradesStore } from '../store';
import { Pair } from '../types';
import { PAIR_OPTIONS } from '../constants';

const RiskRewardCalculator: React.FC = () => {
    const initialBalance = useTradesStore(state => state.initialBalance);
    const trades = useTradesStore(state => state.trades);

    const totalProfit = useMemo(() => {
        return trades.reduce((acc, t) => acc + t.profit, 0);
    }, [trades]);

    const accountBalance = initialBalance + totalProfit;

    const [inputs, setInputs] = useState({
        riskPercentage: '1',
        entryPrice: '',
        stopLossPrice: '',
        riskRewardRatio: '2',
    });
    const [selectedPair, setSelectedPair] = useState<Pair>(Pair.EURUSD);

    const [outputs, setOutputs] = useState({
        riskAmount: 0,
        takeProfitPrice: 0,
        potentialProfit: 0,
        standardLots: 0,
        miniLots: 0,
        microLots: 0,
    });

    useEffect(() => {
        const riskPerc = parseFloat(inputs.riskPercentage);
        const entry = parseFloat(inputs.entryPrice);
        const sl = parseFloat(inputs.stopLossPrice);
        const rr = parseFloat(inputs.riskRewardRatio);

        if (isNaN(riskPerc) || isNaN(entry) || isNaN(sl) || isNaN(rr) || accountBalance <= 0 || entry <= 0 || sl <= 0 || riskPerc <= 0 || rr <= 0) {
            setOutputs({ riskAmount: 0, takeProfitPrice: 0, potentialProfit: 0, standardLots: 0, miniLots: 0, microLots: 0 });
            return;
        }
        
        const riskAmount = (accountBalance * riskPerc) / 100;
        const stopDistance = Math.abs(entry - sl);
        if (stopDistance === 0) return;

        // The position size in units of the asset (e.g., ounces of gold, or actual bitcoin).
        const positionSizeInUnits = riskAmount / stopDistance;
        const potentialProfit = riskAmount * rr;
        
        let takeProfitPrice = 0;
        const riskDistance = Math.abs(entry - sl);
        if (entry > sl) { // Long trade
            takeProfitPrice = entry + (riskDistance * rr);
        } else { // Short trade
            takeProfitPrice = entry - (riskDistance * rr);
        }
        
        const getLotSizes = (pair: Pair, positionSize: number) => {
            let standardLotUnits = 100000; // Default for Forex

            if (pair === Pair.XAUUSD) {
                standardLotUnits = 100; // 1 standard lot of Gold is 100 ounces
            } else if (pair === Pair.BTCUSD) {
                standardLotUnits = 1; // 1 standard lot of Bitcoin is 1 BTC
            }

            // Mini lot = 1/10th of Standard
            // Micro lot = 1/100th of Standard
            return {
                standardLots: parseFloat((positionSize / standardLotUnits).toFixed(2)),
                miniLots: parseFloat((positionSize / (standardLotUnits / 10)).toFixed(2)),
                microLots: parseFloat((positionSize / (standardLotUnits / 100)).toFixed(2)),
            };
        };

        const { standardLots, miniLots, microLots } = getLotSizes(selectedPair, positionSizeInUnits);

        setOutputs({
            riskAmount: parseFloat(riskAmount.toFixed(2)),
            takeProfitPrice: parseFloat(takeProfitPrice.toFixed(5)),
            potentialProfit: parseFloat(potentialProfit.toFixed(2)),
            standardLots,
            miniLots,
            microLots,
        });

    }, [inputs, accountBalance, selectedPair]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputs(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    
    return (
        <div className="bg-gray-800 p-6 sm:p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-6">Risk &amp; Position Size Calculator</h2>
            <div className="space-y-6">
                {/* Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Account Balance</label>
                        <input type="text" readOnly value={`$${accountBalance.toFixed(2)}`} className="mt-1 block w-full bg-gray-900 border-gray-700 rounded-md shadow-sm py-2 px-3 text-gray-400 cursor-default" />
                    </div>
                     <div>
                        <label htmlFor="riskPercentage" className="block text-sm font-medium text-gray-300">Risk %</label>
                        <input type="number" name="riskPercentage" id="riskPercentage" value={inputs.riskPercentage} onChange={handleChange} step="0.5" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                    <div>
                        <label htmlFor="pair" className="block text-sm font-medium text-gray-300">Pair</label>
                        <select
                            name="pair"
                            id="pair"
                            value={selectedPair}
                            onChange={(e) => setSelectedPair(e.target.value as Pair)}
                            className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
                        >
                            {PAIR_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="entryPrice" className="block text-sm font-medium text-gray-300">Entry Price</label>
                        <input type="number" name="entryPrice" id="entryPrice" value={inputs.entryPrice} onChange={handleChange} step="any" placeholder="e.g. 1.12345" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                     <div>
                        <label htmlFor="stopLossPrice" className="block text-sm font-medium text-gray-300">Stop Loss Price</label>
                        <input type="number" name="stopLossPrice" id="stopLossPrice" value={inputs.stopLossPrice} onChange={handleChange} step="any" placeholder="e.g. 1.12000" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                     <div>
                        <label htmlFor="riskRewardRatio" className="block text-sm font-medium text-gray-300">R/R Ratio</label>
                        <input type="number" name="riskRewardRatio" id="riskRewardRatio" value={inputs.riskRewardRatio} onChange={handleChange} step="0.5" placeholder="e.g. 2 for 1:2" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                </div>
                
                <hr className="border-gray-700" />

                {/* Outputs */}
                <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Calculated Results</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <div className="bg-gray-900/50 p-3 rounded-lg text-center">
                            <p className="text-sm text-red-400 uppercase">Risk Amount</p>
                            <p className="text-2xl font-bold text-white">${outputs.riskAmount}</p>
                        </div>
                        <div className="bg-gray-900/50 p-3 rounded-lg text-center">
                            <p className="text-sm text-green-400 uppercase">Potential Profit</p>
                            <p className="text-2xl font-bold text-white">${outputs.potentialProfit}</p>
                        </div>
                         <div className="bg-gray-900/50 p-3 rounded-lg text-center">
                            <p className="text-sm text-blue-400 uppercase">Take Profit Price</p>
                            <p className="text-2xl font-bold text-white">{outputs.takeProfitPrice || '...'}</p>
                        </div>
                        <div className="bg-gray-900/50 p-3 rounded-lg text-center">
                            <p className="text-sm text-yellow-400 uppercase">Standard Lots</p>
                            <p className="text-2xl font-bold text-white">{outputs.standardLots}</p>
                        </div>
                        <div className="bg-gray-900/50 p-3 rounded-lg text-center">
                            <p className="text-sm text-yellow-400 uppercase">Mini Lots</p>
                            <p className="text-2xl font-bold text-white">{outputs.miniLots}</p>
                        </div>
                        <div className="bg-gray-900/50 p-3 rounded-lg text-center">
                            <p className="text-sm text-yellow-400 uppercase">Micro Lots</p>
                            <p className="text-2xl font-bold text-white">{outputs.microLots}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RiskRewardCalculator;