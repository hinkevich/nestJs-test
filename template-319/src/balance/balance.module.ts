import { Module } from '@nestjs/common';
import { BalanceService } from './balance.service.js';
import { BalanceResolver } from './balance.resolver.js';

@Module({
  providers: [BalanceResolver, BalanceService],
})
export class BalanceModule {}
