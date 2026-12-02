# Catalog API

The public API is read-only. All paths below are relative to `/api/v1`. Only published problems contribute to public listings and statistics.

| GET path | Response |
| --- | --- |
| `/problems` | Object with `items`, filtered `total`, one-based `page` and `size` |
| `/problems/{slug}` | Public problem summary, statement, examples, limits, starters and neighboring published slugs |
| `/problems/stats` | Database counts named `total`, `easy`, `medium` and `hard` |
| `/topics` | Array of `{slug, name, count}`, alphabetized by name; count includes published problems only |
| `/health` | PostgreSQL-backed readiness and check timestamp |

## List parameters

| Parameter | Default | Accepted values |
| --- | --- | --- |
| q | empty | Literal case-insensitive substring of the title, up to 120 characters |
| difficulty | empty | EASY, MEDIUM, HARD |
| topic | empty | Lowercase hyphenated topic slug, up to 120 characters |
| page | 1 | Positive integer |
| size | 10 | Integer from 1 to 50 |
| sort | number | number, title, difficulty |
| direction | asc | asc, desc |

Filters combine with AND. Difficulty ordering progresses from easy through hard. Equal sort keys use ascending problem number. Empty matches and pages past the last page return HTTP 200 with an empty array.

```http
GET /api/v1/problems?q=relay&topic=trees&difficulty=MEDIUM&page=1&size=10
```

```json
{"items":[{"number":19,"slug":"relay-tree-depth","title":"Relay Tree Depth","difficulty":"MEDIUM","topics":["Recursion","Trees"]}],"total":1,"page":1,"size":10}
```

## Public detail

For `GET /api/v1/problems/relay-peaks`, `problem` has the same shape as a list item. Other fields are `description`, `inputFormat`, `outputFormat`, `constraints`, integer `timeMs` and `memoryMb`. Each ordered example contains only `input`, `output` and `explanation`. Each starter contains `language` (cpp, java, python) and `source`. The nullable `previous` and `next` slugs follow global publication order by number. The library link retains the originating filters.

Invalid filter values return HTTP 400. A malformed, missing or unpublished detail slug returns HTTP 404. Errors follow the existing Spring Problem Details contract. Public responses use explicit DTOs. The public detail query reads examples through their public-only foreign key and filters test-case visibility in SQL.
