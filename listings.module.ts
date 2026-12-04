import { Module } from '@nestjs/common';
import { ImpactController } from './impact.controller';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';

@Module({
  controllers: [ListingsController, ImpactController],
  providers: [ListingsService],
})
export class ListingsModule {}
