# Contributions

This project was completed by one person as an individual submission.

## [Your full name]
**Role:** Sole developer: product design, backend, frontend, testing, documentation and deployment.

**What I built**
- **Problem and SDG selection:** chose food waste as the problem, aligned with SDG 2 and SDG 12.3.
- **Backend (`api/`):** NestJS REST API with listing creation, reservation, collection and impact endpoints.
- **Business rules (`listings.rules.ts`):** validation of listings, the one-time reservation rule, expiry checks and the impact calculation, kept as pure functions so they can be tested in isolation.
- **Tests:** unit tests for the rules and service, plus end-to-end API tests covering the reservation conflict, validation errors, 404 responses and impact totals.
- **Frontend (`client/`):** React and TypeScript single-page app with browse, donate and impact views, typed API client and responsive styling.
- **Advanced feature:** impact dashboard that calculates kilograms rescued and estimated CO₂e avoided.
- **Documentation:** README, DEPLOYMENT.md and this file.

**Collaboration note:** All commits and decisions are my own. There were no team members, so no pull requests were made between people. Where the rubric asks for multiple contributors or code review, this individual record applies instead. If my instructor requires a different format, I will follow it.
