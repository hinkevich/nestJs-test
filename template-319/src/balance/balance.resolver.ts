import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { BalanceService } from './balance.service.js';
import { Balance } from './entities/balance.entity.js';
import { CreateBalanceInput } from './dto/create-balance.input.js';
import { UpdateBalanceInput } from './dto/update-balance.input.js';
import { PrismaService } from '../prisma/prisma.service';

@Resolver(() => Balance)
export class BalanceResolver {
  constructor(
    private readonly balanceService: BalanceService,
    private readonly prismaService: PrismaService,
  ) {}

  @Mutation(() => Balance)
  createBalance(
    @Args('createBalanceInput') createBalanceInput: CreateBalanceInput,
  ) {
    return this.balanceService.create(createBalanceInput);
  }

  @Query(() => [Balance], { name: 'balance' })
  findAll() {
    return this.balanceService.findAll();
  }

  @Query(() => Balance, { name: 'balance' })
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.balanceService.findOne(id);
  }

  @Mutation(() => Balance)
  updateBalance(
    @Args('updateBalanceInput') updateBalanceInput: UpdateBalanceInput,
  ) {
    return this.balanceService.update(
      updateBalanceInput.id,
      updateBalanceInput,
    );
  }

  @Mutation(() => Balance)
  removeBalance(@Args('id', { type: () => Int }) id: number) {
    return this.balanceService.remove(id);
  }
}
