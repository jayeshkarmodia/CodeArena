package dev.codearena;

import dev.codearena.controllers.ProblemController;
import dev.codearena.repositories.ProblemRepository;
import dev.codearena.services.ProblemService;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProblemController.class)
@Import(ProblemService.class)
class CatalogContractTest {
    @Autowired MockMvc api;
    @MockitoBean ProblemRepository repository;

    @ParameterizedTest
    @ValueSource(strings={"size=0","size=51","size=nope","page=-1","page=0","difficulty=UNKNOWN","sort=id","direction=both","topic=INVALID"})
    void invalidParameterReturns400(String query) throws Exception {
        api.perform(get("/api/v1/problems?"+query)).andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.status").value(400));
    }
    @ParameterizedTest
    @ValueSource(strings={"UNKNOWN_SLUG","missing-problem"})
    void invalidOrMissingSlugReturns404(String slug) throws Exception {
        api.perform(get("/api/v1/problems/"+slug)).andExpect(status().isNotFound());
    }
}
