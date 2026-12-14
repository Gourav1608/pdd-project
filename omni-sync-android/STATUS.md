# Android/API prototype status

This folder was copied from the separate `omni-sync-android` local repository into `pdd-project` as requested. It is an **unverified prototype**, not a working Android release or production-ready backend.

## Known blockers before it can build or be used

- Kotlin API models contain duplicate declarations (including order/status/mode/pagination types); Android sources also reference missing or mismatched APIs/DAOs and have not passed Gradle compilation.
- The backend has not passed runtime or API tests. It includes placeholder auth/order behavior, a process-local kill-switch state, and incomplete persistence paths.
- The `docker-compose.yml` currently starts FastAPI without running Alembic migrations; the schema/init path needs to be made consistent.
- The existing web app in the repository still uses its Next.js routes and MongoDB models. It is **not yet switched to** this FastAPI/PostgreSQL backend, so the two clients do not currently share data.
- There is no Gradle wrapper or Appium test suite in this folder.

Do not use this prototype with live broker credentials or real trades. First make the Kotlin project compile, run backend migrations/tests, add authentication and authorization, and verify both clients against a dedicated test database. Keep API secrets out of the app and repository.