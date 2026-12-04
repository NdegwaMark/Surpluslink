import { Module } from '@nestjs/common';
import { impactController } from './impact.controller';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';

@Module({
  controllers: [ListingsController, impactController],
  providers: [ListingsService],
})
export class ListingsModule {}
