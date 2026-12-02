package dev.codearena.services;

import dev.codearena.dto.HealthResponse;
import java.time.Instant;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class HealthService {
    private final JdbcTemplate database;

    public HealthService(JdbcTemplate database) {
        this.database = database;
    }

    public HealthResponse check() {
        database.queryForObject("SELECT 1", Integer.class);
        return new HealthResponse("codearena-api", "UP", Instant.now());
    }
}
