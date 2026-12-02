package dev.codearena.repositories;

import dev.codearena.dto.Catalog.*;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ProblemRepository {
    private final NamedParameterJdbcTemplate db;
    public ProblemRepository(NamedParameterJdbcTemplate db) { this.db = db; }

    private static final String SUMMARY = """
        p.number,p.slug,p.title,p.difficulty, ARRAY(
          SELECT t.name FROM codearena.problem_topics pt JOIN codearena.topics t ON t.slug=pt.topic_slug
          WHERE pt.problem_id=p.id ORDER BY t.name) AS topics
        """;
    private static final String FILTER = """
        FROM codearena.problems p WHERE p.published
          AND strpos(lower(p.title),lower(:q)) > 0
          AND (:difficulty='' OR p.difficulty=:difficulty)
          AND (:topic='' OR EXISTS (SELECT 1 FROM codearena.problem_topics pt
                                    WHERE pt.problem_id=p.id AND pt.topic_slug=:topic))
        """;
    private static Summary summary(ResultSet r) throws SQLException {
        return new Summary(r.getInt("number"),r.getString("slug"),r.getString("title"),
                r.getString("difficulty"),Arrays.asList((String[])r.getArray("topics").getArray()));
    }
    public Page list(String q, String difficulty, String topic, int page, int size, String sort, boolean descending) {
        String order = switch (sort) {
            case "number" -> "p.number";
            case "title" -> "lower(p.title)";
            case "difficulty" -> "CASE p.difficulty WHEN 'EASY' THEN 1 WHEN 'MEDIUM' THEN 2 ELSE 3 END";
            default -> throw new IllegalArgumentException("Unsupported order");
        };
        var params = Map.of("q",q,"difficulty",difficulty,"topic",topic,"offset",(long)(page-1)*size,"size",size);
        long total = db.queryForObject("SELECT count(*) " + FILTER,params,Long.class);
        var rows = db.query("SELECT "+SUMMARY+FILTER+" ORDER BY "+order+(descending?" DESC":" ASC")+
                ",p.number LIMIT :size OFFSET :offset",params,(r,n)->summary(r));
        return new Page(rows,total,page,size);
    }
    public Stats stats() {
        return db.queryForObject("""
            SELECT count(*),count(*) FILTER(WHERE difficulty='EASY'),count(*) FILTER(WHERE difficulty='MEDIUM'),
                   count(*) FILTER(WHERE difficulty='HARD') FROM codearena.problems WHERE published
            """,Map.of(),(r,n)->new Stats(r.getLong(1),r.getLong(2),r.getLong(3),r.getLong(4)));
    }
    public List<Topic> topics() {
        return db.query("""
            SELECT t.slug,t.name,count(p.id) FROM codearena.topics t
            LEFT JOIN codearena.problem_topics pt ON pt.topic_slug=t.slug
            LEFT JOIN codearena.problems p ON p.id=pt.problem_id AND p.published
            GROUP BY t.slug,t.name ORDER BY t.name
            """,Map.of(),(r,n)->new Topic(r.getString(1),r.getString(2),r.getLong(3)));
    }

    private record Header(long id, Summary summary, String description, String input, String output,
                          String constraints, int time, int memory, String previous, String next) {}
    public Optional<Detail> detail(String slug) {
        var headers = db.query("SELECT "+SUMMARY+"""
            ,p.id,p.description,p.input_format,p.output_format,p.constraints_text,p.time_ms,p.memory_mb,
            (SELECT slug FROM codearena.problems WHERE published AND number<p.number ORDER BY number DESC LIMIT 1) prev,
            (SELECT slug FROM codearena.problems WHERE published AND number>p.number ORDER BY number LIMIT 1) next_slug
            FROM codearena.problems p WHERE p.published AND p.slug=:slug
            """,Map.of("slug",slug),(r,n)->new Header(r.getLong("id"),summary(r),r.getString("description"),
                r.getString("input_format"),r.getString("output_format"),r.getString("constraints_text"),
                r.getInt("time_ms"),r.getInt("memory_mb"),r.getString("prev"),r.getString("next_slug")));
        return headers.stream().findFirst().map(h -> {
            var id = Map.of("id",h.id());
            var examples = db.query("""
                SELECT c.input,c.expected_output,e.explanation FROM codearena.examples e
                JOIN codearena.test_cases c USING(problem_id,position,visibility)
                WHERE e.problem_id=:id AND c.visibility='PUBLIC' ORDER BY e.position
                """,id,(r,n)->new Example(r.getString(1),r.getString(2),r.getString(3)));
            var starters = db.query("SELECT language,source FROM codearena.starter_code WHERE problem_id=:id ORDER BY language",
                    id,(r,n)->new Starter(r.getString(1),r.getString(2)));
            return new Detail(h.summary(),h.description(),h.input(),h.output(),h.constraints(),h.time(),
                    h.memory(),examples,starters,h.previous(),h.next());
        });
    }
}
