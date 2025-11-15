export enum Day {
  Monday = 'Monday',
  Tuesday = 'Tuesday',
  Wednesday = 'Wednesday',
  Thursday = 'Thursday',
  Friday = 'Friday',
}

export enum Pair {
  EURUSD = 'EUR/USD',
  GBPUSD = 'GBP/USD',
  USDJPY = 'USD/JPY',
  AUDUSD = 'AUD/USD',
  USDCAD = 'USD/CAD',
  NZDUSD = 'NZD/USD',
  USDCHF = 'USD/CHF',
  XAUUSD = 'XAU/USD',
  BTCUSD = 'BTC/USD',
}

export enum Session {
  London = 'London',
  NewYork = 'New York',
  Tokyo = 'Tokyo',
  Sydney = 'Sydney',
}

export enum TradeType {
  Buy = 'Buy',
  Sell = 'Sell',
}

export enum Result {
  Win = 'Win',
  Loss = 'Loss',
  Breakeven = 'Breakeven',
}

export interface Trade {
  id: string;
  user_id?: string; // Added for Supabase integration
  date: string; // YYYY-MM-DD format
  day: Day;
  pair: Pair;
  session: Session;
  tradeType: TradeType;
  entry: number;
  exit: number;
  stopLoss: number;
  takeProfit: number;
  result: Result;
  profit: number;
  riskReward: number;
  method?: string;
  notes?: string;
  screenshotUrl?: string;
}

export interface Rule {
  id: string;
  user_id: string;
  created_at: string;
  rule_text: string;
}
