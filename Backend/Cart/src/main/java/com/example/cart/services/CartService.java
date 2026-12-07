package com.example.cart.services;

import com.example.cart.client.ProductServiceClient;
import com.example.cart.client.UserServiceClient;
import com.example.cart.entity.CartItem;
import com.example.cart.entity.CartRequestDTO;
import com.example.cart.entity.ProductDTO;
import com.example.cart.entity.UserDTO;
import com.example.cart.repository.CartRepository;
import feign.FeignException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final ProductServiceClient productServiceClient;
    private final UserServiceClient userServiceClient;


    @Transactional
    public CartItem addToCart(CartRequestDTO request) {
        UserDTO user;
        try {
            user = userServiceClient.getUserById(request.getUserId());
        } catch (FeignException.NotFound e) {
            throw new RuntimeException("User not found with ID: " + request.getUserId());
        } catch (FeignException e) {
            throw new RuntimeException("Failed to communicate with user service: " + e.getMessage());
        }

        if (user == null) {
            throw new RuntimeException("User not found with ID: " + request.getUserId());
        }

        if (!"BUYER".equalsIgnoreCase(String.valueOf(user.getRole()))) {
            throw new RuntimeException("Access denied: Only users with the 'BUYER' role can add items to the cart.");
        }

        ProductDTO product;
        try {
            product = productServiceClient.getProductById(request.getProductId());
        }catch (FeignException.NotFound e){
            throw new RuntimeException("Product not found with ID: " + request.getProductId());
        }

        if(product == null){
            throw new RuntimeException("Product not found with ID: " + request.getProductId());
        }

        if(product.getStock() == null || product.getStock() < request.getQuantity()){
            throw new RuntimeException("Insufficient stock for product " + product.getName()
            + " (Availbale : " + product.getStock() + ")");
        }

        Optional<CartItem> existingItem = cartRepository.findByUserIdAndProductId(
                request.getUserId(),
                request.getProductId()
        );

        if(existingItem.isPresent()){
            CartItem cartItem = existingItem.get();
            cartItem.setQuantity(cartItem.getQuantity() + request.getQuantity());
            cartItem.setPrice(cartItem.getPrice());
            cartItem.setProductName(cartItem.getProductName());
            return cartRepository.save(cartItem);
        }else{



            CartItem newCart = CartItem.builder()
                    .userId(request.getUserId())
                    .productId(request.getProductId())
                    .productName(product.getName())
                    .price(product.getPrice())
                    .quantity(request.getQuantity())
                    .build();
            return cartRepository.save(newCart);
        }
    }

    public List<CartItem> getCartByUserId(Long userId){
        return cartRepository.getCartByUserId(userId);
    }

    public List<CartItem> getAllCart(){
        return cartRepository.findAll();
    }
}
