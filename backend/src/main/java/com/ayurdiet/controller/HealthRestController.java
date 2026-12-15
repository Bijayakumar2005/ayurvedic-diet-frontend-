package com.ayurdiet.controller;

import org.springframework.boot.availability.ApplicationAvailability;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthRestController {
    private final DataSource dataSource;
    private final ApplicationAvailability availability;

    public HealthRestController(DataSource dataSource, ApplicationAvailability availability) {
        this.dataSource = dataSource;
        this.availability = availability;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        if (availability.getReadinessState() != ReadinessState.ACCEPTING_TRAFFIC) {
            return ResponseEntity.status(503).body(Map.of("status", "starting"));
        }
        try (Connection connection = dataSource.getConnection()) {
            if (!connection.isReadOnly() && connection.isValid(2)) {
                return ResponseEntity.ok(Map.of("status", "ok"));
            }
        } catch (SQLException ignored) {
            // Do not return local paths or connection details to callers.
        }
        return ResponseEntity.status(503).body(Map.of("status", "storage unavailable"));
    }
}
