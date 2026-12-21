import { Field, InputType } from '@nestjs/graphql';

@InputType()
export default class GetBalance {
  @Field(() => String, { description: 'Account name' })
  name!: string;
}
