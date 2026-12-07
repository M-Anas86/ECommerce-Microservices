package com.example.order.client;

import com.example.order.dto.CartDTO;
import com.example.order.dto.OrderRequestDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "cart-service", url = "${services.cart.url:http://localhost:8083/api/cart}")
public interface CartServiceClient {

    @GetMapping("/user/{userId}")
    List<CartDTO> getCartByUserId(@PathVariable("userId") Long userId);

    @DeleteMapping("/user/{userId}")
    void clearCart(@PathVariable("userId") Long userId);
}
