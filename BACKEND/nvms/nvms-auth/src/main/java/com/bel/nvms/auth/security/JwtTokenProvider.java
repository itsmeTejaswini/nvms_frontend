package com.bel.nvms.auth.security;

import com.bel.nvms.auth.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

@Component
public class JwtTokenProvider {

    @Value("${app.jwt.secret:DefaultSuperSecretKeyThatIsAtLeast64BytesLongToSatisfyHS512AlgorithmRequirementForSecurityPurposes12345}")
    private String jwtSecret;

    private SecretKey key;

    private static final long JWT_EXPIRATION_MIN = 15; // Changed to 1 min for testing - change it back to 15 mins

    @PostConstruct
    public void init() {
        this.key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateAccessToken(User user) {
        Instant now = Instant.now();
        // 15 minutes expiration for Access Token
        Instant expiryDate = now.plus(JWT_EXPIRATION_MIN, ChronoUnit.MINUTES);

        return Jwts.builder()
                .subject(user.getEmail())
                .claim("role", user.getRole().getName())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiryDate))
                .signWith(key)
                .compact();
    }

    public Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean validateToken(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (io.jsonwebtoken.ExpiredJwtException e) {
            // Log specific expiration if needed
            return false;
        } catch (Exception e) {
            return false;
        }
    }
} 
 