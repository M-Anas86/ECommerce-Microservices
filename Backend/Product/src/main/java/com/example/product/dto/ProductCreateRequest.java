package com.example.product.dto;


import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductCreateRequest {
    private String name;
    private Integer price;

    @JsonAlias({"stock", "stock_quantity", "quantity"})
    private Integer stockQuantity;

    private Long userId;

    @JsonAlias({"image_url", "imageURL", "image"})
    private String imageUrl;
}
