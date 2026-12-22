import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { Balance } from './models/balance.type.js';
import { RawAccountRow } from './models/raw-account-row.type.js';
import { RawTransactionRow } from './models/raw-transaction-row.type.js';
import { AccountType } from './models/account.type.js';
import { MounthlyState } from './models/mounthly-state.type.js';
import { MoneyService } from '../utils/money.service.js';
import TransactionStatus from './entities/transaction-status.class.js';
import CreateTransactionInput, {
  TransactionType,
} from './dto/create-transaction-input.class.js';

@Injectable()
export class BalanceService {
  /**
   *
   */
  constructor(
    private readonly prismaServ: PrismaService,
    private readonly moneyService: MoneyService,
  ) {}
  async getBalance(userName: string = '') {
    const result: Balance = {
      name: userName,
      accounts: [],
      available: 'NoData',
      transactions: 0,
      monthlyStats: [],
    };
    //user accounts from db
    const userAccountsRows = await this.getUserAccounts(userName);

    if (userAccountsRows === null || userAccountsRows.length === 0) {
      return result;
    } else {
      result.name = userAccountsRows[0].name;
      result.accounts = userAccountsRows.map((acc): AccountType => {
        return {
          accId: acc.acc_id,
          currency: acc.currency,
          balance: 0n,
          available: false,
          transactions: 0,
        };
      });
    }

    //user transaction from bd
    const userTransactionsRows = await this.getUserTransactions(userName);

    if (userAccountsRows === null || userAccountsRows.length === 0) {
      return result;
    }
    //for balance
    const accBalance: Record<number, bigint> = {};
    //mouthlyAccState
    const mounthStatistic: MounthlyState[] = [];

    if (userTransactionsRows === null || userTransactionsRows.length === 0) {
      return result;
    }

    const accList: number[] = userAccountsRows.map((accRow) => accRow.acc_id);
    //init
    const countTransactions: Record<number, number> = Object.fromEntries(
      accList.map((acc) => [acc, 0]),
    );
    const moutnlyState: Record<number, MounthlyState> = {};
    //calculate transaction and balance
    if (userTransactionsRows !== null && userTransactionsRows.length > 0) {
      //one iteration
      let startDate = userTransactionsRows[0].created_at;
      //fill firt balance
      accList.forEach((acc) => {
        moutnlyState[acc] = {
          account: acc,
          month: `${startDate.getMonth() + 1}.${startDate.getFullYear()}`,
          income: 0n,
          expense: 0n,
          count: 0,
        };
        accBalance[acc] = 0n;
      });

      //add firstmonth state
      userTransactionsRows.forEach((tRow) => {
        //todo add currenct moutn to array

        if (tRow.created_at.getMonth() !== startDate.getMonth()) {
          accList.forEach((acc) => {
            mounthStatistic.push(structuredClone(moutnlyState[acc]));
            console.log('mountly acc state before rewrite', moutnlyState[acc]);
            //rewrite
            moutnlyState[acc].count = 0;
            moutnlyState[acc].month =
              `${tRow.created_at.getMonth() + 1}.${tRow.created_at.getFullYear()}`;
            moutnlyState[acc].expense = 0n;
            moutnlyState[acc].income = 0n;
            console.log('mountly acc state after rewrite', moutnlyState[acc]);
          });

          //update current momth
          startDate = tRow.created_at;
        }

        //g calculate tarnsactions and balance
        if (tRow.created_at !== null) {
          if (
            tRow.account_from !== null &&
            accList.includes(tRow.account_from)
          ) {
            //count transaction
            countTransactions[tRow.account_from]++;
            moutnlyState[tRow.account_from].count++;
            //balance
            //check status
            if (tRow.status !== 'FAILED') {
              accBalance[tRow.account_from] -= BigInt(
                Math.round(Number(tRow.amount) * 100),
              );
              //mounthly balance
              moutnlyState[tRow.account_from].expense += BigInt(
                Math.round(Number(tRow.amount) * 100),
              );
            }
          }
          if (tRow.account_to !== null && accList.includes(tRow.account_to)) {
            countTransactions[tRow.account_to]++;
            //count transaction
            moutnlyState[tRow.account_to].count++;
            //balance
            //check status
            if (tRow.status !== 'FAILED') {
              accBalance[tRow.account_to] += BigInt(
                Math.round(Number(tRow.amount) * 100),
              );

              //mounthly balance
              moutnlyState[tRow.account_to].income += BigInt(
                Math.round(Number(tRow.amount) * 100),
              );
            }
          }
        }
      });

      //last month statistic
      accList.forEach((acc) => {
        mounthStatistic.push(structuredClone(moutnlyState[acc]));
      });
    }

    //apdate result acc
    let allTransactions = 0;
    let available = '';

    result.accounts.forEach((acc, index) => {
      acc.balance = accBalance[acc.accId];
      acc.transactions = countTransactions[acc.accId];
      acc.available = acc.balance > 0n;
      allTransactions += countTransactions[acc.accId];
      available += `${index + 1}. ${acc.currency}: ${this.moneyService.formatMoney(acc.balance, acc.currency)} / `;
    });
    result.transactions = allTransactions;
    result.available = available;
    result.monthlyStats = mounthStatistic;

    // result.monthlyStats = this.mapRecordToMounthlyState(
    //   monthlyBalanceStatistic,
    return result;
  }

