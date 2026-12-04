import { Module } from '@nestjs/common';
import { ListingsModule } from './listings.module';

@Module({
  imports: [ListingsModule],
})
export class AppModule {}
