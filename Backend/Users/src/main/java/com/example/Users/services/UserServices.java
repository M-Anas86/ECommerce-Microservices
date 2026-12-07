package com.example.Users.services;

import com.example.Users.client.CartServiceClient;
import com.example.Users.client.ProductServiceClient;
import com.example.Users.dto.LoginRequest;
import com.example.Users.dto.RegisterRequest;
import com.example.Users.dto.UserResponse;
import com.example.Users.entity.Role;
import com.example.Users.entity.User;
import com.example.Users.exception.UserAlreadyExistsException;
import com.example.Users.exception.UserNotFoundException;
import com.example.Users.repository.UserRepository;
import com.example.Users.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserServices {

    private final UserRepository userRepository;
    private final ProductServiceClient productServiceClient;
    private final CartServiceClient cartServiceClient;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;


    public UserResponse register(RegisterRequest request) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new UserAlreadyExistsException("Email is already registered : " + request.getEmail());
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword())) // Plain text for now
                .role(Role.valueOf(request.getRole() != null ? request.getRole().toUpperCase() : "BUYER"))
                .build();

        User savedUser = userRepository.save(user);
        String token = jwtUtil.generateToken(savedUser.getId(), savedUser.getEmail(), String.valueOf(savedUser.getRole()));

        return UserResponse.builder()
                .id(savedUser.getId())
                .name(savedUser.getName())
                .email(savedUser.getEmail())
                .role(String.valueOf(savedUser.getRole()))
                .token(token)
                .message("User registered successfully")
                .build();
    }

    public UserResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UserNotFoundException("Invalid credential"));


        String storedPassword = user.getPassword();
        boolean isMatch = false;

        if (storedPassword != null && storedPassword.startsWith("$2")) {
            isMatch = passwordEncoder.matches(request.getPassword(), storedPassword);
        } else{
            if(storedPassword != null && storedPassword.equals(request.getPassword())){
                isMatch = true;

                user.setPassword(passwordEncoder.encode(request.getPassword()));
                userRepository.save(user);
            }
        }

        if(!isMatch){
            throw new UserNotFoundException("Invalid Credential");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), String.valueOf(user.getRole()));

        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(String.valueOf(user.getRole()))
                .token(token)
                .message("Login successful")
                .build();
    }


    public void deleteUserById(Long userId){
        if(!userRepository.existsById(userId)){
            throw new com.example.Users.exception.UserNotFoundException("User not found with id " + userId);
        }
        userRepository.deleteById(userId);
    }


    public List<User> getAllUser() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(Long userId) {
        return userRepository.findById(userId);
    }


}
