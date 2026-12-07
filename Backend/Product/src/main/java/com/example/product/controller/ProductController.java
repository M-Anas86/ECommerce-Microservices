package com.example.product.controller;

import com.example.product.dto.ProductCreateRequest;
import com.example.product.entity.Product;
import com.example.product.exeption.GlobalExceptionHandler;
import com.example.product.exeption.ProductNotFoundException;
import com.example.product.reository.ProductRepository;
import com.example.product.services.ProductServices;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.Map;

@RestController
@RequestMapping("/api/product")
@RequiredArgsConstructor
//@CrossOrigin(
//        origins = {"http://localhost:5173", "http://localhost:3000"},
//        allowedHeaders = "*",
//        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS}
//)

public class ProductController {

    private final ProductServices productServices;
    private final ProductRepository productRepository;
    private final GlobalExceptionHandler globalExceptionHandler;

    @PostMapping
    public ResponseEntity<Product> createProduct(@RequestBody ProductCreateRequest request){
        Product savedProduct = productServices.addProduct(request);
        return new ResponseEntity<>(savedProduct, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public Product getProductById(@PathVariable("id") Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException("Product not found with ID : " + id));
    }

    @GetMapping("/seller/{userId}")
    public ResponseEntity<List<Product>> getProductsBySellerId(@PathVariable Long userId) {
        List<Product> products = productRepository.findByUserId(userId);
        return ResponseEntity.ok(products);
    }

    @PutMapping("/{id}/stock")
    public ResponseEntity<Product> updateStock(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Product product = productRepository.findById(id).orElseThrow(() -> new ProductNotFoundException("Product not found with ID: " + id));
        Integer stock = body.get("stock");
        if (stock == null || stock < 0) return ResponseEntity.badRequest().build();
        product.setStock(stock);
        return ResponseEntity.ok(productRepository.save(product));
    }

    @GetMapping
    public List<Product> getAllProduct(){
        return productRepository.findAll();
    }

    @DeleteMapping("/seller/{userId}/product/{productId}")
    public ResponseEntity<Void> deleteProduct(@PathVariable("userId") Long userId, @PathVariable("productId") Long productId) {
        productServices.deleteProductByUserId(productId, userId);
        return ResponseEntity.noContent().build();
    }

}
