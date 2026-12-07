package com.example.order.client;

import com.example.order.dto.ProductDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.Map;

@FeignClient(name = "product-service", url = "${services.product.url:http://localhost:8099/api/product}")
public interface ProductServiceClient {
    @GetMapping("/{productId}")
    ProductDTO getProductById(@PathVariable("productId") Long productId);

    @PutMapping("/{productId}/stock")
    ProductDTO updateStock(@PathVariable("productId") Long productId, @RequestBody Map<String, Integer> body);
}
