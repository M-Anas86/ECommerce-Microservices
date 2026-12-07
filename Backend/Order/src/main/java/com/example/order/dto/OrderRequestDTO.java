package com.example.order.dto;

import lombok.Data;

@Data
public class OrderRequestDTO {
    private Long cartId;
    private Long userId;
    private Long productId;
    private Integer quantity;
}