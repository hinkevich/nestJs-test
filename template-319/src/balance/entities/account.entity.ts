import { Field, Int, ObjectType } from '@nestjs/graphql';
import { GraphQLBigInt } from 'graphql-scalars';

@ObjectType()
export class Account {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  id!: number;
  @Field(() => String, { description: 'Example field (placeholder)' })
  currency!: string;
  @Field(() => GraphQLBigInt, { description: 'Example field (placeholder)' })
  balance!: bigint;
  @Field(() => String, { description: 'Example field (placeholder)' })
  balanceText!: string;
  @Field(() => Boolean, { description: 'Example field (placeholder)' })
  available!: boolean;
  @Field(() => Int, {
    nullable: true,
    description: 'Example field (placeholder)',
  })
  transactions!: number;
}
