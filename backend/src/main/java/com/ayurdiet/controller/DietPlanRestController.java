package com.ayurdiet.controller;

import com.ayurdiet.model.DietPlan;
import com.ayurdiet.model.Meal;
import com.ayurdiet.model.User;
import com.ayurdiet.service.DietPlanService;
import com.ayurdiet.service.PdfService;
import com.ayurdiet.service.TokenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/diet-plans")
public class DietPlanRestController {

    @Autowired
    private DietPlanService dietPlanService;

    @Autowired
    private PdfService pdfService;

    @Autowired
    private TokenService tokenService;

    @GetMapping
    public ResponseEntity<?> listDietPlans(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<User> user = tokenService.resolveUser(authHeader);
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }
        List<DietPlan> plans = dietPlanService.getUserDietPlans(user.get().getId());
        return ResponseEntity.ok(plans);
    }

    @PostMapping("/generate")
    public ResponseEntity<?> generateDietPlan(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Map<String, String> body) {

        Optional<User> user = tokenService.resolveUser(authHeader);
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }

        String healthGoals = RequestFields.text(body, "healthGoals").trim();
        String dietType = RequestFields.text(body, "dietType").trim();
        String foodPreferences = RequestFields.text(body, "foodPreferences");
        String allergies = RequestFields.text(body, "allergies");

        if (healthGoals.isEmpty() || dietType.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Health goals and diet type are required"));
        }

        if (healthGoals.length() > 1000 || foodPreferences.length() > 1000 || allergies.length() > 1000
                || !List.of("Vegetarian", "Non-vegetarian", "Vegan", "Pescatarian").contains(dietType)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Choose a listed diet and limit each field to 1,000 characters"));
        }

        DietPlan dietPlan = dietPlanService.generateDietPlan(user.get(), healthGoals, dietType, foodPreferences, allergies);
        List<Meal> meals = dietPlanService.getMealsFromDietPlan(dietPlan);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "dietPlan", dietPlan,
                "meals", meals
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> viewDietPlan(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {

        Optional<User> user = tokenService.resolveUser(authHeader);
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }

        DietPlan dietPlan = dietPlanService.getDietPlanById(id);
        if (dietPlan == null || !dietPlan.getUser().getId().equals(user.get().getId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Diet plan not found"));
        }

        List<Meal> meals = dietPlanService.getMealsFromDietPlan(dietPlan);
        return ResponseEntity.ok(Map.of(
                "dietPlan", dietPlan,
                "meals", meals
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDietPlan(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {

        Optional<User> user = tokenService.resolveUser(authHeader);
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }

        DietPlan dietPlan = dietPlanService.getDietPlanById(id);
        if (dietPlan == null || !dietPlan.getUser().getId().equals(user.get().getId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Diet plan not found"));
        }

        dietPlanService.deleteDietPlan(id);
        return ResponseEntity.ok(Map.of("message", "Diet plan deleted successfully"));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<ByteArrayResource> downloadDietPlan(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {

        Optional<User> user = tokenService.resolveUser(authHeader);
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        DietPlan dietPlan = dietPlanService.getDietPlanById(id);
        if (dietPlan == null || !dietPlan.getUser().getId().equals(user.get().getId())) {
            return ResponseEntity.notFound().build();
        }

        try {
            byte[] pdfBytes = pdfService.generateDietPlanPdf(dietPlan);
            ByteArrayResource resource = new ByteArrayResource(pdfBytes);
            String fileName = "Ayurvedic-Diet-Plan-" + dietPlan.getId() + ".pdf";

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                    .contentType(MediaType.APPLICATION_PDF)
                    .contentLength(pdfBytes.length)
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
