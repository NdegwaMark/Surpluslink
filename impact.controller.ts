import { Controller, Get } from '@nestjs/common';
import { ListingsService } from './listings.service';

@Controller('impact')
export class ImpactController {
  constructor(private readonly listings: ListingsService) {}

  @Get()
  get() {
    return this.listings.impact();
  }
}
