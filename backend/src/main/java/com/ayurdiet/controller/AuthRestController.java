package com.ayurdiet.controller;

import com.ayurdiet.model.User;
import com.ayurdiet.repository.PractitionerRepository;
import com.ayurdiet.service.TokenService;
import com.ayurdiet.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthRestController {

    @Autowired
    private UserService userService;

    @Autowired
    private TokenService tokenService;

    @Autowired
    private PractitionerRepository practitioners;

    @Value("${app.doctor.invite-code}")
    private String doctorInvite;

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody Map<String, String> body) {
        String name = RequestFields.text(body, "name").trim();
        String email = RequestFields.text(body, "email").trim().toLowerCase(Locale.ROOT);
        String role = RequestFields.text(body, "role").trim();
        String password = RequestFields.text(body, "password");
        String confirmPassword = RequestFields.text(body, "confirmPassword");

        Map<String, String> fieldErrors = new HashMap<>();
        if (name.isEmpty() || name.length() > 120) fieldErrors.put("name", "Enter a name up to 120 characters");
        if (email.isEmpty()) {
            fieldErrors.put("email", "Email is required");
        } else if (email.length() > 254 || !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            fieldErrors.put("email", "Invalid email format");
        }
        if (!role.equals("doctor") && !role.equals("patient")) {
            fieldErrors.put("role", "Choose patient or doctor");
        } else if (role.equals("doctor")) {
            if (doctorInvite.isBlank() || !doctorInvite.equals(RequestFields.text(body, "inviteCode"))
                    || !practitioners.existsByEmailIgnoreCase(email)) {
                fieldErrors.put("role", "Doctor access requires a listed practitioner email and a valid invitation code.");
            }
        } else if (practitioners.existsByEmailIgnoreCase(email)) {
            fieldErrors.put("email", "This address is reserved for a practitioner.");
        }
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            fieldErrors.put("password", "Password must fit within 72 bytes");
        } else if (password.isEmpty()) {
            fieldErrors.put("password", "Password is required");
        } else if (password.length() < 6) {
            fieldErrors.put("password", "Password must be at least 6 characters");
        }

        if (!fieldErrors.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Please fix the validation errors",
                    "fieldErrors", fieldErrors
            ));
        }

        if (!password.equals(confirmPassword)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Passwords do not match"));
        }

        if (userService.emailExists(email)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already exists"));
        }

        User user = new User(name, email, password, role);
        User saved = userService.registerUser(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Registration successful. Please login.",
                "user", saved
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> body) {
        String email = RequestFields.text(body, "email").trim().toLowerCase(Locale.ROOT);
        String password = RequestFields.text(body, "password");

        Optional<User> user = password.getBytes(StandardCharsets.UTF_8).length > 72
                ? Optional.empty() : userService.loginUser(email, password);
        if (user.isPresent()) {
            String token = tokenService.generateToken(user.get());
            return ResponseEntity.ok(Map.of(
                    "token", token,
                    "user", user.get()
            ));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid email or password"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<User> user = tokenService.resolveUser(authHeader);
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }
        return ResponseEntity.ok(Map.of("user", user.get()));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok(Map.of("message", "Logged out"));
    }
}
