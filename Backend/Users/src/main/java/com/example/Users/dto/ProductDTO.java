package com.example.Users.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ProductDTO {
    private Long id;
    private String name;
    private Integer price;

    @JsonAlias({"stock_quantity", "stockQuantity", "quantity"})
    private Integer stockQuantity;
    private Long userId;
}
