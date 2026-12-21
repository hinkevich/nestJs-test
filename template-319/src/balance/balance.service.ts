import { Injectable } from '@nestjs/common';
import { CreateBalanceInput } from './dto/create-balance.input.js';
import { UpdateBalanceInput } from './dto/update-balance.input.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Balance } from './models/balance.type.js';
import { RawAccountRow } from './models/raw-account-row.type.js';
import { RawTransactionRow } from './models/raw-transaction-row.type.js';
import { AccountType } from './models/account.type.js';
import { MounthlyState } from './models/mounthly-state.type.js';
import { MoneyService } from '../utils/money.service.js';
import TransactionStatus from './entities/transaction-status.class.js';
import { Transaction } from '../generated/prisma/client.js';
import CreateTransactionInput from './dto/replenish-account-input.class.js';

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
            //balance
            accBalance[tRow.account_from] -= BigInt(
              Math.round(Number(tRow.amount) * 100),
            );
            //mounthly balance
            moutnlyState[tRow.account_from].expense += BigInt(
              Math.round(Number(tRow.amount) * 100),
            );
            moutnlyState[tRow.account_from].count++;
          }
          if (tRow.account_to !== null && accList.includes(tRow.account_to)) {
            countTransactions[tRow.account_to]++;
            //count transaction
            moutnlyState[tRow.account_to].count++;
            //balance

            accBalance[tRow.account_to] += BigInt(
              Math.round(Number(tRow.amount) * 100),
            );

            //mounthly balance
            moutnlyState[tRow.account_to].income += BigInt(
              Math.round(Number(tRow.amount) * 100),
            );
            moutnlyState[tRow.account_to].count++;
          }
        }
      });

      //last month statistic
      accList.forEach((acc) => {
        mounthStatistic.push(structuredClone(moutnlyState[acc]));
      });
    }

    console.log(accBalance);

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

  async replenischAccount(
    replenishmentData: CreateTransactionInput,
  ): Promise<TransactionStatus> {
    const result: TransactionStatus = {
      transactionStatus: 'Succesful',
      isSuccesful: false,
    };

    const res = await this.prismaServ.transaction.create({
      data: {
        accountFromId: replenishmentData.accountFrom,
        accountToId: replenishmentData.accountTo,
        amount: Number(replenishmentData.amount) / 100,
        status: 'HELD',
        parentId: replenishmentData.parentId,
        createdAt: new Date(),
      },
    });
    console.log(res);
    return result;
  }

  //private functions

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

  create(createBalanceInput: CreateBalanceInput) {
    return 'This action adds a new balance';
  }

  findAll() {
    return `This action returns all balance`;
  }

  findOne(id: number) {
    return `This action returns a #${id} balance`;
  }

  update(id: number, updateBalanceInput: UpdateBalanceInput) {
    return `This action updates a #${id} balance`;
  }

  remove(id: number) {
    return `This action removes a #${id} balance`;
  }
}
