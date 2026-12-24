# Continuity Register

Append new entries; do not delete historical entries. Dates reflect the conversation timeline when available.

## 2026-12-20

- Owner onboarding submission was blocked by production CORS because PUT was missing from allowed methods. API CORS was updated and verified with a 204 preflight response.
- Owner resubmission was corrected to reset the business to pending and clear prior review state.
- Admin salon requests were aligned with the correct local/production API origin.
- The morning customer header baseline was identified as commit `6ec5d49` (`fix: avoid duplicate account menu highlights`).
- The active project was pushed to `origin/main` and site/API deployments were completed with explicit approval.
- Production salon review found a duplicate public salon API implementation that can omit branch and service data. Release remains blocked until consolidated.

## Historical notes

- Customer signup, login, profile and booking flows were repeatedly tested locally during development.
- Owner booking visibility, branch mapping, salon approval and account deactivation were recurring work areas.
- The user repeatedly requested local verification before deployment and preservation of the Teeru theme.
