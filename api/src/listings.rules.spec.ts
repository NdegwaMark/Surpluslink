import {
  Listing,
  RuleViolation,
  calculateImpact,
  canReserve,
  validateNewListing,
  CO2E_PER_KG_FOOD,
} from './listings.rules';

const now = new Date('2026-12-03T10:00:00Z');
const base = {
  donor: 'Mama Pima Bakery',
  title: 'Day-old bread',
  category: 'bakery',
  quantityKg: 10,
  pickupStart: '2026-12-03T12:00:00Z',
  pickupEnd: '2026-12-03T15:00:00Z',
};

const listing = (overrides: Partial<Listing> = {}): Listing => ({
  id: 'lst_1',
  ...base,
  status: 'available',
  createdAt: now.toISOString(),
  ...overrides,
});

describe('validateNewListing', () => {
  it('accepts a valid listing', () => {
    expect(() => validateNewListing(base, now)).not.toThrow();
  });

  it('rejects zero or negative quantity', () => {
    expect(() => validateNewListing({ ...base, quantityKg: 0 }, now)).toThrow(RuleViolation);
    expect(() => validateNewListing({ ...base, quantityKg: -2 }, now)).toThrow(RuleViolation);
  });

  it('rejects a pickup window that ends before it starts', () => {
    expect(() =>
      validateNewListing({ ...base, pickupStart: base.pickupEnd, pickupEnd: base.pickupStart }, now),
    ).toThrow('pickupEnd must be after pickupStart');
  });

  it('rejects a pickup window that has already ended', () => {
    expect(() =>
      validateNewListing(
        { ...base, pickupStart: '2026-12-01T08:00:00Z', pickupEnd: '2026-12-01T09:00:00Z' },
        now,
      ),
    ).toThrow('already ended');
  });

  it('rejects invalid dates', () => {
    expect(() => validateNewListing({ ...base, pickupStart: 'not-a-date' }, now)).toThrow(
      'valid ISO dates',
    );
  });
});

describe('canReserve', () => {
  it('allows reserving an available, unexpired listing', () => {
    expect(() => canReserve(listing(), now)).not.toThrow();
  });

  it('blocks a second reservation of the same listing', () => {
    expect(() => canReserve(listing({ status: 'reserved' }), now)).toThrow('not available');
  });

  it('blocks reserving after the pickup window has closed', () => {
    const late = new Date('2026-12-03T16:00:00Z');
    expect(() => canReserve(listing(), late)).toThrow('expired');
  });
});

describe('calculateImpact', () => {
  it('counts only reserved and collected listings toward rescued food', () => {
    const impact = calculateImpact([
      listing({ id: 'a', quantityKg: 10, status: 'available' }),
      listing({ id: 'b', quantityKg: 4, status: 'reserved' }),
      listing({ id: 'c', quantityKg: 6, status: 'collected' }),
    ]);
    expect(impact.listingsRescued).toBe(2);
    expect(impact.listingsCompleted).toBe(1);
    expect(impact.totalKgRescued).toBe(10);
    expect(impact.co2eAvoidedKg).toBe(Math.round(10 * CO2E_PER_KG_FOOD * 10) / 10);
  });

  it('returns zeros when nothing has been rescued', () => {
    expect(calculateImpact([])).toEqual({
      listingsRescued: 0,
      listingsCompleted: 0,
      totalKgRescued: 0,
      co2eAvoidedKg: 0,
    });
  });
});
