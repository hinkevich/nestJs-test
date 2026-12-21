import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Account } from './account.entity.js';
import { MounthlyStateEntity } from './mounthly-state.entity.js';
//import { KeyedMonthlyStates } from './keyed-monthly-states.entity.js';

@ObjectType()
export class Balance {
  @Field(() => String, { description: 'Account name' })
  name?: string;
  @Field(() => [Account], { description: 'Example field (placeholder)' })
  accounts?: Account[];
  @Field(() => String, { description: 'Example field (placeholder)' })
  available?: string;
  @Field(() => Int, { description: 'Example field (placeholder)' })
  transactions?: number;
  @Field(() => [MounthlyStateEntity], {
    description: 'Example field (placeholder)',
  })
  monthlyStats?: MounthlyStateEntity[];
}