  async createTransaction(
    transData: CreateTransactionInput,
  ): Promise<TransactionStatus> {
    //checkdata accTo
    if (
      transData.accountTo !== null &&
      transData.accountTo !== undefined &&
      transData.accountTo > 0
    ) {
      const accExist = await this.prismaServ.account.findFirst({
        where: { id: transData.accountTo },
      });
      if (accExist === null) {
        return {
          transactionMsg: 'AccountTo not found.',
          isSuccesful: false,
        };
      }
    }
    //check accFrom
    if (
      transData.accountFrom !== null &&
      transData.accountFrom !== undefined &&
      transData.accountFrom > 0
    ) {
      const accExist = await this.prismaServ.account.findFirst({
        where: { id: transData.accountFrom },
      });
      if (accExist === null) {
        return {
          transactionMsg: 'AccountFrom not found.',
          isSuccesful: false,
        };
      }
    }
    //check parentId
    if (
      transData.parentId !== null &&
      transData.parentId !== undefined &&
      transData.parentId > 0
    ) {
      const accExist = await this.prismaServ.transaction.findFirst({
        where: { id: transData.parentId },
      });
      if (accExist === null) {
        return {
          transactionMsg: 'Parent transaction not found.',
          isSuccesful: false,
        };
      }
    }

    //Replanishment
    if (transData.transactionType === TransactionType.Replanishment) {
      if (
        transData.accountTo === null ||
        transData.accountTo === undefined ||
        transData.accountTo <= 0
      ) {
        return {
          transactionMsg: 'Invalid acc Id.',
          isSuccesful: false,
        };
      }
      //try create
      try {
        const res = await this.prismaServ.transaction.create({
          data: {
            accountFromId:
              transData.accountFrom === null ||
              transData.accountFrom === undefined ||
              transData.accountFrom <= 0
                ? null
                : transData.accountFrom,
            accountToId: transData.accountTo,
            amount: Number(transData.amount) / 100,
            status: transData.needConfirmation ? 'HELD' : 'COMPLETED',
            parentId:
              transData.parentId === null ||
              transData.parentId === undefined ||
              transData.parentId <= 0
                ? null
                : transData.accountFrom,
            createdAt: new Date(),
          },
        });
        return {
          transactionMsg: `Succes. TransactionId: ${res.id}`,
          isSuccesful: true,
        };
      } catch (err: unknown) {
        if (err instanceof Prisma.PrismaClientKnownRequestError) {
          if (err.code === 'P2003') {
            throw new BadRequestException('Referenced account does not exist.');
          }
          if (err.code === 'P2002') {
            throw new BadRequestException('Transaction already exists.');
          }
        }
        throw new InternalServerErrorException('Failed to create transaction.');
      }
    }

    //Whithdrawal and Transfer
    if (transData.transactionType === TransactionType.Transfer) {
      if (
        transData.accountTo === null ||
        transData.accountTo === undefined ||
        transData.accountTo <= 0
      ) {
        return {
          transactionMsg: 'Accountto can not be null or zero',
          isSuccesful: false,
        };
      }
    }

    if (
      transData.accountFrom === null ||
      transData.accountFrom === undefined ||
      transData.accountFrom <= 0
    ) {
      return {
        transactionMsg: 'AccountFrom can not be null or zero',
        isSuccesful: false,
      };
    }
    //check balance
    const accFromTransactions = await this.getAccTransactions(
      transData.accountFrom,
    );
    if (
      accFromTransactions === null ||
      accFromTransactions === undefined ||
      accFromTransactions.length === 0
    ) {
      return {
        transactionMsg: 'Account from is empty',
        isSuccesful: false,
      };
    }
    let accBalance = 0n;
    accFromTransactions.forEach((acc) => {
      if (acc.status !== 'FAILED' && acc.direction === 'incoming') {
        accBalance += BigInt(acc.amount * 100);
      } else {
        accBalance -= BigInt(acc.amount * 100);
      }
    });
    if (accBalance < transData.amount) {
      return {
        transactionMsg: 'Balance accountFrom less than ',
        isSuccesful: false,
      };
    }

    //try create
    try {
      const res = await this.prismaServ.transaction.create({
        data: {
          accountFromId:
            transData.accountFrom === null ||
            transData.accountFrom === undefined ||
            transData.accountFrom <= 0
              ? null
              : transData.accountFrom,
          accountToId: transData.accountTo,
          amount: Number(transData.amount) / 100,
          status: transData.needConfirmation ? 'HELD' : 'COMPLETED',
          parentId:
            transData.parentId === null ||
            transData.parentId === undefined ||
            transData.parentId <= 0
              ? null
              : transData.accountFrom,
          createdAt: new Date(),
        },
      });
      return {
        transactionMsg: `Succes. TransactionId: ${res.id}`,
        isSuccesful: true,
      };
    } catch (err: unknown) {
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2003') {
          throw new BadRequestException('Referenced account does not exist.');
        }
        if (err.code === 'P2002') {
          throw new BadRequestException('Transaction already exists.');
        }
      }
      throw new InternalServerErrorException('Failed to create transaction.');
    }
  }

  //private functions

  private async getAccTransactions(
    accId: number,
  ): Promise<RawTransactionRow[]> {
    const rows = await this.prismaServ.$queryRaw`
     SELECT id, account_from, account_to, amount, status, parent_id, created_at, 'outgoing' AS direction
FROM public.transactions as pt
WHERE  account_from = ${accId} and pt.status !='FAILED'
UNION ALL
SELECT id, account_from, account_to, amount, status, parent_id, created_at, 'incoming' AS direction
FROM public.transactions as pt
WHERE account_to = ${accId} and pt.status !='FAILED'
order by created_at asc`;
    if (rows === null || !Array.isArray(rows) || rows.length === 0) {
      return [] as RawTransactionRow[];
    }

    return rows as RawTransactionRow[];
  }

  private async getUserAccounts(
    userName: string = 'Alice',
  ): Promise<RawAccountRow[] | null> {
    const rows = await this.prismaServ.$queryRaw<
      RawAccountRow[]
    >`WITH params AS (      
 SELECT 
        ${userName}::text AS user_name
)
select u.id as user_id, a.id as acc_id, a.currency, u."name"  
from public.users u 
join public.accounts a on a.user_id = u.id 
CROSS JOIN params p
where u."name" =  p.user_name
     `;

    if (rows === null || !Array.isArray(rows) || rows.length === 0) {
      return [] as RawAccountRow[];
    }

    return rows;
  }

  private async getUserTransactions(
    userName: string = 'Alice',
  ): Promise<RawTransactionRow[]> {
    if (userName.length === 0) return [];

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const rows = await this.prismaServ.$queryRaw`
     WITH params AS (
 SELECT 
        ${userName}::text AS user_name,
        ARRAY(
            SELECT a.id 
            FROM public.accounts a
            JOIN public.users u ON u.id = a.user_id
            WHERE u.name = ${userName}
        ) AS account_ids
        
)
SELECT id, account_from, account_to, amount, status, parent_id, created_at, 'outgoing' AS direction
FROM public.transactions as pt
CROSS JOIN params p
WHERE  account_from = ANY(p.account_ids)
UNION ALL
SELECT id, account_from, account_to, amount, status, parent_id, created_at, 'incoming' AS direction
FROM public.transactions as pt
CROSS JOIN params p
WHERE account_to = ANY(p.account_ids)
order by created_at asc;
   `;
    if (rows === null || !Array.isArray(rows) || rows.length === 0) {
      return [] as RawTransactionRow[];
    }

    return rows as RawTransactionRow[];
  }
}
