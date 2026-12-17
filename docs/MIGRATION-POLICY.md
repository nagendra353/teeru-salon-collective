# Teeru database migration policy

## Naming

Use one unique, increasing number per migration:

`0004_description.sql`, `0005_description.sql`, and so on.

Never reuse a number. Existing duplicate numbering must be resolved before a fresh environment is created.

## Safe migration rules

- Prefer additive changes.
- Add nullable columns before making them required.
- Backfill data in a separate step.
- Add indexes only after confirming query usage.
- Keep migrations idempotent where the D1 workflow supports it.
- Record why a migration exists in its header comment.
- Test migrations against a disposable database before production.

## Release order

1. Add the migration.
2. Apply it to the intended D1 environment.
3. Deploy the Worker code.
4. Run the smoke tests.
5. Record the migration and deployment commit together.

## Data model relationships

- A user owns a business.
- A business has a profile, hours, staff, and one or more branches.
- A branch has services.
- A booking references a customer, branch, service, date, and time.
- Customer-visible listings must be approved businesses only.
- Booking validation must use the branch opening hours, holidays, service duration, and duplicate-slot checks.

## Rollback

Do not delete production data to roll back application code. Prefer a forward migration that repairs data or restores a previous compatible behavior.
