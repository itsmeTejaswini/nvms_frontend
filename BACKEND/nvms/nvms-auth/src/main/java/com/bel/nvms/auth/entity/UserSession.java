package com.bel.nvms.auth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;

import com.bel.nvms.common.entity.MinimalBaseEntity;

@Getter
@Setter
@Entity
@Table(name = "user_sessions", schema = "auth")
public class UserSession extends MinimalBaseEntity{
	
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "refresh_token", nullable = false, length = 512)
    private String refreshToken;

    @Column(name = "refresh_token_expiry", nullable = false)
    private Instant refreshTokenExpiry;

    @Column(name = "device_info", length = 255)
    private String deviceInfo;

    @Column(name = "ip_address", length = 50)
    private String ipAddress;

    @Column(name = "last_active", nullable = false)
    private Instant lastActive;
    
}