export type RawTransactionRow = {
  id: string;
  account_from: number;
  account_to: number;
  amount: number;
  status: string;
  parent_id: string | null;
  created_at: Date;
  direction: string;
};
