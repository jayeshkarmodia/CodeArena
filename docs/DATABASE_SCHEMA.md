# Problem catalog schema

V1 creates the `codearena` namespace. V2 creates six tables. V3 inserts the initial catalog in one versioned migration. Flyway records successful versions in `public.flyway_schema_history`.

| Table | Key | Relationships and purpose |
| --- | --- | --- |
| problems | Generated bigint id | Unique positive number and URL slug, statement, constrained difficulty, input/output format, constraints, positive limits, publication flag, timestamps |
| topics | slug | Unique display name |
| problem_topics | problem_id, topic_slug | Many-to-many relation, with a reverse lookup index |
| test_cases | problem_id, position | Input and expected output, positive order, PUBLIC or HIDDEN classification |
| examples | problem_id, position | Explanation for a public case. A composite foreign key including visibility prevents linking a hidden case. |
| starter_code | problem_id, language | One source template per supported language |

A trigger updates the problem modification timestamp. Child content cascades on problem deletion. A partial index supports published-number traversal. Search performs a literal substring scan appropriate for the initial 30 problems. Database identity keys stay internal.

## Seed and execution contract

`infrastructure/catalog/build_seed.py` owns the original statements, worked examples, private reference calculations and generation templates. The committed V3 seed loads without Python. It contains 12 easy, 12 medium and six hard problems, two explained public examples and seven hidden cases per problem, plus C++, Java and Python starters. The 60 worked example answers are independently checked against the reference functions. The remaining case outputs are calculated by those functions. Neither the generator nor the test fixtures are imported into the application frontend.

Each case is one standalone stdin stream ending in a newline. Line one contains the length. Line two contains either the sequence of space-separated integers or a lowercase word, as specified by the problem. Output is one decimal integer and a newline. Java uses class Main, C++ uses main and Python reads sys.stdin. Resource limits are descriptive until a separate execution milestone.

Run `python -B infrastructure/catalog/build_seed.py --check` from the repository root to recalculate the expected outputs and compare the complete SQL file. Once V3 has shipped, introduce seed corrections through a new migration so existing databases retain valid Flyway checksums. Hidden fixtures reside in server-side repository source and the database. API confidentiality does not provide secrecy from people who can read the repository.
