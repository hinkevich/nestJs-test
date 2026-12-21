/*
https://docs.nestjs.com/modules
*/

import { Module } from '@nestjs/common';
import { MoneyService } from './money.service.js';

@Module({
  imports: [],
  controllers: [],
  providers: [MoneyService],
  exports: [MoneyService],
})
export class MoneyModule {}
