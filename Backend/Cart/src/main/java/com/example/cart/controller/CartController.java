package com.example.cart.controller;

import com.example.cart.entity.CartItem;
import com.example.cart.entity.CartRequestDTO;
import com.example.cart.repository.CartRepository;
import com.example.cart.services.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {
    private final CartService cartService;
    private final CartRepository cartRepository;

    @PostMapping("/add")
    public ResponseEntity<CartItem> addToCart(@RequestBody CartRequestDTO request) {
        return ResponseEntity.ok(cartService.addToCart(request));
    }

    @PostMapping("/{userId}/items")
    public ResponseEntity<CartItem> addItem(@PathVariable Long userId, @RequestBody CartRequestDTO request) {
        request.setUserId(userId);
        return ResponseEntity.ok(cartService.addToCart(request));
    }

    @GetMapping("/carts")
    public List<CartItem> getAllCart() { return cartService.getAllCart(); }

    @GetMapping("/user/{userId}")
    public List<CartItem> getCartByUserId(@PathVariable Long userId) {
        return cartService.getCartByUserId(userId);
    }

    @GetMapping("/{userId}")
    public List<CartItem> getCart(@PathVariable Long userId) { return cartService.getCartByUserId(userId); }

    @PutMapping("/{userId}/items/{productId}")
    public ResponseEntity<CartItem> updateItem(@PathVariable Long userId, @PathVariable Long productId, @RequestBody CartRequestDTO request) {
        CartItem item = cartRepository.findByUserIdAndProductId(userId, productId)
                .orElseThrow(() -> new IllegalArgumentException("Cart item not found"));
        if (request.getQuantity() == null || request.getQuantity() < 1) throw new IllegalArgumentException("Quantity must be at least 1");
        item.setQuantity(request.getQuantity());
        return ResponseEntity.ok(cartRepository.save(item));
    }

    @Transactional
    @DeleteMapping("/user/{userId}")
    public ResponseEntity<Void> clearCartByUser(@PathVariable Long userId) {
        cartRepository.deleteByUserId(userId);
        return ResponseEntity.noContent().build();
    }

    @Transactional
    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> clearCart(@PathVariable Long userId) {
        cartRepository.deleteByUserId(userId);
        return ResponseEntity.noContent().build();
    }

    @Transactional
    @DeleteMapping("/{userId}/items/{productId}")
    public ResponseEntity<Void> removeItem(@PathVariable Long userId, @PathVariable Long productId) {
        cartRepository.deleteByUserIdAndProductId(userId, productId);
        return ResponseEntity.noContent().build();
    }
}
