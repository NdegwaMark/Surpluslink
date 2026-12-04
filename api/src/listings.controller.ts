import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { NewListingInput, RuleViolation } from './listings.rules';
import { ListingsService, NotFoundError } from './listings.service';

@Controller('listings')
export class ListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Get()
  findOpen() {
    return this.listings.findOpen();
  }

  @Post()
  create(@Body() body: NewListingInput) {
    return this.handle(() => this.listings.create(body));
  }

  @Post(':id/reserve')
  reserve(@Param('id') id: string, @Body() body: { recipient: string }) {
    return this.handle(() => this.listings.reserve(id, body?.recipient));
  }

  @Post(':id/collect')
  collect(@Param('id') id: string) {
    return this.handle(() => this.listings.collect(id));
  }

  private handle<T>(action: () => T): T {
    try {
      return action();
    } catch (error) {
      if (error instanceof NotFoundError) throw new NotFoundException(error.message);
      if (error instanceof RuleViolation) throw new BadRequestException(error.message);
      throw error;
    }
  }
}
