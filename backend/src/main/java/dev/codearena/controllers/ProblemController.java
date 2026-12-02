package dev.codearena.controllers;

import dev.codearena.dto.Catalog.*;
import dev.codearena.services.ProblemService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class ProblemController {
    private final ProblemService service;
    public ProblemController(ProblemService service) { this.service=service; }

    @GetMapping("/problems")
    public Page list(@RequestParam(defaultValue="") String q, @RequestParam(defaultValue="") String difficulty,
                     @RequestParam(defaultValue="") String topic,@RequestParam(defaultValue="1") int page,
                     @RequestParam(defaultValue="10") int size,@RequestParam(defaultValue="number") String sort,
                     @RequestParam(defaultValue="asc") String direction) {
        return service.list(q,difficulty,topic,page,size,sort,direction);
    }
    @GetMapping("/problems/{slug}") public Detail detail(@PathVariable String slug) { return service.detail(slug); }
    @GetMapping("/problems/stats") public Stats stats() { return service.stats(); }
    @GetMapping("/topics") public List<Topic> topics() { return service.topics(); }
}
