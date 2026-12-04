import { ListingsService } from './listings.service';
import { RuleViolation } from './listings.rules';
import { NotFoundError } from './listings.service';

const NOW = new Date('2026-12-03T10:00:00Z');
const input = {
  donor: 'Java House',
  title: 'Sandwiches',
  category: 'prepared',
  quantityKg: 5,
  pickupStart: '2026-12-03T11:00:00Z',
  pickupEnd: '2026-12-03T14:00:00Z',
};

function setup() {
  const service = new ListingsService();
  service.now = () => NOW;
  return service;
}

describe('ListingsService', () => {
  it('creates a listing as available', () => {
    const listing = setup().create(input);
    expect(listing.status).toBe('available');
    expect(listing.id).toBe('lst_1');
  });

  it('lets only one recipient reserve a listing', () => {
    const service = setup();
    const { id } = service.create(input);
    service.reserve(id, 'Kibera Kitchen');
    expect(() => service.reserve(id, 'Second Recipient')).toThrow(RuleViolation);
    expect(service.reserve.bind(service, id, 'x')).toThrow('not available');
  });

  it('requires a recipient name to reserve', () => {
    const service = setup();
    const { id } = service.create(input);
    expect(() => service.reserve(id, '   ')).toThrow('recipient is required');
  });

  it('only collects listings that are reserved', () => {
    const service = setup();
    const { id } = service.create(input);
    expect(() => service.collect(id)).toThrow('only reserved listings');
    service.reserve(id, 'Kibera Kitchen');
    expect(service.collect(id).status).toBe('collected');
  });

  it('reports NotFoundError for unknown listings', () => {
    expect(() => setup().reserve('lst_999', 'Anyone')).toThrow(NotFoundError);
  });

  it('hides listings whose pickup window has expired', () => {
    const service = setup();
    service.create(input);
    service.now = () => new Date('2026-12-03T15:00:00Z');
    expect(service.findOpen()).toHaveLength(0);
  });
});
