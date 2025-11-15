import React, { useState, useEffect } from 'react';
import { useRulesStore } from '../store';
import { Rule } from '../types';

const defaultRules = [
  "Only two hours of trading are allowed in a single day.",
  "Revenge trading is not allowed.",
  "Overtrading is not allowed.",
  "Trading during major news events is not allowed.",
  "A maximum of one or two trades are to be taken in a day.",
  "Start with a 0.02 lot size and increase by 0.01 after every $50 of profit.",
  "The first withdrawal will be taken after completing the first target of $500.",
  "Withdraw $10 for every $100 of profit for savings.",
];

const RuleItem: React.FC<{ rule: Rule }> = ({ rule }) => {
    const { updateRule, deleteRule } = useRulesStore();
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(rule.rule_text);

    const handleUpdate = () => {
        if (editText.trim() && editText !== rule.rule_text) {
            updateRule(rule.id, editText.trim());
        }
        setIsEditing(false);
    };
    
    return (
        <li className="flex items-center justify-between gap-4 p-3 rounded-md bg-gray-900/50 hover:bg-gray-700/50 transition-colors">
            {isEditing ? (
                <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onBlur={handleUpdate}
                    onKeyDown={(e) => e.key === 'Enter' && handleUpdate()}
                    className="flex-grow bg-gray-700 border border-gray-600 rounded-md py-1 px-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                    autoFocus
                />
            ) : (
                <span onDoubleClick={() => setIsEditing(true)} className="flex-grow cursor-pointer text-gray-300">
                    {rule.rule_text}
                </span>
            )}
            <div className="flex-shrink-0 flex items-center gap-2">
                <button onClick={() => setIsEditing(true)} className="text-blue-400 hover:text-blue-300 text-sm">Edit</button>
                <button onClick={() => deleteRule(rule.id)} className="text-red-500 hover:text-red-400 text-sm">Delete</button>
            </div>
        </li>
    );
};

const AddRuleForm: React.FC = () => {
    const [newRuleText, setNewRuleText] = useState('');
    const addRule = useRulesStore(state => state.addRule);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newRuleText.trim()) {
            addRule(newRuleText.trim());
            setNewRuleText('');
        }
    };
    
    return (
        <form onSubmit={handleSubmit} className="mt-8 pt-6 border-t border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-3">Add a New Rule</h3>
            <div className="flex gap-4">
                <input
                    type="text"
                    value={newRuleText}
                    onChange={(e) => setNewRuleText(e.target.value)}
                    placeholder="E.g., Never risk more than 2% per trade"
                    className="flex-grow bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
                />
                <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-green-500">
                    Add Rule
                </button>
            </div>
        </form>
    );
};

const RuleBook: React.FC = () => {
    const { rules, loading, fetchRules, addInitialRules, error } = useRulesStore();
    const [initialized, setInitialized] = useState(false);

    useEffect(() => {
        const initializeRules = async () => {
            await fetchRules();
            setInitialized(true);
        };
        initializeRules();
    }, [fetchRules]);
    
    useEffect(() => {
        // This effect runs after the initial fetch is complete.
        // If the store is no longer loading, we have our data (or lack thereof).
        if (initialized && !loading && rules.length === 0 && !error) {
            addInitialRules(defaultRules);
        }
    }, [initialized, loading, rules.length, addInitialRules, error]);

    if (loading && !initialized) {
        return (
            <div className="text-center p-8">
                <div className="w-8 h-8 border-4 border-dashed rounded-full animate-spin border-green-500 mx-auto"></div>
                <p className="mt-4 text-gray-400">Loading your rules...</p>
            </div>
        );
    }
    
    if (error) {
         return (
             <div className="p-6 bg-red-900/20 border border-red-500 rounded-lg text-red-200 max-w-3xl mx-auto my-4 text-center">
                 <h2 className="text-xl font-bold mb-2">Error</h2>
                 <p>Could not load your rules. Please ensure your Supabase 'rules' table is set up correctly.</p>
                 <p className="text-sm mt-2 font-mono">{error}</p>
             </div>
         );
    }

    return (
        <div className="bg-gray-800 p-6 sm:p-8 rounded-lg shadow-lg max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-white mb-6">
                My Trading Rule Book
            </h2>
            <div className="space-y-3">
                {rules.length > 0 ? (
                     <ol className="space-y-2 text-lg">
                        {rules.map((rule) => (
                           <RuleItem key={rule.id} rule={rule} />
                        ))}
                    </ol>
                ) : (
                    <p className="text-center text-gray-400 py-8">Your rule book is empty. Add your first rule below!</p>
                )}
            </div>
            <AddRuleForm />
        </div>
    );
};

export default RuleBook;
