package com.ayurdiet.service;

import com.ayurdiet.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.Optional;

@Service
public class TokenService {

    private static final long TOKEN_TTL_MS = 7L * 24 * 60 * 60 * 1000; // 7 days

    @Value("${app.auth.secret}")
    private String secret;

    @Autowired
    private UserService userService;

    public String generateToken(User user) {
        long expiry = System.currentTimeMillis() + TOKEN_TTL_MS;
        String payload = user.getId() + ":" + expiry + ":" + user.getAccountKey();
        String encodedPayload = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        String signature = sign(encodedPayload);
        return encodedPayload + "." + signature;
    }

    public Optional<User> resolveUser(String authHeader) {
        if (authHeader == null || authHeader.trim().isEmpty()) {
            return Optional.empty();
        }
        String token = authHeader.startsWith("Bearer ")
                ? authHeader.substring(7).trim()
                : authHeader.trim();

        String[] parts = token.split("\\.");
        if (parts.length != 2) {
            return Optional.empty();
        }

        String encodedPayload = parts[0];
        String providedSig = parts[1];
        String expectedSig = sign(encodedPayload);

        if (!MessageDigest.isEqual(
                providedSig.getBytes(StandardCharsets.UTF_8),
                expectedSig.getBytes(StandardCharsets.UTF_8))) {
            return Optional.empty();
        }

        try {
            String payload = new String(Base64.getUrlDecoder().decode(encodedPayload), StandardCharsets.UTF_8);
            String[] fields = payload.split(":");
            if (fields.length != 3) {
                return Optional.empty();
            }
            Long userId = Long.parseLong(fields[0]);
            long expiry = Long.parseLong(fields[1]);
            if (System.currentTimeMillis() > expiry) {
                return Optional.empty();
            }
            return userService.getUserById(userId)
                    .filter(user -> user.getAccountKey().equals(fields[2]));
        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec keySpec = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(keySpec);
            byte[] raw = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to sign auth token", e);
        }
    }
}
