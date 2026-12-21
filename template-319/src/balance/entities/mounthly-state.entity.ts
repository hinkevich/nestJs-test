import { Field, ObjectType } from '@nestjs/graphql';
import { GraphQLBigInt } from 'graphql-scalars';

@ObjectType()
export class MounthlyStateEntity {
  @Field(() => Number, { description: 'Example field (placeholder)' })
  account?: number;
  @Field(() => String, { description: 'Example field (placeholder)' })
  month?: string;
  @Field(() => GraphQLBigInt, { description: 'Example field (placeholder)' })
  income?: bigint;
  @Field(() => GraphQLBigInt, { description: 'Example field (placeholder)' })
  expense?: bigint;
  @Field(() => Number, { description: 'Example field (placeholder)' })
  count?: number;
}
