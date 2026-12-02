# CodeArena — Real-Time Collaborative Coding Platform

![Java 21](https://img.shields.io/badge/Java-21-365C80) ![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5-467635) ![React + TypeScript](https://img.shields.io/badge/React-TypeScript-355E86) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-41658B)

CodeArena is a full-stack software engineering portfolio project for competitive programming practice and, in later phases, collaborative coding and technical interviews. Its first usable workflow takes a developer from a searchable catalog to a problem statement, explained examples and language-specific starter code.

## Objectives and implemented features

- **Find a problem.** Search by title, combine difficulty and topic filters, sort and paginate on the server. The URL preserves the current view.
- **Understand the contract.** Each of the 30 original problems specifies stdin, stdout, constraints, resource limits and examples. The detail workspace provides read-only C++, Java and Python starters with clipboard controls.
- **Separate public and private API data.** Public detail responses project allowed fields explicitly. A database constraint restricts examples to public cases.
- **Explore the application shell.** The responsive landing page and dashboard support dark and light themes, keyboard navigation and a labeled demo workspace.

## Screenshots

The browser tests rendered these screens from the production frontend bundle using responses derived from the committed seed.

![Problems library with search, difficulty counts and topic filters](docs/screenshots/problems.png)

![Problem detail showing Relay Peaks, examples and a C++ starter](docs/screenshots/problem-detail.png)

## Architecture and repository layout

The React and TypeScript client uses Vite, Tailwind CSS and React Router. In development, Vite proxies API requests to a Java 21 Spring Boot modular monolith. Controllers delegate to services and parameterized JDBC queries. PostgreSQL stores catalog data and Flyway versions its schema. Docker Compose provisions PostgreSQL and Redis and can build the API under the optional api profile. Redis is reserved for future workloads.

| Location | Responsibility |
| --- | --- |
| frontend/ | Application shell, catalog UI, HTTP services, Playwright tests and npm lockfile |
| backend/ | Spring REST API, JDBC repository, versioned migrations, MVC and PostgreSQL tests |
| infrastructure/ | Windows initialization and smoke scripts, reproducible seed generator |
| docs/ | Architecture, API reference, schema, handoff and screenshots |
| docker-compose.yml and .env.example | Local service definitions and configuration template |

### Database and public API

Six related tables model problems, topics, topic membership, ordered test cases, explained public examples and starter code. The Phase 2 seed supplies 12 easy, 12 medium and six hard problems across 15 topics, with 90 starter templates.

**Public fixture disclosure.** The seed SQL and reference generator intentionally expose the demonstration hidden cases and expected outputs to anyone who reads this repository. Hidden means excluded from public API responses. Confidential production judge data belongs in a separate private store.

| GET endpoint | Purpose |
| --- | --- |
| `/api/v1/problems` | Published problems with combined search, filters, sorting and pagination |
| `/api/v1/problems/{slug}` | Public statement, examples, starters and neighboring problem links |
| `/api/v1/problems/stats` | Database-derived difficulty counts |
| `/api/v1/topics` | Topics and published-problem counts |
| `/api/v1/health` | PostgreSQL-backed API readiness |

See the [API contracts](docs/API_REFERENCE.md), [database schema](docs/DATABASE_SCHEMA.md) and [architecture](docs/ARCHITECTURE.md).

## Verification and known limitations

The Phase 2 frontend production build passed, as did all 17 Playwright tests and the reference check for all 270 case outputs. Browser tests use controlled HTTP responses. Maven dependency resolution and live Spring Boot, Flyway, PostgreSQL and Redis verification remain pending. The [project status](docs/PROJECT_STATUS.md) records the environment blockers.

## Development roadmap

| Milestone | Scope | Status |
| --- | --- | --- |
| Phase 1 | Foundation, UI shell, infrastructure and health endpoint | Implemented |
| Phase 2 | Database-backed problem library and read-only workspace | Implemented; live stack verification pending |
| Next | Complete live verification, then integrate Monaco and local drafts | Planned |
| Later | Identity, isolated execution, judging, collaboration, interviews, contests and AI hints | Planned |

## Clone

```powershell
git clone https://github.com/jayeshkarmodia/CodeArena.git
cd CodeArena
```

## Run on Windows

Use PowerShell from the CodeArena repository root. Install Node.js 24 LTS and Docker Desktop with Linux containers and Compose v2. The initial build needs access to Docker Hub, npm and Maven Central. The Docker startup path includes Java 21 and Maven in its build image.

### Start the database, Redis and API

```powershell
.\infrastructure\Initialize-Environment.ps1
docker compose --profile api up -d --build --wait
```

The setup script generates independent local passwords in a Git-ignored `.env` file. Re-running it preserves existing values. For manual configuration, copy `.env.example` to `.env` and fill in both password fields before starting Compose. If Windows blocks local scripts, this manual configuration also works.

### Start the frontend

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Open [the landing page](http://127.0.0.1:5173/) or [the dashboard](http://127.0.0.1:5173/app). The frontend can be explored independently while the API is offline. The footer reports the result of its most recent API check and includes a retry button.

### Verify the full stack

In a second PowerShell window at the repository root, run the following.

```powershell
.\infrastructure\Test-Stack.ps1
```

The script calls the API directly and through the Vite proxy, checks Redis for `PONG`, and checks PostgreSQL for the baseline and catalog migrations, then checks the live catalog endpoints. On the dashboard, use **Check API connection** in the footer to refresh the browserâ€™s status.

### Run Spring Boot directly during development

Install a Java 21 JDK and Maven 3.9+, set `JAVA_HOME` to the JDK folder, and check `mvn.cmd -version`. Use this path when editing Java. Run a single copy of the API on port 8080.

```powershell
.\infrastructure\Initialize-Environment.ps1
docker compose up -d --wait postgres redis
Set-Location backend
mvn.cmd test
mvn.cmd spring-boot:run
```

If the containerized API is already running, stop it first with `docker compose --profile api stop api`. The backend reads the root `.env` when launched from either the repository root or `backend/`.

### Tests and builds

| Check | Working directory | PowerShell command |
| --- | --- | --- |
| TypeScript and Vite production build | `frontend` | `npm.cmd run build` |
| Install Chromium for UI tests (once) | `frontend` | `npx.cmd playwright install chromium` |
| Production UI browser tests, including a fresh build | `frontend` | `npm.cmd test` |
| Spring MVC contract tests and executable JAR | `backend` | `mvn.cmd verify` |
| Live service integration | Repository root | `.\infrastructure\Test-Stack.ps1` |

To use an installed Chrome for the test suite, set `$env:PW_CHANNEL = 'chrome'` before `npm.cmd test`. The browser suite loads the actual built assets directly and controls API responses. The Java tests use the actual controller, service and error handling with a mocked JDBC collaborator. The full-stack script requires running services.

### Configuration

| Variable | Used by | Purpose |
| --- | --- | --- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Compose and Spring | Database name, account and local password |
| `POSTGRES_PORT`, `REDIS_PORT` | Compose | Loopback host ports, default 5432 and 6379 |
| `REDIS_PASSWORD` | Redis | Local cache password |
| `API_PORT` | Spring or Compose host binding | Host API port, default 8080 |
| `API_PROXY_TARGET` | Vite | Development API target, default `http://127.0.0.1:8080` |
| `CORS_ALLOWED_ORIGINS` | Spring | Comma-separated allowed browser origins for cross-origin GET requests |
| `DATABASE_URL` | Spring running on host | Optional JDBC URL override for an existing PostgreSQL instance |
| `VITE_API_BASE_URL` | Frontend build | Optional public API origin for separately hosted static builds |

If you change the API port, update `API_PROXY_TARGET` and pass the new `-ApiUrl` to the smoke test. Restart Vite after editing `.env`. Browser-exposed variables with the `VITE_` prefix must contain public values only. The production SPA needs an `index.html` fallback for application routes and either a same-origin `/api` reverse proxy or a configured API origin.

### Troubleshooting and shutdown

- **API unavailable** â€” Check `docker compose --profile api ps` and `docker compose logs api postgres`. Verify both health URLs with the smoke test and retry from the dashboard.
- **PostgreSQL rejects credentials** â€” The PostgreSQL image sets credentials when it first initializes its data volume. Keep the original local credentials or update the database role and matching environment settings together.
- **First Maven build stops before compilation** â€” Verify Maven Central is reachable or configure your organization's approved Maven mirror. Building from a cold cache needs dependency downloads.
- **Port already in use** â€” Change the relevant host port in `.env`. Vite uses strict port 5173 so the documented origin stays consistent.
- **Stop** â€” Press Ctrl+C in the frontend and any foreground Java terminal. Run `docker compose --profile api down` at the repository root. Named volumes retain local data.

See [the architecture](docs/ARCHITECTURE.md) and [the phase handoff](docs/PROJECT_STATUS.md) for implementation boundaries and verification status.


## Phase 2 verification

From the repository root, run `python -B infrastructure/catalog/build_seed.py --check` to reproduce all seed outputs. Run `npm.cmd test` in frontend for browser contracts. Its test-only SQLite fixture reads the public projection of V3. The production bundle calls the Spring API.

To exercise real SQL, start the PostgreSQL Compose service and configure the backend environment as above. In backend run the following against a disposable database containing the initial seed. Flyway applies the migrations before the suite and each test rolls back its changes.

```powershell
$env:CODEARENA_POSTGRES_TEST='true'
mvn.cmd verify
Remove-Item Env:CODEARENA_POSTGRES_TEST
```
