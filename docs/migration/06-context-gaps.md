# Context Gaps and Verification Checklist

## Missing personal context

- Full personal profile.
- Education, employment and professional history.
- Skills outside the Teeru project.
- Long-term personal and business goals.
- Creative workflows and preferred tools.
- Important relationships or logistics that should be remembered.

## Missing project context

- Complete list of applications outside Teeru.
- Source repositories not present in the current workspace.
- Product metrics, customer research and launch targets.
- Formal retention/deletion policy.
- Production browser automation results for every role.
- Final decision on whether sample salon data remains in production.

## Required verification before declaring Teeru production-ready

- Consolidate the public salon API and return branch, services and hours consistently.
- Test customer discovery → detail → booking with a real approved salon.
- Test owner onboarding → pending approval → admin approval → public listing.
- Test admin rejection and owner resubmission.
- Add and verify production security headers.
- Run the complete authenticated browser suite from a clean runtime.
- Confirm database migrations and deployment versions.
