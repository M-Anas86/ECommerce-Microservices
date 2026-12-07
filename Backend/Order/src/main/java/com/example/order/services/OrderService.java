package com.example.order.services;

import com.example.order.client.CartServiceClient;
import com.example.order.client.ProductServiceClient;
import com.example.order.client.UserServiceClient;
import com.example.order.dto.*;
import com.example.order.entity.Orders;
import com.example.order.repository.OrderRepository;
import feign.FeignException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;


@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
//    private final ProductServiceClient productServiceClient;
//    private final UserServiceClient userServiceClient;
    private final CartServiceClient cartServiceClient;
    private final ProductServiceClient productServiceClient;


    public List<Orders> getAllOrder(){
        return orderRepository.findAll();
    }

    public Optional<Orders> getOrderById(Long orderId){
        return orderRepository.findById(orderId);
    }


    public Orders placeOrderFromCart(Long userId, String shippingAddress){

        List<CartDTO> cartItems = cartServiceClient.getCartByUserId(userId);

        if(cartItems == null || cartItems.isEmpty()){
            throw new RuntimeException("Cannot place order: Cart is empty for user ID " + userId);
        }

        Double totalAmount = cartItems.stream()
                .mapToDouble(item -> item.getPrice() * item.getQuantity())
                .sum();

        // Validate stock before creating the order, then persist the decremented stock.
        for (CartDTO item : cartItems) {
            ProductDTO product = productServiceClient.getProductById(item.getProductId());
            Integer available = product.getStockQuantity();
            if (available == null || available < item.getQuantity()) {
                throw new IllegalStateException("Insufficient stock for product " + item.getProductId());
            }
        }
        for (CartDTO item : cartItems) {
            ProductDTO product = productServiceClient.getProductById(item.getProductId());
            productServiceClient.updateStock(item.getProductId(), java.util.Map.of("stock", product.getStockQuantity() - item.getQuantity()));
        }

        Orders order = Orders.builder()
                .userId(userId)
                .totalAmount(totalAmount)
                .status("PLACED")
                .shippingAddress(shippingAddress)
                .orderDate(LocalDateTime.now())
                .build();


        List<OrderItem> items = cartItems.stream().map(cartItem -> OrderItem.builder()
                .productId(cartItem.getProductId())
                .productName(cartItem.getProductName())
                .price(cartItem.getPrice())
                .quantity(cartItem.getQuantity())
                .order(order)
                .build()
        ).toList();

        order.setOrderItems(items);

        Orders savedOrder = orderRepository.save(order);

        cartServiceClient.clearCart(userId);

        return savedOrder;

    }

    public List<Orders> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId);
    }

    public Orders cancelOrder(Long orderId) {
        Orders order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));
        if ("CANCELLED".equalsIgnoreCase(order.getStatus())) return order;
        if ("PLACED".equalsIgnoreCase(order.getStatus())) {
            order.setStatus("CANCELLED");
            return orderRepository.save(order);
        }
        throw new IllegalStateException("Order cannot be cancelled from status: " + order.getStatus());
    }
}
