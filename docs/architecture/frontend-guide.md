# Frontend Guide

The frontend is a TanStack Start application.

## Where to work

- Pages and route loaders: `src/routes/`.
- Shared navigation and role headers: `src/components/site/`.
- Auth forms: `src/components/auth/`.
- Generic controls: `src/components/ui/`.
- Demo content: `src/data/`.
- Images: `src/assets/` or `public/images/` depending on whether the asset is imported or served by URL.

## Role boundaries

- Public/customer UI must not inherit owner navigation.
- Owner UI uses owner-specific routes and header components.
- Admin UI uses admin-specific routes and must remain API-protected.

## Frontend checklist

- Keep the Teeru theme and responsive behaviour.
- Preserve accessible labels and keyboard navigation.
- Add loading, empty and error states.
- Test customer, owner and admin paths separately.
- Confirm production assets are generated after a build.
