package com.example.crudapp.controller;

import com.example.crudapp.dto.AuthRequest;
import com.example.crudapp.dto.AuthResponse;
import com.example.crudapp.dto.RegisterRequest;
import com.example.crudapp.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/oauth-success")
    public ResponseEntity<String> oauthSuccess(@RequestParam String token) {
        return ResponseEntity.ok(token);
    }
}
