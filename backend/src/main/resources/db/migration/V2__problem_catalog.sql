CREATE TABLE codearena.problems (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    number integer NOT NULL UNIQUE CHECK (number > 0),
    slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    title text NOT NULL CHECK (length(trim(title)) > 0),
    difficulty text NOT NULL CHECK (difficulty IN ('EASY','MEDIUM','HARD')),
    description text NOT NULL, input_format text NOT NULL, output_format text NOT NULL,
    constraints_text text NOT NULL, time_ms integer NOT NULL CHECK (time_ms > 0),
    memory_mb integer NOT NULL CHECK (memory_mb > 0),
    published boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE FUNCTION codearena.touch_problem() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;
CREATE TRIGGER problem_updated BEFORE UPDATE ON codearena.problems
FOR EACH ROW EXECUTE FUNCTION codearena.touch_problem();
CREATE TABLE codearena.topics (slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), name text NOT NULL UNIQUE);
CREATE TABLE codearena.problem_topics (
    problem_id bigint REFERENCES codearena.problems ON DELETE CASCADE,
    topic_slug text REFERENCES codearena.topics,
    PRIMARY KEY(problem_id,topic_slug)
);
CREATE INDEX problem_topic_lookup ON codearena.problem_topics(topic_slug,problem_id);
CREATE INDEX published_problem_order ON codearena.problems(number) WHERE published;
CREATE TABLE codearena.test_cases (
    problem_id bigint REFERENCES codearena.problems ON DELETE CASCADE,
    position integer CHECK(position > 0), visibility text NOT NULL CHECK(visibility IN ('PUBLIC','HIDDEN')),
    input text NOT NULL, expected_output text NOT NULL,
    PRIMARY KEY(problem_id,position),
    UNIQUE(problem_id,position,visibility)
);
CREATE TABLE codearena.examples (
    problem_id bigint NOT NULL, position integer NOT NULL,
    visibility text NOT NULL DEFAULT 'PUBLIC' CHECK(visibility='PUBLIC'),
    explanation text NOT NULL CHECK(length(trim(explanation)) > 0),
    PRIMARY KEY(problem_id,position),
    FOREIGN KEY(problem_id,position,visibility) REFERENCES codearena.test_cases(problem_id,position,visibility) ON DELETE CASCADE
);
CREATE TABLE codearena.starter_code (
    problem_id bigint REFERENCES codearena.problems ON DELETE CASCADE,
    language text CHECK(language IN ('cpp','java','python')), source text NOT NULL,
    PRIMARY KEY(problem_id,language)
);
