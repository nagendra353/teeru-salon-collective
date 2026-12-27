# Teeru owner platform

## Source of truth

| Concern | Existing source | Extension | Owner | Admin | Customer |
|---|---|---|---|---|---|
| Salon organisation | `businesses` | no duplicate salon table | manage own business | approve/suspend | discover approved live branches |
| Physical location | `branches` | no duplicate branch table | list/create branches | approve | book a branch |
| Online order | `bookings` | completion creates a sale | accept/complete | inspect | create/cancel |
| Sales reporting | `sales_transactions` | one ledger for online/offline | read own, create offline | future reporting | no write access |
| Owner AI usage | `owner_ai_wallets`, `owner_ai_credit_ledger` | immutable allocation/audit | read balance/use credits | allocate with note | customer credits remain separate |

## Phase order

1. **Foundation**: migration `0012_owner_platform_foundation.sql`, ownership checks, sales and owner-credit APIs.
2. **Owner workspace**: sales summary, offline sale form, AI balance/packages, branch switcher.
3. **Admin operations**: owner credit allocation, sales overview, branch approval, audit views.
4. **Customer alignment**: only approved/live branches appear; online booking completion contributes to the shared sales ledger.
5. **E2E gate**: auth guard, customer booking, owner completion/offline sale, admin allocation, multi-branch isolation.

## API contracts

- `GET /api/teeru/owner/branches`
- `POST /api/teeru/owner/branches`
- `GET /api/teeru/owner/sales?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `POST /api/teeru/owner/sales` with `{ branchId, description, amountMinor, transactionDate }`
- `GET /api/teeru/owner/ai-credits`
- `POST /api/teeru/admin/owner/ai-credits` with `{ businessId, delta, note }`

## AI credit rule

One successful generated image consumes one credit. Failed generation must refund any reservation. The initial owner packages are an admin catalogue decision, not a second wallet implementation:

| Package | Credits | Suggested price | Approx. generation cost |
|---|---:|---:|---:|
| Starter | 10 | ₹59 | ₹40 |
| Growth | 20 | ₹109 | ₹80 |
| Pro | 50 | ₹249 | ₹200 |

Do not expose a “paid” badge until payment/reconciliation exists. In the first phase, admin allocation is the operational control.

## Definition of done per phase

- No new table duplicates an existing concern.
- Every write checks role and business/branch ownership server-side.
- Customer visibility uses approved + live branch rules.
- Build passes.
- E2E tests cover the role boundary and persistence, not just button visibility.
- Deploy only with `bun x nitro deploy --prebuilt` for this Nitro project.
