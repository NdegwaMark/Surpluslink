Test suite
# SurplusLink: Test Coverage

This document explains the test suite for the SurplusLink API: what is tested, why, and how to run it. It is kept separate from the code repository.

## How to run
From the `api/` folder:
```bash
npm install
npm test            # unit tests (service, rules, controller)
npm run test:e2e    # end-to-end tests (full HTTP flow)
```

## Test files
| File | Type | Purpose |
|---|---|---|
| `src/listings/listings.rules.spec.ts` | Unit | Validation, reservation and expiry rules, impact maths |
| `src/listings/listings.service.spec.ts` | Unit | Reservation and collection state changes, impact totals |
| `src/listings/listings.controller.spec.ts` | Unit | Mapping of domain errors to HTTP 400 and 404 |
| `test/listings.e2e-spec.ts` | End-to-end | Full HTTP flow through the running NestJS app |

## Why these tests (risk-based)
The riskiest logic is the logic where a mistake would cause real harm: food going to two organisations, food going to nobody, or misleading impact figures. The tests focus there rather than on trivial getters.

| Risk | What could go wrong | Where it is tested |
|---|---|---|
| Invalid listings | Zero or negative quantity, reversed or invalid dates, blank fields | `listings.rules.spec.ts`; e2e `rejects ...` |
| Double reservation | Two organisations both collect the same food | `listings.service.spec.ts`; e2e `blocks a double reservation` |
| Late reservation | Food reserved after the pickup window has closed | `listings.rules.spec.ts`; `listings.service.spec.ts`; e2e browse filter |
| Invalid collection | Food marked collected without a reservation, or collected twice | `listings.service.spec.ts`; e2e `refuses collection ...` |
| Error mapping | Wrong HTTP status, so the client can't show a useful message | `listings.controller.spec.ts`; e2e |
| Misleading impact | Unreserved or uncollected food counted as rescued | `listings.service.spec.ts`; `listings.rules.spec.ts` |
| Stale browse list | Expired food still shown to recipients | e2e `hides a listing from browse once its pickup window has closed` |

## Test cases
**Unit: rules** (`listings.rules.spec.ts`)
- accepts a valid listing
- rejects zero or negative quantity
- rejects a pickup window that ends before it starts
- rejects a pickup window that has already ended
- rejects invalid dates
- allows reserving an available, unexpired listing
- blocks a second reservation of the same listing
- blocks reserving after the pickup window has closed
- counts only reserved and collected listings toward rescued food
- returns zeros when nothing has been rescued

**Unit: service** (`listings.service.spec.ts`)
- creates a listing as available
- lets only one recipient reserve a listing
- requires a recipient name to reserve
- only collects listings that are reserved
- reports NotFoundError for unknown listings
- hides listings whose pickup window has expired
- cannot collect an available listing that was never reserved
- cannot collect a listing twice
- cannot reserve a listing after its pickup window has closed
- does not count unreserved listings in impact totals
- throws NotFoundError when collecting an unknown listing

**Unit: controller** (`listings.controller.spec.ts`)
- maps a rule violation on create to 400
- maps an unknown listing on reserve to 404
- maps a missing recipient on reserve to 400
- maps an illegal collect to 400

**End-to-end** (`test/listings.e2e-spec.ts`)
- creates a listing, shows it, and blocks a double reservation
- rejects an invalid listing with 400
- returns 404 for an unknown listing
- includes collected food in the impact dashboard
- rejects a listing whose pickup window ends before it starts (400)
- rejects a listing with a missing donor name (400)
- refuses collection of a listing that was never reserved (400)
- refuses reservation without a recipient name (400)
- refuses collection of an unknown listing (404)
- hides a listing from browse once its pickup window has closed

## Known gaps
- **No frontend tests.** The React client is verified manually. Adding component tests would be the next step.
- **Expiry test is timing-based.** It waits about 1.6 seconds for a short window to close. This is reliable but slightly slow. Fake timers would be cleaner.
- **In-memory state.** Tests share the in-process store within each test file. Each file creates its own app, so state does not leak between files.
- **Concurrency is not stress-tested.** The double-reservation guarantee relies on Node's single-threaded execution. A load test would be needed for a multi-server deployments.

