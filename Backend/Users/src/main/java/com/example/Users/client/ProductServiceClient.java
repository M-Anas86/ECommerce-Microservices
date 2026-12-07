package com.example.Users.client;

import com.example.Users.dto.ProductDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

import java.util.List;

@FeignClient(name = "product-service", url = "${services.product.url:http://localhost:8099/api/product}")
public interface ProductServiceClient {

         @GetMapping("/{productId}")
         ProductDTO getProductById(@PathVariable("productId") Long productId);

}
