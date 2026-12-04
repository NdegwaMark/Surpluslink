import { Injectable } from '@nestjs/common';
import {
  Impact,
  Listing,
  NewListingInput,
  RuleViolation,
  calculateImpact,
  canReserve,
  isOpen,
  validateNewListing,
} from './listings.rules';

export class NotFoundError extends Error {}

// In-memory store for the MVP. Data resets when the server restarts.
@Injectable()
export class ListingsService {
  // Overridable clock so tests can control time.
  now: () => Date = () => new Date();

  private readonly listings = new Map<string, Listing>();
  private sequence = 0;

  create(input: NewListingInput): Listing {
    const now = this.now();
    validateNewListing(input, now);

    this.sequence += 1;
    const listing: Listing = {
      id: `lst_${this.sequence}`,
      donor: input.donor.trim(),
      title: input.title.trim(),
      category: input.category.trim(),
      quantityKg: Number(input.quantityKg),
      pickupStart: new Date(input.pickupStart).toISOString(),
      pickupEnd: new Date(input.pickupEnd).toISOString(),
      status: 'available',
      createdAt: now.toISOString(),
    };
    this.listings.set(listing.id, listing);
    return listing;
  }

  findOpen(): Listing[] {
    const now = this.now();
    return [...this.listings.values()].filter((l) => isOpen(l, now));
  }

  // Node runs this synchronously, so two requests cannot both pass the
  // status check. A multi-instance deployment would need a database transaction.
  reserve(id: string, recipient: string): Listing {
    const listing = this.require(id);
    if (!recipient?.trim()) throw new RuleViolation('recipient is required');
    canReserve(listing, this.now());
    listing.status = 'reserved';
    listing.recipient = recipient.trim();
    return listing;
  }

  collect(id: string): Listing {
    const listing = this.require(id);
    if (listing.status !== 'reserved') {
      throw new RuleViolation('only reserved listings can be collected');
    }
    listing.status = 'collected';
    return listing;
  }

  impact(): Impact {
    return calculateImpact([...this.listings.values()]);
  }

  private require(id: string): Listing {
    const listing = this.listings.get(id);
    if (!listing) throw new NotFoundError(`listing ${id} not found`);
    return listing;
  }
}
