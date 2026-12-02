# Architecture

## Runtime boundaries

CodeArena has a Vite-built React client and one Spring Boot application. PostgreSQL owns durable data. Redis is provisioned for a later cache or queue consumer. The health and public catalog endpoints share the versioned API.

| Request path | Owner | Behavior |
| --- | --- | --- |
| `/` | React landing page | Brand, illustrative editor and introductions to the planned modules |
| `/app` | React application layout | Dashboard with deterministic sample progress and activity |
| `/app/:module` | React Router | Problems library and seven future modules |
| `GET /api/v1/health` | Spring Boot | Checks PostgreSQL with `SELECT 1`, then returns current readiness |
| Unknown client route | React Router | Recovery page with a link to the overview |

During development the browser requests the API from its frontend origin. Vite forwards `/api` requests to `API_PROXY_TARGET`. The containerized API reaches PostgreSQL on the Compose network at `postgres:5432`. A host-run API uses the published PostgreSQL port. Redis runs independently of API readiness.

## Frontend

| Directory under `frontend/src` | Responsibility |
| --- | --- |
| `pages/`, `layouts/` | Public page, dashboard, module previews, shared shell and responsive navigation |
| `components/` | Brand, theme control, sample editor, activity chart and decorative hero artwork |
| `data/` | Deterministic demo fixtures and typed module definitions |
| `hooks/`, `services/` | Theme preference, health request lifecycle, HTTP response validation |
| `types/`, `utils/` | Shared domain types and display-only syntax highlighting |

The design uses Tailwind CSS, theme variables and Lucide icons. The HTML bootstrap restores the browserâ€™s saved theme before React mounts. Both the application header and Settings update the same preference. Desktop sidebar width is also persisted locally. The mobile drawer uses a native modal dialog for focus containment and Escape handling.

The room preview displays static code. Switching files selects another fixture. The dashboard reads its data directly from `demo.ts`. The health indicator is independent and can show checking, connected or unavailable. Requests time out after five seconds. Unmounting the shell cancels its request.

## Backend

The application entry point is `dev.codearena.CodeArenaApplication`. Controllers delegate to services. DTOs define the public response. The `config` package configures CORS. The `exceptions` package provides global MVC handling with Springâ€™s RFC 9457 Problem Details support. `entities` and `repositories` are persistence package boundaries. The catalog repository maps JDBC projections directly to immutable records.

`HealthController` delegates to `HealthService`, which obtains a JDBC connection and queries PostgreSQL. A successful response is uncached JSON.

```json
{
  "service": "codearena-api",
  "status": "UP",
  "checkedAt": "2026-12-01T12:00:00Z"
}
```

At runtime, database failures return HTTP 503 with a problem document. Unexpected application failures return HTTP 500 with a generic detail. MVC supplies standard responses for unsupported methods and missing resources. A startup migration failure prevents the server from becoming ready.

Flyway owns schema changes. V1 creates the application schema `codearena`. Migration history is pinned to `public.flyway_schema_history`. Future migrations should explicitly qualify application tables with `codearena.` and receive a new version number.

## Phase boundaries

The modular monolith keeps one Java build, one process and one database migration history. Redis is available for future work without adding a Redis client to the API now. Monaco, WebSockets, account handling, judging, subprocesses and AI provider integrations belong to later milestones. Browser state and demo fixtures can be replaced feature by feature as real APIs are introduced.

## Catalog read path

The Problems route owns URL state and debounces title searches. The detail route loads one published slug. Components call typed HTTP services through a cancellable hook with a ten-second timeout and stale-result protection. Adjacent problem links follow published problem numbers. The starter preview receives a public detail DTO and can be replaced independently.

Spring routes delegate to ProblemService for validation and read-only repeatable-read transactions. ProblemRepository binds query values through named JDBC parameters and uses an allowlist for sort expressions. Page counts and row reads share a snapshot. Topics for a page are projected in SQL within one list statement. Detail uses one header query and two fixed child queries. The database enforces public example relationships; public DTOs omit private case fields.

See [schema](DATABASE_SCHEMA.md) and [API](API_REFERENCE.md).
