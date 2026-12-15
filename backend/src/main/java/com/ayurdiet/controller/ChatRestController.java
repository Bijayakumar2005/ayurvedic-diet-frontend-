package com.ayurdiet.controller;

import com.ayurdiet.service.GeminiService;
import com.ayurdiet.service.TokenService;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chat")
public class ChatRestController {

    @Autowired
    private GeminiService geminiService;

    @Autowired
    private TokenService tokenService;

    @PostMapping("/chat")
    public ResponseEntity<?> chatWithBot(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                         @RequestBody Map<String, String> request) {
        if (tokenService.resolveUser(authHeader).isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        String message = RequestFields.text(request, "message").trim();
        if (message.isEmpty() || message.length() > 1500) {
            return ResponseEntity.badRequest().body(Map.of("error", "Enter a message of 1 to 1,500 characters."));
        }
        return ResponseEntity.ok(Map.of("reply", geminiService.getGeminiResponse(message)));
    }
}
