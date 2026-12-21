import { AccountType } from './account.type.js';
import { MounthlyState } from './mounthly-state.type.js';

export type Balance = {
  name: string;
  accounts: AccountType[];
  available: string;
  transactions: number;
  //monthlyStats: Record<string, Record<number, MounthlyState>>;
  monthlyStats: MounthlyState[];
};
