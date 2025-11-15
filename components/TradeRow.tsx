import React from 'react';
import { Trade } from '../types';
import { useTradesStore } from '../store';
import EditableCell from './EditableCell';

interface TradeRowProps {
  trade: Trade;
}

const TradeRow: React.FC<TradeRowProps> = ({ trade }) => {
  const { updateTrade, deleteTrade } = useTradesStore();

  const handleUpdate = (field: keyof Trade, value: any) => {
    if (trade[field] !== value) {
      updateTrade(trade.id, { [field]: value });
    }
  };

  return (
    <tr className="hover:bg-gray-800">
      <EditableCell value={trade.date} onSave={(v) => handleUpdate('date', v)} type="date" />
      <EditableCell value={trade.day} onSave={(v) => handleUpdate('day', v)} type="text" />
      <EditableCell value={trade.pair} onSave={(v) => handleUpdate('pair', v)} type="text" />
      <EditableCell value={trade.session} onSave={(v) => handleUpdate('session', v)} type="text" />
      <EditableCell value={trade.tradeType} onSave={(v) => handleUpdate('tradeType', v)} type="text" />
      <EditableCell value={trade.entry} onSave={(v) => handleUpdate('entry', parseFloat(v))} type="number" />
      <EditableCell value={trade.exit} onSave={(v) => handleUpdate('exit', parseFloat(v))} type="number" />
      <EditableCell value={trade.stopLoss} onSave={(v) => handleUpdate('stopLoss', parseFloat(v))} type="number" />
      <EditableCell value={trade.takeProfit} onSave={(v) => handleUpdate('takeProfit', parseFloat(v))} type="number" />
      <EditableCell value={trade.result} onSave={(v) => handleUpdate('result', v)} type="text" />
      <td className={`px-4 py-3 whitespace-nowrap text-sm ${trade.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
        <EditableCell value={trade.profit} onSave={(v) => handleUpdate('profit', parseFloat(v))} type="number" />
      </td>
      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">
        {trade.riskReward.toFixed(2)}
      </td>
      <EditableCell value={trade.notes || ''} onSave={(v) => handleUpdate('notes', v)} type="text" />
      <EditableCell value={trade.method || ''} onSave={(v) => handleUpdate('method', v)} type="text" />
      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
        <button onClick={() => deleteTrade(trade.id)} className="text-red-500 hover:text-red-700">Delete</button>
      </td>
    </tr>
  );
};

export default TradeRow;