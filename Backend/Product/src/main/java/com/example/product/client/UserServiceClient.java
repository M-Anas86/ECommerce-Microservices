package com.example.product.client;

import com.example.product.dto.UserDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "user-service", url = "${services.user.url:http://localhost:8090/api/user}")
public interface UserServiceClient {

        @GetMapping("/{userId}")
        UserDTO getUserById(@PathVariable("userId") Long userId);
}
