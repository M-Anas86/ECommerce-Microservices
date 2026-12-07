package com.example.Users.repository;

import com.example.Users.dto.ProductDTO;
import com.example.Users.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.stereotype.Repository;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
//    Optional<User> findByid(Long userId);
//      Optional<User> deleteUserById(Long userid);
      //      List<ProductDTO> getProductByUserId(Long userId);
}
