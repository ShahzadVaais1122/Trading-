import { create } from 'zustand';
import { Trade, Rule } from './types';
import { supabase, isSupabaseConfigured } from './supabase';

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

// --- Local Storage Helpers for Demo Mode ---
const getLocalTrades = (): Trade[] => {
    try {
        const stored = localStorage.getItem('demo_trades');
        return stored ? JSON.parse(stored) : [];
    } catch { return []; }
};
const setLocalTrades = (trades: Trade[]) => localStorage.setItem('demo_trades', JSON.stringify(trades));

const getLocalRules = (): Rule[] => {
    try {
        const stored = localStorage.getItem('demo_rules');
        return stored ? JSON.parse(stored) : [];
    } catch { return []; }
};
const setLocalRules = (rules: Rule[]) => localStorage.setItem('demo_rules', JSON.stringify(rules));
// -------------------------------------------

export const useTradesStore = create<TradeState>()((set, get) => ({
    trades: [],
    loading: true,
    error: null,
    initialBalance: parseFloat(localStorage.getItem('trading_journal_balance') || '1000'),
    setInitialBalance: (newBalance) => {
        localStorage.setItem('trading_journal_balance', newBalance.toString());
        set({ initialBalance: newBalance });
    },
    
    fetchTrades: async () => {
        set({ loading: true, error: null });
        
        // CRITICAL: Check configuration before attempting any network call
        if (!isSupabaseConfigured) {
            // Demo Mode: Fetch from local storage immediately
            const localTrades = getLocalTrades();
            // Sort by date descending
            localTrades.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            set({ trades: localTrades, loading: false });
            return;
        }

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
            // Fallback to local if fetch fails even if configured (optional safety net)
            console.error("Fetch error, falling back to empty/local", error);
            set({ error: error.message, loading: false });
        }
    },
    
    addTrade: async (trade) => {
        if (!isSupabaseConfigured) {
            // Demo Mode: Add to local storage
            const newTrade: Trade = {
                ...trade,
                id: crypto.randomUUID(),
                user_id: 'demo-user-id',
                riskReward: calculateRiskReward(trade),
            };
            const updatedTrades = [newTrade, ...get().trades];
            set({ trades: updatedTrades });
            setLocalTrades(updatedTrades);
            return;
        }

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
        if (!isSupabaseConfigured) {
            // Demo Mode: Update in local storage
            const tradeToUpdate = get().trades.find(t => t.id === tradeId);
            if (!tradeToUpdate) return;

            const newTradeState = { ...tradeToUpdate, ...updatedFields };
            const needsRecalculation = 'entry' in updatedFields || 'stopLoss' in updatedFields || 'takeProfit' in updatedFields;
            if (needsRecalculation) {
                newTradeState.riskReward = calculateRiskReward(newTradeState);
            }

            const updatedTrades = get().trades.map(t => t.id === tradeId ? newTradeState : t);
            set({ trades: updatedTrades });
            setLocalTrades(updatedTrades);
            return;
        }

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
        if (!isSupabaseConfigured) {
            // Demo Mode: Delete from local storage
            const updatedTrades = get().trades.filter(t => t.id !== tradeId);
            set({ trades: updatedTrades });
            setLocalTrades(updatedTrades);
            return;
        }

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

export const useRulesStore = create<RuleState>()((set, get) => ({
    rules: [],
    loading: true,
    error: null,

    fetchRules: async () => {
        set({ loading: true, error: null });

        if (!isSupabaseConfigured) {
            // Demo Mode
            const localRules = getLocalRules();
            set({ rules: localRules, loading: false });
            return;
        }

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
        if (!isSupabaseConfigured) {
            // Demo Mode
            const newRule: Rule = {
                id: crypto.randomUUID(),
                user_id: 'demo-user-id',
                created_at: new Date().toISOString(),
                rule_text: ruleText
            };
            const updatedRules = [...get().rules, newRule];
            set({ rules: updatedRules });
            setLocalRules(updatedRules);
            return;
        }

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
        if (!isSupabaseConfigured) {
            // Demo Mode
            // Only add if rules are empty
            if (get().rules.length > 0) return;

            const rulesToAdd: Rule[] = initialRules.map(text => ({
                id: crypto.randomUUID(),
                user_id: 'demo-user-id',
                created_at: new Date().toISOString(),
                rule_text: text,
            }));
            const updatedRules = [...get().rules, ...rulesToAdd];
            set({ rules: updatedRules });
            setLocalRules(updatedRules);
            return;
        }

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
        if (!isSupabaseConfigured) {
            // Demo Mode
            const updatedRules = get().rules.map(r => r.id === ruleId ? { ...r, rule_text: ruleText } : r);
            set({ rules: updatedRules });
            setLocalRules(updatedRules);
            return;
        }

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
        if (!isSupabaseConfigured) {
            // Demo Mode
            const updatedRules = get().rules.filter(r => r.id !== ruleId);
            set({ rules: updatedRules });
            setLocalRules(updatedRules);
            return;
        }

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
