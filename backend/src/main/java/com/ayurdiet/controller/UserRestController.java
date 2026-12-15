package com.ayurdiet.controller;

import com.ayurdiet.model.User;
import com.ayurdiet.service.TokenService;
import com.ayurdiet.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/user")
public class UserRestController {

    @Autowired
    private UserService userService;

    @Autowired
    private TokenService tokenService;

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<User> currentUser = tokenService.resolveUser(authHeader);
        if (currentUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }
        return ResponseEntity.ok(currentUser.get());
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam("name") String name,
            @RequestParam(value = "age", required = false) Integer age,
            @RequestParam(value = "gender", required = false) String gender,
            @RequestParam(value = "weight", required = false) Double weight,
            @RequestParam(value = "height", required = false) Double height,
            @RequestParam(value = "notes", required = false) String notes,
            @RequestParam(value = "removePhoto", required = false, defaultValue = "false") boolean removePhoto,
            @RequestParam(value = "imageFile", required = false) MultipartFile imageFile) {

        Optional<User> optionalUser = tokenService.resolveUser(authHeader);
        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }

        if (name == null || name.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Name is required"));
        }

        if (name.trim().length() > 120 || (notes != null && notes.length() > 1000)
                || (gender != null && gender.length() > 50) || (age != null && (age < 0 || age > 120))
                || (weight != null && (!Double.isFinite(weight) || weight <= 0))
                || (height != null && (!Double.isFinite(height) || height <= 0))) {
            return ResponseEntity.badRequest().body(Map.of("error", "Check your profile values. Height and weight must be positive."));
        }

        User user = optionalUser.get();
        user.setName(name.trim());
        user.setAge(age);
        user.setGender(gender != null && !gender.trim().isEmpty() ? gender.trim() : null);
        user.setWeight(weight);
        user.setHeight(height);
        user.setNotes(notes);

        String previous = user.getPhotoUrl();
        try {
            if (imageFile != null && !imageFile.isEmpty()) {
                user.setPhotoUrl(userService.saveImage(imageFile));
            } else if (removePhoto) {
                user.setPhotoUrl(null);
            }
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to save photo"));
        }

        User saved = userService.updateUser(user);
        if (previous != null && !previous.equals(saved.getPhotoUrl())) {
            userService.deleteImage(previous);
        }
        return ResponseEntity.ok(Map.of(
                "message", "Profile updated successfully",
                "user", saved
        ));
    }

    @DeleteMapping("/profile")
    public ResponseEntity<?> deleteProfile(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<User> optionalUser = tokenService.resolveUser(authHeader);
        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }

        User user = optionalUser.get();
        userService.deleteUser(user.getId());
        userService.deleteImage(user.getPhotoUrl());
        return ResponseEntity.ok(Map.of("message", "Your account has been deleted successfully"));
    }
}
