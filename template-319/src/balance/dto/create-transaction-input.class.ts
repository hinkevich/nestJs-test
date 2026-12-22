import { Field, InputType, Int, registerEnumType } from '@nestjs/graphql';
import { GraphQLBigInt } from 'graphql-scalars';
import { Transform } from 'class-transformer';
import { IsPositiveBigInt } from '../../validators/ispositivebigint.decorator.js';

function toBigIntOrRaw(value: unknown): unknown {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number' && Number.isSafeInteger(value)) {
    return BigInt(value);
  }
  if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) {
    return BigInt(value.trim());
  }
  return value;
}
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
  @Field(() => Int, { description: 'AccountId', nullable: true })
  accountTo?: number | null;
  @Field(() => Int, { description: 'AccountFrom', nullable: true })
  accountFrom?: number | null;
  @Field(() => Int, { description: 'ParentId', nullable: true })
  parentId?: number | null;
  @Field(() => GraphQLBigInt, { description: 'Amount in cent' })
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @Transform(({ value }) => toBigIntOrRaw(value))
  @IsPositiveBigInt({ message: 'Amount must be greater than zero' })
  amount!: bigint;
  @Field(() => Boolean, {
    description:
      'if true, The succesful transaction will  have  status HELD, demands approve for status "COMPLED"',
  })
  needConfirmation!: boolean;
  @Field(() => TransactionType, {
    description: 'Transaction Type: REPLANISHMENT, TRANSFER, WITHDROWAL',
  })
  transactionType!: TransactionType;
  @Field(() => Currency, {
    description: 'Currency: USD, EUR, GBD',
  })
  currency!: Currency;
}
