import React from 'react';

const sqlScript = `-- 1. Create the "trades" table
CREATE TABLE public.trades (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  date date NOT NULL,
  day text NOT NULL,
  pair text NOT NULL,
  session text NOT NULL,
  "tradeType" text NOT NULL,
  entry numeric NOT NULL,
  exit numeric NOT NULL,
  "stopLoss" numeric NOT NULL,
  "takeProfit" numeric NOT NULL,
  "lotSize" numeric NOT NULL DEFAULT 0.01,
  result text NOT NULL,
  profit numeric NOT NULL,
  "riskReward" numeric NOT NULL,
  method text NULL,
  notes text NULL,
  "screenshotUrl" text NULL,
  CONSTRAINT trades_pkey PRIMARY KEY (id),
  CONSTRAINT trades_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 2. Create the "rules" table
CREATE TABLE public.rules (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  rule_text text NOT NULL,
  CONSTRAINT rules_pkey PRIMARY KEY (id),
  CONSTRAINT rules_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rules ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS Policies for Trades
CREATE POLICY "Users can view own trades" ON public.trades FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trades" ON public.trades FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trades" ON public.trades FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trades" ON public.trades FOR DELETE USING (auth.uid() = user_id);

-- 5. Create RLS Policies for Rules
CREATE POLICY "Users can view own rules" ON public.rules FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own rules" ON public.rules FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own rules" ON public.rules FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own rules" ON public.rules FOR DELETE USING (auth.uid() = user_id);
`;

const SupabaseSchemaNotice: React.FC = () => {
    const [copied, setCopied] = React.useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(sqlScript);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="p-6 bg-red-900/20 border border-red-500 rounded-lg text-red-200 max-w-4xl mx-auto my-4">
            <h2 className="text-xl font-bold mb-3">Database Setup Required</h2>
            <p className="mb-4">
                The application connected to Supabase, but it couldn't find the necessary tables. You need to run a setup script in your Supabase project to create them.
            </p>
            <div className="bg-blue-900/40 p-3 rounded-md mb-4 text-blue-200 text-sm">
                <strong>Already have data?</strong> If you already created your tables and just want to add the "Lot Size" column, run this query:
                <code className="block mt-1 p-2 bg-black rounded">ALTER TABLE public.trades ADD COLUMN IF NOT EXISTS "lotSize" numeric NOT NULL DEFAULT 0.01;</code>
            </div>
            <ol className="list-decimal list-inside mb-4 space-y-2">
                <li>Go to your <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-green-400 underline hover:text-green-300">Supabase project dashboard</a>.</li>
                <li>Navigate to the <strong>SQL Editor</strong> in the sidebar.</li>
                <li>Click <strong>"New query"</strong>.</li>
                <li>Copy the SQL script below and paste it into the editor.</li>
                <li>Click <strong>"Run"</strong> to execute the script.</li>
                <li>Once the script is finished, refresh this page.</li>
            </ol>
            <div className="relative bg-gray-900 rounded-lg p-4 font-mono text-sm">
                <button 
                    onClick={handleCopy}
                    className="absolute top-2 right-2 px-3 py-1 text-xs bg-gray-700 hover:bg-green-600 rounded-md transition-colors"
                >
                    {copied ? 'Copied!' : 'Copy'}
                </button>
                <pre className="whitespace-pre-wrap break-words overflow-x-auto">{sqlScript}</pre>
            </div>
        </div>
    );
};

export default SupabaseSchemaNotice;