import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export default class TransactionStatus {
  @Field(() => String, { description: 'Example field (placeholder)' })
  transactionStatus!: string;
  @Field(() => Boolean, { description: 'Example field (placeholder)' })
  isSuccesful!: boolean;
  // ... your code goes here
}
