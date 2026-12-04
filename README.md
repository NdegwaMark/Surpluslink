# SurplusLink

SurplusLink is a web app that connects bakeries, restaurants and shops with surplus food to community kitchens and food-support groups before it is thrown away. Donors post food with a pickup window. Recipients reserve it. Each completed pickup feeds an impact dashboard showing food rescued and estimated emissions avoided.

**Problem:** Edible food is wasted while people go hungry. Surplus often goes to landfill because there is no quick way to match it with an organisation that can collect it in time.

**Sustainable Development Goals**
- Zero Hunger:** food that would be wasted reaches people who need it.
- Responsible Consumption:** halving food waste at retail and consumer levels. The impact dashboard measures this.

## Live links
- https://app.netlify.com/projects/surpluslink-d3rk/deploys
- https://surpluslink-byex.onrender.com
- See [DEPLOYMENT.md](DEPLOYMENT.md) for the deployment record.

## Features
- Browse open listings that are still within their pickup window
- Post surplus food with donor, category, quantity and pickup window
- Reserve a listing. Reservation is one-time, so no two organisations can claim the same food.
- Expired listings are hidden automatically
- Mark pickups as collected through the API
- **Advanced feature – Impact dashboard:** totals kilograms rescued, completed pickups and estimated CO₂e avoided, updated live from the API
- Responsive layout for mobile and desktop
- Input validation on the server with clear error messages shown in the UI

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, plain CSS |
| Backend | NestJS 10, TypeScript, Node.js 20+ |
| Testing | Jest, ts-jest, Supertest (unit and e2e) |
| Hosting | Render (API), Netlify (client) |

## Project structure
```
surpluslink/
├── api/
│   ├── src/
│   │   ├── listings/
│   │   │   ├── listings.rules.ts          # business rules (pure functions)
│   │   │   ├── listings.rules.spec.ts     # unit tests for the rules
│   │   │   ├── listings.service.ts        # reservation and state logic
│   │   │   ├── listings.service.spec.ts   # unit tests for the service
│   │   │   ├── listings.controller.ts     # REST endpoints
│   │   │   ├── impact.controller.ts       # impact endpoint
│   │   │   └── listings.module.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── test/
│       ├── jest-e2e.json
│       └── listings.e2e-spec.ts           # end-to-end API tests
├── client/
│   └── src/
│       ├── App.tsx                        # browse, donate and impact views
│       ├── api.ts                         # typed API client
│       └── styles.css
├── README.md
├── DEPLOYMENT.md
└── CONTRIBUTIONS.md
```

## API endpoints
| Method | Path | Purpose |
|---|---|---|
| GET | `/listings` | Open listings (available and not expired) |
| POST | `/listings` | Create a listing |
| POST | `/listings/:id/reserve` | Reserve a listing, body `{ "recipient": "..." }` |
| POST | `/listings/:id/collect` | Mark a reserved listing as collected |
| GET | `/impact` | Impact totals |


## Design decisions and limitations
- **In-memory storage:** the MVP keeps data in memory. Restarting the API clears it. A production version would use PostgreSQL with transactions.
- **Concurrency:** the reservation check and update run synchronously in Node, so two requests cannot both succeed. Multiple API instances would need a database transaction.
- **Emissions estimate:** the CO₂e figure uses an assumed factor of 2.5 kg CO₂e per kg of food. It is adjustable in `listings.rules.ts` and labelled as an estimate in the UI.
- **No authentication:** anyone can post or reserve. Accounts are the next step.
- **Impaired reach;** does not reach those in need that are not connected to an organisation or lack mobile phones and internet access.


## Development note
This project was completed individually. The rubric refers to team collaboration. See [CONTRIBUTIONS.md](CONTRIBUTIONS.md) for the accurate record.
