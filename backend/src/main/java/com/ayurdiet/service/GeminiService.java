package com.ayurdiet.service;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.util.Map;

@Service
public class GeminiService {
    private final RestTemplate client;
    private final String apiKey;
    private final String model;

    public GeminiService(RestTemplateBuilder builder, @Value("${gemini.api.key}") String apiKey,
                         @Value("${gemini.model}") String model) {
        this.client = builder.setConnectTimeout(Duration.ofSeconds(5))
                .setReadTimeout(Duration.ofSeconds(25)).build();
        this.apiKey = apiKey.trim();
        this.model = model;
    }

    public String getGeminiResponse(String message) {
        if (apiKey.isEmpty()) {
            return "Live chat is off for this demo. Search foods from the dashboard or open Diet Plans to create a sample plan.";
        }

        HttpHeaders headers = new HttpHeaders();
        headers.set("x-goog-api-key", apiKey);
        String prompt = "Give short, plain-text educational answers about Ayurveda and wellness. "
                + "Use line breaks for lists. Avoid diagnosis or treatment instructions.";
        Map<String, Object> request = Map.of(
                "system_instruction", Map.of("parts", new Object[]{Map.of("text", prompt)}),
                "contents", new Object[]{Map.of("parts", new Object[]{Map.of("text", message)})});
        try {
            JsonNode response = client.postForObject(
                    "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                    new HttpEntity<>(request, headers), JsonNode.class, model);
            if (response != null) {
                StringBuilder reply = new StringBuilder();
                for (JsonNode part : response.at("/candidates/0/content/parts")) {
                    if (!part.path("thought").asBoolean()) reply.append(part.path("text").asText(""));
                }
                if (!reply.toString().isBlank()) return reply.toString();
            }
        } catch (RestClientException ignored) {
            // Keep provider diagnostics out of the user-facing response.
        }
        return "Chat is temporarily unavailable. Please try again later.";
    }
}
