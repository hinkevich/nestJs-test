import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { BalanceService } from './balance.service.js';
import { Balance } from './entities/balance.entity.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Account } from './entities/account.entity.js';
import { MoneyService } from '../utils/money.service.js';
import { MounthlyStateEntity } from './entities/mounthly-state.entity.js';

import GetBalance from './dto/get-balance.class.js';
import CreateTransactionInput, {
  TransactionType,
} from './dto/create-transaction-input.class.js';
import TransactionStatus from './entities/transaction-status.class.js';
import { BadRequestException } from '@nestjs/common';

@Resolver(() => Balance)
export class BalanceResolver {
  constructor(
    private readonly balanceService: BalanceService,
    private readonly prismaService: PrismaService,
    private readonly moneyService: MoneyService,
  ) {}

  @Mutation(() => TransactionStatus)
  async createTransaction(
    @Args('createTransactionInput') createTransaction: CreateTransactionInput,
  ) {
    if (
      createTransaction.transactionType === TransactionType.Replanishment &&
      (createTransaction.accountTo === undefined ||
        createTransaction.accountTo === null ||
        createTransaction.accountTo <= 0)
    ) {
      throw new BadRequestException(
        'For this transaction you need to specify accountTo',
      );
    }

    if (
      createTransaction.transactionType === TransactionType.Withdrawal &&
      (createTransaction.accountFrom === undefined ||
        createTransaction.accountFrom === null ||
        createTransaction.accountFrom <= 0)
    ) {
      throw new BadRequestException(
        'For this transaction you need to specify accountFrom',
      );
    }
    if (
      createTransaction.transactionType === TransactionType.Transfer &&
      (createTransaction.accountFrom === undefined ||
        createTransaction.accountFrom === null ||
        createTransaction.accountFrom <= 0 ||
        createTransaction.accountTo === undefined ||
        createTransaction.accountTo === null ||
        createTransaction.accountTo <= 0)
    ) {
      throw new BadRequestException(
        'For this transaction you need to specify accountFrom and accountTo',
      );
    }

    await this.balanceService.createTransaction(createTransaction);

    const result: TransactionStatus = {
      transactionMsg: '',
      isSuccesful: false,
    };

    console.log(createTransaction);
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
