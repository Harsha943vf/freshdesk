package com.example.crudapp.service;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class AiService {

    private static final String FAILED_DESCRIPTION = "Description could not be generated";
    private static final int MAX_DESCRIPTION_LENGTH = 255;
    private static final String GEMINI_ENDPOINT =
            "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent";
    private static final String PROMPT_TEMPLATE =
            "Generate a short, clear, and professional product description for: %s. Keep it under 200 characters.";

    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    public AiService(@Value("${app.ai.gemini.api-key:}") String apiKey,
                     @Value("${app.ai.gemini.model:gemini-2.5-flash}") String model) {
        this.restClient = RestClient.builder().build();
        this.apiKey = apiKey;
        this.model = model;
    }

    public String generateDescription(String itemName) {
        String normalizedName = StringUtils.hasText(itemName) ? itemName.trim() : "This item";
        String fallbackDescription = buildFallbackDescription(normalizedName);

        if (!StringUtils.hasText(apiKey)) {
            return fallbackDescription;
        }

        try {
            JsonNode response = restClient.post()
                    .uri(GEMINI_ENDPOINT, model)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(buildRequest(normalizedName))
                    .retrieve()
                    .body(JsonNode.class);

            String generatedDescription = extractText(response);
            return StringUtils.hasText(generatedDescription)
                    ? limitDescriptionLength(generatedDescription)
                    : fallbackDescription;
        } catch (Exception e) {
            return fallbackDescription;
        }
    }

    public String normalizeDescription(String itemName, String description) {
        if (StringUtils.hasText(description) && !FAILED_DESCRIPTION.equals(description.trim())) {
            return limitDescriptionLength(description.trim());
        }

        return buildFallbackDescription(itemName);
    }

    private Map<String, Object> buildRequest(String itemName) {
        return Map.of(
                "contents", List.of(
                        Map.of(
                                "parts", List.of(
                                        Map.of("text", PROMPT_TEMPLATE.formatted(itemName))
                                )
                        )
                )
        );
    }

    private String extractText(JsonNode response) {
        if (response == null) {
            return null;
        }

        for (JsonNode candidate : response.path("candidates")) {
            for (JsonNode part : candidate.path("content").path("parts")) {
                String text = part.path("text").asText();
                if (StringUtils.hasText(text)) {
                    return text.trim();
                }
            }
        }

        return null;
    }

    private String buildFallbackDescription(String itemName) {
        String normalizedName = StringUtils.hasText(itemName) ? itemName.trim() : "This item";
        return limitDescriptionLength("%s is a reliable item suited for everyday use.".formatted(normalizedName));
    }

    private String limitDescriptionLength(String description) {
        if (!StringUtils.hasText(description) || description.length() <= MAX_DESCRIPTION_LENGTH) {
            return description;
        }

        return description.substring(0, MAX_DESCRIPTION_LENGTH - 3).trim() + "...";
    }
}
