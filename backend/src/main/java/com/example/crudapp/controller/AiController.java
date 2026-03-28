package com.example.crudapp.controller;

import com.example.crudapp.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class AiController {

    @Autowired
    private AiService aiService;

    @PostMapping("/generate-description")
    public ResponseEntity<String> generateDescription(@RequestParam String name) {
        String description = aiService.generateDescription(name);
        return ResponseEntity.ok(description);
    }
}
