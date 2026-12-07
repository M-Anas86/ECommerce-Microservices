package com.example.Users.controller;

import com.example.Users.client.ProductServiceClient;
import com.example.Users.dto.LoginRequest;
import com.example.Users.dto.RegisterRequest;
import com.example.Users.dto.UserResponse;
import com.example.Users.entity.User;
import com.example.Users.repository.UserRepository;
import com.example.Users.services.UserServices;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserServices userServices;
    private final UserRepository userRepository;
    private final ProductServiceClient productServiceClient;


    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(userServices.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(userServices.login(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id){
        userServices.deleteUserById(id);
        return ResponseEntity.ok("User deleted successfully with id " + id);
    }

    @GetMapping
    public List<User> getAllUser(){
        return userServices.getAllUser();
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable("id") Long id) {
        return userServices.getUserById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

}
