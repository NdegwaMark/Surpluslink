// Pure business rules for SurplusLink. No framework code here, so these are easy to test.

export type ListingStatus = 'available' | 'reserved' | 'collected';

export interface Listing {
  id: string;
  donor: string;
  title: string;
  category: string;
  quantityKg: number;
  pickupStart: string;
  pickupEnd: string;
  status: ListingStatus;
  recipient?: string;
  createdAt: string;
}

export interface NewListingInput {
  donor: string;
  title: string;
  category: string;
  quantityKg: number;
  pickupStart: string;
  pickupEnd: string;
}

export interface Impact {
  listingsRescued: number;
  listingsCompleted: number;
  totalKgRescued: number;
  co2eAvoidedKg: number;
}

export class RuleViolation extends Error {}

// Assumed emissions avoided per kg of food not wasted (kg CO2e).
// This is an adjustable estimate for the dashboard, not a measured value.
export const CO2E_PER_KG_FOOD = 2.5;

export function validateNewListing(input: NewListingInput, now: Date): void {
  if (!input.donor?.trim()) throw new RuleViolation('donor is required');
  if (!input.title?.trim()) throw new RuleViolation('title is required');
  if (!input.category?.trim()) throw new RuleViolation('category is required');
  if (!(Number(input.quantityKg) > 0)) throw new RuleViolation('quantityKg must be greater than 0');

  const start = new Date(input.pickupStart);
  const end = new Date(input.pickupEnd);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new RuleViolation('pickup times must be valid ISO dates');
  }
  if (end <= start) throw new RuleViolation('pickupEnd must be after pickupStart');
  if (end <= now) throw new RuleViolation('pickup window has already ended');
}

export function isOpen(listing: Listing, now: Date): boolean {
  return listing.status === 'available' && new Date(listing.pickupEnd) > now;
}

export function canReserve(listing: Listing, now: Date): void {
  if (listing.status !== 'available') throw new RuleViolation('listing is not available');
  if (new Date(listing.pickupEnd) <= now) throw new RuleViolation('pickup window has expired');
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function calculateImpact(listings: Listing[]): Impact {
  const rescued = listings.filter((l) => l.status !== 'available');
  const completed = listings.filter((l) => l.status === 'collected');
  const totalKg = rescued.reduce((sum, l) => sum + l.quantityKg, 0);
  return {
    listingsRescued: rescued.length,
    listingsCompleted: completed.length,
    totalKgRescued: round1(totalKg),
    co2eAvoidedKg: round1(totalKg * CO2E_PER_KG_FOOD),
  };
}
