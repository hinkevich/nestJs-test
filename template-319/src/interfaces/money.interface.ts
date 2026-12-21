export type Currency = 'USD' | 'EUR' | 'GBP';
export interface Money {
  amountMinor: bigint; // e.g., 1999n = $19.99
  currency: Currency;
}
