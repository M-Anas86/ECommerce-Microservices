package com.example.Users.security;

import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private static final String TEST_SECRET = "test-only-signing-key-with-more-than-32-bytes-0123456789";

    @Test
    void generatesAndValidatesTokenWithExpectedClaims() {
        JwtUtil jwtUtil = new JwtUtil(TEST_SECRET);

        String token = jwtUtil.generateToken(42L, "buyer@example.com", "BUYER");

        assertNotNull(token);
        assertEquals("buyer@example.com", jwtUtil.extractUsername(token));
        assertTrue(jwtUtil.validateToken(token, "buyer@example.com"));
        assertFalse(jwtUtil.validateToken(token, "other@example.com"));
        Long userId = jwtUtil.extractClaim(token, claims -> claims.get("userId", Long.class));
        assertEquals(42L, userId);
        assertEquals("BUYER", jwtUtil.extractClaim(token, claims -> claims.get("role", String.class)));
        assertTrue(jwtUtil.extractClaim(token, Claims::getExpiration).getTime() > System.currentTimeMillis());
    }

    @Test
    void rejectsShortOrBlankSecret() {
        assertThrows(IllegalArgumentException.class, () -> new JwtUtil(""));
        assertThrows(IllegalArgumentException.class, () -> new JwtUtil("too-short-secret"));
    }
}
