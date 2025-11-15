import { Trade, Day, Pair, Session, TradeType, Result } from './types';

// The initial state is now an empty array.
// The app will load trades from Local Storage on startup.
export const INITIAL_TRADES: Trade[] = [];

export const DAY_OPTIONS = Object.values(Day);
export const PAIR_OPTIONS = Object.values(Pair);
export const SESSION_OPTIONS = Object.values(Session);
export const TRADE_TYPE_OPTIONS = Object.values(TradeType);
export const RESULT_OPTIONS = Object.values(Result);