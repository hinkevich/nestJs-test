import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { BalanceService } from './balance.service.js';
import { Balance } from './entities/balance.entity.js';
import { CreateBalanceInput } from './dto/create-balance.input.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Account } from './entities/account.entity.js';
import { MoneyService } from '../utils/money.service.js';
import { MounthlyStateEntity } from './entities/mounthly-state.entity.js';

import GetBalance from './dto/get-balance.class.js';
import CreateTransactionInput from './dto/replenish-account-input.class.js';
import TransactionStatus from './entities/transaction-status.class.js';

@Resolver(() => Balance)
export class BalanceResolver {
  constructor(
    private readonly balanceService: BalanceService,
    private readonly prismaService: PrismaService,
    private readonly moneyService: MoneyService,
  ) {}

  @Mutation(() => TransactionStatus)
  replenishAccount(
    @Args('replenishAccountInput') replenishAccInput: CreateTransactionInput,
  ) {
    const result: TransactionStatus = {
      transactionStatus: '',
      isSuccesful: false,
    };

    console.log(replenishAccInput);
    return result;
  }

  @Query(() => Balance, { name: 'balance' })
  async getBalance(@Args('GetBalance') getBalance: GetBalance) {
    const res = await this.balanceService.getBalance(getBalance.name);
    //mapping for prettier output
    const accounts: Account[] = res.accounts.map((acc): Account => {
      return {
        id: acc.accId,
        currency: acc.currency,
        balance: acc.balance,
        balanceText: this.moneyService.formatMoney(acc.balance, acc.currency),
        available: acc.available,
        transactions: acc.transactions,
      };
    });

    const result: Balance = {
      name: res.name,
      accounts: accounts,
      available: res.available,
      transactions: res.transactions,
      monthlyStats: res.monthlyStats.map((mounthStat): MounthlyStateEntity => {
        return {
          account: mounthStat.account,
          month: mounthStat.month,
          income: mounthStat.income,
          expense: mounthStat.expense,
          count: mounthStat.count,
        };
      }),
    };

    return result;
  }
}
