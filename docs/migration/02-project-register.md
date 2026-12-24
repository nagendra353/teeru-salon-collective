# Project Register

## Teeru Salon Collective

**Status:** Partially developed and deployed; release readiness still requires final production verification.

**Purpose:** A salon discovery and booking platform for Hyderabad with separate customer, salon-owner and admin experiences.

**Intended users:** Customers, salon owners and Teeru administrators.

## Main product areas

- Public landing and salon discovery.
- Customer signup, login, profile, bookings and Teeru Points.
- AI hairstyle preview.
- Salon-owner signup, onboarding, listing details, services, staff, map directions and booking dashboard.
- Admin dashboard, salon approval/rejection and customer administration.

## Current known release blocker

The public site's `/api/teeru/salons` route has a separate older implementation from the API Worker. It can return approved salons without branch IDs, services or hours, even though the API Worker has that data. This can make a visible salon's booking flow unavailable. The route implementations need to be consolidated before final release.

## Product decisions recorded

- Customer, owner and admin headers should remain distinct.
- The Teeru visual theme should remain consistent across roles.
- Owner branch information should load automatically from the authenticated owner account.
- Customer-facing map directions should be available for approved salons.
- Permanent account deletion was not added; deactivation is preferred until a retention policy exists.
