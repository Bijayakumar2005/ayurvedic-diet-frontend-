package com.ayurdiet.controller;

import com.ayurdiet.model.Food;
import com.ayurdiet.model.User;
import com.ayurdiet.service.FoodService;
import com.ayurdiet.service.TokenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/foods")
public class FoodRestController {

    @Autowired
    private FoodService foodService;

    @Autowired
    private TokenService tokenService;

    @GetMapping
    public ResponseEntity<?> searchFoods(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(value = "query", required = false) String query,
            @RequestParam(value = "category", required = false) String category) {

        Optional<User> user = tokenService.resolveUser(authHeader);
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }

        List<Food> foods;
        if (query != null && !query.trim().isEmpty()) {
            foods = foodService.searchFoods(query.trim());
        } else if (category != null && !category.trim().isEmpty()) {
            foods = foodService.getFoodsByCategory(category.trim());
        } else {
            foods = foodService.getAllFoods();
        }

        return ResponseEntity.ok(Map.of(
                "foods", foods,
                "categories", foodService.getAllCategories()
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getFoodDetail(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {

        Optional<User> user = tokenService.resolveUser(authHeader);
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }

        Food food = foodService.getFoodById(id);
        if (food == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Food not found"));
        }
        return ResponseEntity.ok(food);
    }
}
