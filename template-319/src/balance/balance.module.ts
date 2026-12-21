import { Module } from '@nestjs/common';
import { BalanceService } from './balance.service.js';
import { BalanceResolver } from './balance.resolver.js';
import { MoneyModule } from '../utils/money.module.js';

@Module({
  providers: [BalanceResolver, BalanceService],
  imports: [MoneyModule],
})
export class BalanceModule {}
