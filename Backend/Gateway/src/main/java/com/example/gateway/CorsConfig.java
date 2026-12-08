package com.example.gateway;

import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig {

 @Value("${cors.allowed-origins:http://localhost:5173,http://localhost:3000,https://*.vercel.app,https://*.netlify.app,https://*.onrender.com}")
 private String allowedOrigins;

 @Bean
 public CorsWebFilter corsWebFilter() {

  CorsConfiguration config = new CorsConfiguration();

  List<String> patterns = Arrays.stream(allowedOrigins.split(","))
          .map(String::trim)
          .filter(s -> !s.isEmpty())
          .toList();
  config.setAllowedOriginPatterns(patterns);

  config.setAllowedMethods(
          List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
  );

  config.setAllowedHeaders(List.of("*"));

  config.setAllowCredentials(false);

  UrlBasedCorsConfigurationSource source =
          new UrlBasedCorsConfigurationSource();

  source.registerCorsConfiguration("/**", config);

  return new CorsWebFilter(source);
 }
}