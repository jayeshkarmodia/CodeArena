package dev.codearena.dto;

import java.time.Instant;

public record HealthResponse(String service, String status, Instant checkedAt) {}
