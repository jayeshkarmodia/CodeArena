package dev.codearena;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@EnabledIfEnvironmentVariable(named="CODEARENA_POSTGRES_TEST",matches="true")
class CatalogPostgresTest {
    @Autowired MockMvc api;
    @Autowired JdbcTemplate db;
    private static final String LIST="/api/v1/problems";

    @Test void listsAndPaginatesInStableOrder() throws Exception {
        api.perform(get(LIST).param("page","2").param("size","4"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.total").value(30))
            .andExpect(jsonPath("$.items.length()").value(4)).andExpect(jsonPath("$.items[0].number").value(5));
        api.perform(get(LIST).param("sort","difficulty").param("direction","desc"))
            .andExpect(jsonPath("$.items[0].number").value(25));
        api.perform(get(LIST).param("q","%")).andExpect(jsonPath("$.total").value(0));
    }
    @Test void combinesSearchDifficultyAndTopic() throws Exception {
        api.perform(get(LIST).param("q","rELay")).andExpect(jsonPath("$.total").value(2));
        api.perform(get(LIST).param("difficulty","MEDIUM")).andExpect(jsonPath("$.total").value(12));
        api.perform(get(LIST).param("topic","trees")).andExpect(jsonPath("$.total").value(1));
        api.perform(get(LIST).param("q","relay").param("difficulty","MEDIUM").param("topic","trees"))
            .andExpect(jsonPath("$.items[0].slug").value("relay-tree-depth")).andExpect(jsonPath("$.total").value(1));
    }
    @Test void readsOnlyPublishedExamplesAndPublicFields() throws Exception {
        db.update("UPDATE codearena.test_cases SET input='private-input-marker',expected_output='private-output-marker' WHERE visibility='HIDDEN'");
        var body=api.perform(get(LIST+"/relay-peaks")).andExpect(status().isOk())
            .andExpect(jsonPath("$.examples.length()").value(2)).andExpect(jsonPath("$.starters.length()").value(3))
            .andExpect(jsonPath("$.problem.id").doesNotExist()).andExpect(jsonPath("$.next").value("first-quiet-channel"))
            .andReturn().getResponse().getContentAsString();
        assertThat(body).doesNotContain("private-input-marker","private-output-marker","testCases","referenceSolution");
    }
    @Test void unpublishedRowsAreAbsentFromDetailsCountsAndNavigation() throws Exception {
        db.update("UPDATE codearena.problems SET published=false WHERE number=1");
        api.perform(get(LIST+"/relay-peaks")).andExpect(status().isNotFound());
        api.perform(get(LIST+"/first-quiet-channel")).andExpect(jsonPath("$.previous").isEmpty());
        api.perform(get(LIST+"/stats")).andExpect(jsonPath("$.total").value(29)).andExpect(jsonPath("$.easy").value(11));
        api.perform(get(LIST).param("q","Relay Peaks")).andExpect(jsonPath("$.total").value(0));
        api.perform(get("/api/v1/topics")).andExpect(status().isOk()).andExpect(jsonPath("$[0].count").isNumber());
    }
}
