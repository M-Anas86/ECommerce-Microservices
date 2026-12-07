package com.example.product.services;

import com.example.product.client.UserServiceClient;
import com.example.product.dto.ProductCreateRequest;
import com.example.product.dto.UserDTO;
import com.example.product.entity.Product;
import com.example.product.exeption.ProductNotFoundException;
import com.example.product.reository.ProductRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProductServices {

    private final ProductRepository productRepository;
    private final UserServiceClient userServiceClient;

    @Transactional
    public Product addProduct(ProductCreateRequest request){
        UserDTO user;

        try {
            user = userServiceClient.getUserById(request.getUserId());
        } catch (Exception e) {
            throw new RuntimeException("Unable to verify user detail: " + e.getMessage());
        }
        if(!"SELLER".equalsIgnoreCase(user.getRole())){
            throw new RuntimeException("Access denied: Only user with 'SELLER' role can add product");
        }

        String imageUrl = request.getImageUrl();
        if (imageUrl != null) {
            imageUrl = imageUrl.trim();
            if (imageUrl.isEmpty()) {
                imageUrl = null;
            }
        }

        Product product = Product.builder()
                .name(request.getName())
                .price(request.getPrice())
                .stock(request.getStockQuantity())
                .userId(request.getUserId())
                .imageUrl(imageUrl)
                .build();

        return productRepository.save(product);
    }

    @Transactional
    public void deleteProductByUserId(Long userId, Long productId) {
        Product product = productRepository.findByIdAndUserId(userId, productId)
                .orElseThrow(()-> new ProductNotFoundException("Product not found with ID : " + productId + " for user : " + userId));

        productRepository.delete(product);

//        return ProductResponse.builder()
//                        .id(product.getId())
//                        .name(product.getName())
//                        .message("Product deleted Successfully.")
//                        .build();

    }

}
