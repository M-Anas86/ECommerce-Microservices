package com.example.order.controller;

import com.example.order.dto.OrderRequestDTO;
import com.example.order.entity.Orders;
import com.example.order.services.OrderService;
import jakarta.persistence.criteria.Order;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.Map;


@RestController
@CrossOrigin(
        origins = {"http://localhost:5173", "http://localhost:3000"},
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS}
)
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping
    public List<Orders> getAllOrders(){
        return orderService.getAllOrder();
    }

    @GetMapping("/{id}")
    public Optional<Orders> getOrderById(@PathVariable("id") Long orderId){
        return orderService.getOrderById(orderId);
    }

//    @PostMapping()
//    public ResponseEntity<Orders> placeOrder(@RequestBody OrderRequest orderRequest){
//        Orders createOrder = orderService.placeOrder(orderRequest);
//        return new ResponseEntity<>(createOrder, HttpStatus.CREATED);
//    }

//    @GetMapping("/{userId}")
//    public List<Orders> getOrder(Long orderId){
//        return orderService.getOrder(orderId);
//    }

    @PostMapping("/checkout/{userId}")
    public ResponseEntity<Orders> checkout(@PathVariable("userId") Long userId, @RequestBody(required = false) Map<String, String> request) {
        String shippingAddress = request == null ? null : request.get("shippingAddress");
        return ResponseEntity.ok(orderService.placeOrderFromCart(userId, shippingAddress));
    }

    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<Orders> cancelOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.cancelOrder(orderId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Orders>> getOrdersByUser(@PathVariable("userId") Long userId) {
        return ResponseEntity.ok(orderService.getOrdersByUserId(userId));
    }
   // @GetMapping("/{userId}")

}
