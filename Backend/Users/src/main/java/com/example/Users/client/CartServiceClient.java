package com.example.Users.client;

import org.springframework.cloud.openfeign.FeignClient;
@FeignClient(name = "cart-service", url = "${services.cart.url:http://localhost:8083/api/cart}")
public interface CartServiceClient {

//    @PostMapping("/add")
//    Object addItemToCart(@RequestBody CartDTO request);
}
