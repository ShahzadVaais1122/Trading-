import { create } from 'zustand';
import { Trade, Rule } from './types';
import { supabase } from './supabase';

interface TradeState {
  trades: Trade[];
  loading: boolean;
  error: string | null;
  initialBalance: number;
  setInitialBalance: (newBalance: number) => void;
  fetchTrades: () => Promise<void>;
  addTrade: (trade: Omit<Trade, 'id' | 'riskReward' | 'user_id'>) => Promise<void>;
  updateTrade: (tradeId: string, updatedTrade: Partial<Trade>) => Promise<void>;
  deleteTrade: (tradeId: string) => Promise<void>;
}

const calculateRiskReward = (trade: Pick<Trade, 'entry' | 'stopLoss' | 'takeProfit'>): number => {
    const risk = Math.abs(trade.entry - trade.stopLoss);
    if (risk === 0) return 0;
    
    const reward = Math.abs(trade.takeProfit - trade.entry);
    return reward / risk;
};

export const useTradesStore = create<TradeState>()((set, get) => ({
    trades: [],
    loading: true,
    error: null,
    // Note: Initial balance is still local for simplicity, but could be moved to a user profile table.
    initialBalance: parseFloat(localStorage.getItem('trading_journal_balance') || '1000'),
    setInitialBalance: (newBalance) => {
        localStorage.setItem('trading_journal_balance', newBalance.toString());
        set({ initialBalance: newBalance });
    },
    
    fetchTrades: async () => {
        set({ loading: true, error: null });
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("User not authenticated");

            const { data: trades, error } = await supabase
                .from('trades')
                .select('*')
                .eq('user_id', user.id)
                .order('date', { ascending: false });

            if (error) throw error;
            
            set({ trades: trades || [], loading: false });
        } catch (error: any) {
            set({ error: error.message, loading: false });
        }
    },
    
    addTrade: async (trade) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("User not authenticated");

            const newTrade: Omit<Trade, 'id'> = {
                ...trade,
                user_id: user.id,
                riskReward: calculateRiskReward(trade),
            };

            const { data, error } = await supabase
                .from('trades')
                .insert(newTrade)
                .select()
                .single();

            if (error) throw error;
            
            set(state => ({ trades: [data, ...state.trades] }));
        } catch (error: any) {
            set({ error: error.message });
        }
    },

    updateTrade: async (tradeId, updatedFields) => {
        try {
            const tradeToUpdate = get().trades.find(t => t.id === tradeId);
            if (!tradeToUpdate) return;
            
            const newTradeState = { ...tradeToUpdate, ...updatedFields };

            const needsRecalculation = 'entry' in updatedFields || 'stopLoss' in updatedFields || 'takeProfit' in updatedFields;
            if (needsRecalculation) {
                newTradeState.riskReward = calculateRiskReward(newTradeState);
            }

            const { data, error } = await supabase
                .from('trades')
                .update(newTradeState)
                .eq('id', tradeId)
                .select()
                .single();

            if (error) throw error;

            set(state => ({
                trades: state.trades.map(t => t.id === tradeId ? data : t)
            }));
        } catch (error: any) {
             set({ error: error.message });
        }
    },

    deleteTrade: async (tradeId) => {
        try {
            const { error } = await supabase
                .from('trades')
                .delete()
                .eq('id', tradeId);
            
            if (error) throw error;

            set(state => ({ trades: state.trades.filter(t => t.id !== tradeId) }));
        } catch (error: any) {
            set({ error: error.message });
        }
    },
}));

interface RuleState {
  rules: Rule[];
  loading: boolean;
  error: string | null;
  fetchRules: () => Promise<void>;
  addRule: (ruleText: string) => Promise<void>;
  updateRule: (ruleId: string, ruleText: string) => Promise<void>;
  deleteRule: (ruleId: string) => Promise<void>;
  addInitialRules: (initialRules: string[]) => Promise<void>;
}

export const useRulesStore = create<RuleState>()((set) => ({
    rules: [],
    loading: true,
    error: null,

    fetchRules: async () => {
        set({ loading: true, error: null });
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("User not authenticated");

            const { data: rules, error } = await supabase
                .from('rules')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: true });

            if (error) throw error;
            
            set({ rules: rules || [], loading: false });
        } catch (error: any) {
            set({ error: error.message, loading: false });
        }
    },

    addRule: async (ruleText) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("User not authenticated");

            const newRule = { user_id: user.id, rule_text: ruleText };

            const { data, error } = await supabase
                .from('rules')
                .insert(newRule)
                .select()
                .single();

            if (error) throw error;
            
            set(state => ({ rules: [...state.rules, data] }));
        } catch (error: any) {
            set({ error: error.message });
        }
    },
    
    addInitialRules: async (initialRules) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("User not authenticated");

            const rulesToAdd = initialRules.map(text => ({
                user_id: user.id,
                rule_text: text,
            }));

            const { data, error } = await supabase
                .from('rules')
                .insert(rulesToAdd)
                .select();
            
            if (error) throw error;

            set(state => ({ rules: [...state.rules, ...data] }));

        } catch (error: any) {
            set({ error: error.message });
        }
    },

    updateRule: async (ruleId, ruleText) => {
        try {
            const { data, error } = await supabase
                .from('rules')
                .update({ rule_text: ruleText })
                .eq('id', ruleId)
                .select()
                .single();

            if (error) throw error;

            set(state => ({
                rules: state.rules.map(r => r.id === ruleId ? data : r)
            }));
        } catch (error: any) {
             set({ error: error.message });
        }
    },

    deleteRule: async (ruleId) => {
        try {
            const { error } = await supabase
                .from('rules')
                .delete()
                .eq('id', ruleId);
            
            if (error) throw error;

            set(state => ({ rules: state.rules.filter(r => r.id !== ruleId) }));
        } catch (error: any) {
            set({ error: error.message });
        }
    },
}));
