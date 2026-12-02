package dev.codearena;

import dev.codearena.controllers.HealthController;
import dev.codearena.services.HealthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(value = HealthController.class, properties = "codearena.cors-origins=http://localhost:5173")
@Import(HealthService.class)
class HealthApiTest {
    @Autowired MockMvc api;
    @MockitoBean JdbcTemplate database;

    @Test void healthQueriesDatabase() throws Exception {
        when(database.queryForObject("SELECT 1", Integer.class)).thenReturn(1);
        api.perform(get("/api/v1/health"))
            .andExpect(status().isOk())
            .andExpect(header().string("Cache-Control", "no-store"))
            .andExpect(jsonPath("$.service").value("codearena-api"))
            .andExpect(jsonPath("$.status").value("UP"))
            .andExpect(jsonPath("$.checkedAt").exists());
        verify(database).queryForObject("SELECT 1", Integer.class);
    }

    @Test void databaseFailureReturnsProblemDetail() throws Exception {
        when(database.queryForObject("SELECT 1", Integer.class))
            .thenThrow(new DataAccessResourceFailureException("internal connection details"));
        api.perform(get("/api/v1/health"))
            .andExpect(status().isServiceUnavailable())
            .andExpect(jsonPath("$.status").value(503))
            .andExpect(jsonPath("$.detail").value("The database is unavailable."))
            .andExpect(jsonPath("$.instance").value("/api/v1/health"));
    }

    @Test void invalidMethodReturnsProblemDetail() throws Exception {
        api.perform(post("/api/v1/health"))
            .andExpect(status().isMethodNotAllowed())
            .andExpect(jsonPath("$.status").value(405));
    }

    @Test void developmentOriginAllowed() throws Exception {
        api.perform(options("/api/v1/health").header("Origin", "http://localhost:5173")
            .header("Access-Control-Request-Method", "GET"))
            .andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }
}
