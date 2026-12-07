package com.example.cart.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {
    private Long id;


    private String name;
    private Integer price;

    @JsonAlias({"stock_quantity", "stockQuantity", "quantity"})
    private Integer stock;

    private Long sellerId;

}
