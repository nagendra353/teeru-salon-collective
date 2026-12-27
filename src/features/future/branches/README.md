# Future feature: multi-branch owner workspace

This feature is intentionally hidden from the Phase 1 owner navigation.

## Why it is deferred

The current branch form can create a basic location, but it does not yet provide the complete operational flow required by a salon owner:

- branch approval and rejection;
- branch-specific services, staff, hours and location;
- branch switching across Orders, Sales and Analytics;
- branch live/offline controls;
- branch isolation tests;
- archive and recovery rules.

Showing the partial feature in production would create misleading data and confuse owners.

## Existing source of truth

Do not create a second salon or branch model. Reuse:

- `businesses` for the owner organisation;
- `branches` for physical locations;
- `services.branch_id`;
- `stylists.branch_id`;
- `availability.branch_id`;
- `bookings.branch_id`;
- `sales_transactions.branch_id`.

## Re-enable checklist

1. Add branch approval API and admin screen.
2. Add branch edit/archive API; never hard-delete a branch with bookings or sales.
3. Add complete branch onboarding: address, PIN, map URL, hours, services and staff.
4. Add a persistent owner branch switcher.
5. Enforce server-side `branch.business_id = currentOwner.business_id` on every write.
6. Hide pending, rejected, suspended and archived branches from customer discovery.
7. Add the E2E isolation flow before exposing the navigation item.

## Required E2E flow

```text
Owner A signs in
  -> creates Branch A1 and Branch A2
  -> completes both profiles
  -> admin approves A1 only
  -> customer sees A1 but not A2
  -> owner switches to A1 and sees only A1 sales/bookings
  -> owner switches to A2 and sees only A2 draft data
  -> Owner B attempts A1 branch ID and receives 403
  -> archived A1 disappears from customer discovery
```

The branch feature may return to the owner navigation only after this flow passes locally and in deployment verification.
