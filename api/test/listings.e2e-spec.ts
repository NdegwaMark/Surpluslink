import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('SurplusLink API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const hoursFromNow = (h: number) => new Date(Date.now() + h * 3600_000).toISOString();
  const payload = () => ({
    donor: 'Mama Pima Bakery',
    title: 'Day-old bread',
    category: 'bakery',
    quantityKg: 12,
    pickupStart: hoursFromNow(1),
    pickupEnd: hoursFromNow(4),
  });

  it('creates a listing, shows it, and blocks a double reservation', async () => {
    const server = app.getHttpServer();
    const created = await request(server).post('/listings').send(payload()).expect(201);
    const id = created.body.id;

    const open = await request(server).get('/listings').expect(200);
    expect(open.body.map((l: { id: string }) => l.id)).toContain(id);

    await request(server)
      .post(`/listings/${id}/reserve`)
      .send({ recipient: 'Kibera Community Kitchen' })
      .expect(201);

    await request(server)
      .post(`/listings/${id}/reserve`)
      .send({ recipient: 'Someone Else' })
      .expect(400);
  });

  it('rejects an invalid listing with 400', async () => {
    await request(app.getHttpServer())
      .post('/listings')
      .send({ ...payload(), quantityKg: 0 })
      .expect(400);
  });

  it('returns 404 for an unknown listing', async () => {
    await request(app.getHttpServer())
      .post('/listings/lst_does_not_exist/reserve')
      .send({ recipient: 'Anyone' })
      .expect(404);
  });

  it('includes collected food in the impact dashboard', async () => {
    const server = app.getHttpServer();
    const created = await request(server).post('/listings').send(payload()).expect(201);
    await request(server).post(`/listings/${created.body.id}/reserve`).send({ recipient: 'Kitchen A' });
    await request(server).post(`/listings/${created.body.id}/collect`).expect(201);

    const impact = await request(server).get('/impact').expect(200);
    expect(impact.body.totalKgRescued).toBeGreaterThanOrEqual(12);
    expect(impact.body.listingsCompleted).toBeGreaterThanOrEqual(1);
    expect(impact.body.co2eAvoidedKg).toBeGreaterThan(0);
  });
});
