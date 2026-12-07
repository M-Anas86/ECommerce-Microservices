package com.example.order.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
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

    @JsonProperty("stockQuantity")
    @JsonAlias({"stock_quantity", "stock", "quantity"})
    private Integer stockQuantity;
    private String status;
    private Long userId;
}
