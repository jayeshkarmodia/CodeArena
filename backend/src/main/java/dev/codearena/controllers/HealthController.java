package dev.codearena.controllers;

import dev.codearena.dto.HealthResponse;
import dev.codearena.services.HealthService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class HealthController {
    private final HealthService health;

    public HealthController(HealthService health) {
        this.health = health;
    }

    @GetMapping("/health")
    public ResponseEntity<HealthResponse> check() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(health.check());
    }
}
