import { Field, InputType, Int, registerEnumType } from '@nestjs/graphql';
import { GraphQLBigInt } from 'graphql-scalars';
export enum TransactionType {
  None = 'NONE',
  Replanishment = 'REPLANISHMENT',
  Transfer = 'TRANSFER',
  Withdrawal = 'WITHDROWAL',
}
export enum Currency {
  None = 'NONE',
  Usd = 'USD',
  Eur = 'EUR',
  Gbp = 'GBP',
}
registerEnumType(TransactionType, {
  name: 'TransactionType',
});
registerEnumType(Currency, {
  name: 'Currency',
});

@InputType()
export default class CreateTransactionInput {
  @Field(() => Int, { description: 'AccountId' })
  accountTo!: number;
  @Field(() => Int, { description: 'AccountFrom' })
  accountFrom?: number;
  @Field(() => Int, { description: 'ParentId' })
  parentId?: number;
  @Field(() => GraphQLBigInt, { description: 'Amount in cent' })
  amount!: bigint;
  @Field(() => Boolean, {
    description:
      'if true, The succesful transaction will  have  status HELD, demands approve for status "COMPLED"',
  })
  needConfirmaytion!: bigint;
  @Field(() => TransactionType, {
    description: 'Transaction Type: REPLANISHMENT, TRANSFER, WITHDROWAL',
  })
  transactionType!: TransactionType;
  @Field(() => Currency, {
    description: 'Currency: USD, EUR, GBD',
  })
  currency!: Currency;
}
