package com.bel.nvms.auth.repository;

import com.bel.nvms.auth.entity.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface UserSessionRepository extends JpaRepository<UserSession, Long> {
    Optional<UserSession> findByRefreshToken(String refreshToken);
    List<UserSession> findByUserIdOrderByLastActiveAsc(Long userId);
    List<UserSession> findByUserIdAndRefreshTokenExpiryAfterOrderByLastActiveAsc(Long userId, Instant now);
    void deleteByRefreshToken(String refreshToken);
    void deleteByUserId(Long userId);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM UserSession s WHERE s.refreshTokenExpiry < :now")
    void deleteExpiredSessions(@Param("now") Instant now);
	
}
