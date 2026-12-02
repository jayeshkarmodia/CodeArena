# CodeArena handoff · Phase 2

Repository: [jayeshkarmodia/CodeArena](https://github.com/jayeshkarmodia/CodeArena). Primary development branch: `main`. The `v0.2.0` checkpoint designates the Phase 2 catalog implementation. Live backend and infrastructure verification remains pending.

All seeded hidden cases, expected outputs and reference calculations are public demonstration fixtures visible to repository readers. The API exposes only public examples.

## Implemented

The Problems module now reads from the database. It supports combined title, difficulty and topic filters, six sort orders, URL state, server pagination and cancellable requests. Each published problem has a read-only workspace with examples, language selection, clipboard actions, limits and neighboring problem links. The Phase 1 overview continues to show labeled demonstration data.

V2 defines the normalized catalog and V3 seeds 30 original problems (12 easy, 12 medium, six hard), 60 explained public examples, 210 hidden cases and 90 language starters. Restarting the application uses Flyway history. Public example queries use explicit DTOs and a public-only relational constraint.

## Verification

| Check | Result on this machine |
| --- | --- |
| TypeScript and Vite production build | Passed. |
| Playwright | All 17 passed: 11 Phase 1 regression scenarios and six catalog scenarios, including opening all 30 detail routes. Tests render the production build and intercept HTTP with public data projected from the V3 seed in a test-only SQLite database. |
| Reference generator | Passed recalculation and full file comparison for all 270 cases. |
| Java source | All 15 Java files parsed using Java 21 language rules on JDK 23.0.2. |
| Maven tests and build | Maven 3.9.16 was present. The Spring Boot 3.5.16 parent was absent from cache and Maven Central DNS resolution failed before compilation. A Java 21 installation was unavailable. |
| Real PostgreSQL, Flyway, Redis, health and catalog smoke check | Docker CLI and PostgreSQL were unavailable. The direct health request in Test-Stack.ps1 failed with a Windows socket access restriction. Live SQL and Spring API behavior remain unverified. |

Browser screenshots from the seed-backed test run are in [Problems](screenshots/problems.png) and [Problem detail](screenshots/problem-detail.png). The screenshot run used a 1440-pixel desktop viewport. Mobile layout and light theme were also exercised at 360 pixels.

## Important files

| Files | Responsibility |
| --- | --- |
| backend/src/main/resources/db/migration/V2__problem_catalog.sql and V3__seed_problem_catalog.sql | Constraints, relations, immutable initial data |
| infrastructure/catalog/build_seed.py | Authoring, independent worked example checks and deterministic seed generation |
| backend/src/main/java/dev/codearena/controllers/ProblemController.java | Four public catalog routes |
| services/ProblemService.java, repositories/ProblemRepository.java, dto/Catalog.java under the Java package | Validation, stable transactional queries and allowlisted public shapes |
| frontend/src/pages/Problems.tsx and ProblemDetail.tsx | List and detail routes |
| frontend/src/components/CatalogControls.tsx and StarterPreview.tsx | Filters, table, states, examples and replaceable editor preview |
| frontend/src/services/catalog.ts and hooks/useCatalogRequest.ts | HTTP contract, timeout, cancellation and retry |
| backend/src/test/java/dev/codearena/CatalogContractTest.java and CatalogPostgresTest.java | Mocked MVC validation and opt-in real database coverage |
| frontend/tests/catalog.spec.ts and catalog-fixture.ts | Browser contracts, seed-backed test fixture and reproducible screenshots |
| infrastructure/Test-Stack.ps1 | Real direct/proxied health, database and public endpoint checks |

## Next milestone

First run the full-stack smoke check and opt-in PostgreSQL tests from the README on a connected machine. Then introduce a focused editor milestone: mount Monaco on the existing detail page, support language-specific local drafts and reset-to-starter behavior. Execution and judging should remain a separate milestone.

Authentication, personal progress, executing code, submissions, collaboration, interviews, contests and AI assistance remain pending. Limits and starter templates describe the future judging contract.

