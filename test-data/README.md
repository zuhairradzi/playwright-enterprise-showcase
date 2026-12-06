# test-data

Raw test data: plain files that a tester can edit without touching code.
The typed loaders in `data/` read and validate these files.

| File            | Used by                                      |
| --------------- | -------------------------------------------- |
| `users.json`    | `tests/ui/login.spec.ts`, one test per user  |
| `products.csv`  | `tests/ui/catalog.spec.ts`, one test per row |
| `bookings.json` | `data/factories/booking.factory.ts`          |

No passwords here: they come from `.env` locally or CI secrets in the pipeline.

## Per-environment overrides

A file in `env/<ENV>/` with the same name overrides the base file when `ENV=<ENV>`:

- **JSON is merged** key by key. `env/staging/users.json` only switches off one user; every other user is kept.
- **CSV is replaced** as a whole. `env/staging/products.csv` is a smaller catalogue.

The public practice sites have one environment only, so the staging overrides are kept
small and safe: in a real project they would hold staging's own accounts and catalogue.
