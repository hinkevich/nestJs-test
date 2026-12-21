/*
https://docs.nestjs.com/providers#services
*/

import { Injectable } from '@nestjs/common';
import { Money } from '../interfaces/money.interface.js';

@Injectable()
export class MoneyService {
  constructor() {}

  addMoney(a: Money, b: Money): Money {
    if (a.currency !== b.currency) {
      throw new Error(`Currency mismatch: ${a.currency} vs ${b.currency}`);
    }
    return { amountMinor: a.amountMinor + b.amountMinor, currency: a.currency };
  }

  formatMoney(cents: bigint, currency: string): string {
    let currencySymbol = '$';
    if (currency.toLowerCase() === 'usd') {
      currencySymbol = '$';
    } else if (currency.toLowerCase() === 'eur') {
      currencySymbol = '€';
    } else if (currency.toLowerCase() === 'gbp') {
      currencySymbol = '£';
    }

    const isNegative = cents < 0n;
    const absCents = isNegative ? -cents : cents;

    const dollars = absCents / 100n;
    const remainder = absCents % 100n;

    const formattedDollars = dollars.toLocaleString('en-US');
    const formattedCents = remainder.toString().padStart(2, '0');

    return `${isNegative ? '-' : ''}${currencySymbol}${formattedDollars}.${formattedCents}`;
  }
}
