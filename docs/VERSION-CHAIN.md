# Teeru version chain

Use this record for every release.

| Version | Source commit | Local checkout | Build | Cloudflare deployment | Verification |
|---|---|---|---|---|---|
| v0.1 | `0d1b7522` | Historical | Failed: auth source contained literal newline escapes | Not released | Repaired in `d04dbf6` |
| v0.2 | `d04dbf6` | GitHub main | Pending verification | Pending | Auth signup flow corrected |
| v0.3 | TBD | Clean local checkout required | TBD | TBD | Image optimization release |

## Release rules

1. Pull the latest GitHub `main` before editing locally.
2. Record the starting commit SHA.
3. Make one focused change set.
4. Commit with a descriptive message.
5. Run tests and the production build.
6. Record the Cloudflare build ID and outcome.
7. Verify the live customer and owner flows.
8. Tag the verified commit as `vX.Y`.
9. Keep the previous tag available for rollback.

## Local working-copy rules

- The local checkout must contain the `.git` directory from the GitHub clone.
- Do not initialize a new Git repository over an existing application copy.
- Do not deploy from an uncommitted working tree.
- Keep generated build output out of source commits.
- Keep original images until the optimized release is verified.

## Migration rules

- Applied migration filenames are immutable.
- Future migrations use a unique increasing number.
- Historical duplicate numbering is documented and must not be rewritten in production.
