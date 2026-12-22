package com.bel.nvms.auth.service;

import com.bel.nvms.auth.dto.AuthResponse;
import com.bel.nvms.auth.dto.ForgotPasswordRequest;
import com.bel.nvms.auth.dto.LoginRequest;
import com.bel.nvms.auth.dto.RefreshTokenRequest;
import com.bel.nvms.auth.entity.User;
import com.bel.nvms.auth.entity.UserSession;
import com.bel.nvms.auth.repository.UserRepository;
import com.bel.nvms.auth.repository.UserSessionRepository;
import com.bel.nvms.auth.security.JwtTokenProvider;
import com.bel.nvms.common.exception.InvalidCredentialsException;
import com.bel.nvms.common.exception.InvalidTokenException;
import com.bel.nvms.common.exception.ResourceNotFoundException;
import com.bel.nvms.common.exception.UserBlockedException;
import com.bel.nvms.common.service.AuditLogService;
import com.bel.nvms.common.dto.AuditContext;
import com.bel.nvms.common.utils.DeviceUtils;
import com.bel.nvms.common.utils.IpUtils;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.context.ApplicationContext;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UserSessionRepository userSessionRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final HttpServletRequest httpRequest;
    private final JwtTokenProvider jwtTokenProvider;
    
    private final ApplicationContext applicationContext; // Injected at container level, no circular dependency at startup

    private static final int MAX_FAILED_ATTEMPTS = 3;

    public AuthService(UserRepository userRepository, 
    		UserSessionRepository userSessionRepository, 
    		PasswordEncoder passwordEncoder, 
    		AuditLogService auditLogService, 
    		ApplicationContext applicationContext, 
    		HttpServletRequest httpRequest, 
    		JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.userSessionRepository = userSessionRepository;
        this.passwordEncoder = passwordEncoder;
		this.auditLogService = auditLogService;
        this.applicationContext = applicationContext;
        this.httpRequest = httpRequest;
        this.jwtTokenProvider = jwtTokenProvider;
    }
    
    // Login Request
    @Transactional
    public AuthResponse authenticate(LoginRequest request, String deviceInfo, String ipAddress) {
        String identifier = request.getIdentifier().trim();
        String clientIp = ipAddress != null ? ipAddress : "UNKNOWN"; 
        AuditContext context = new AuditContext(identifier, clientIp, httpRequest.getHeader("User-Agent"));

        User user = userRepository.findByEmailOrEmpId(identifier)
                .orElseGet(() -> {
                    auditLogService.logEvent("AUTHENTICATION", "Failed login attempt: unknown identifier " + identifier, context);
                    throw new InvalidCredentialsException("Invalid credentials");
                });

        // Check if account is locked due to max failed attempts and handle lock duration (e.g., auto-unlock after 30 mins)
        if (user.isLocked()) {
        	// Auto-unlock ONLY if locked by failed attempts (lockTime is present) and 30 mins have passed
            if (user.getLockTime() != null && user.getLockTime().plus(30, ChronoUnit.MINUTES).isBefore(Instant.now())) {
                user.setLocked(false);
                user.setFailedLoginAttempts(0);
                user.setLockTime(null);
                userRepository.save(user);
            } else {
                auditLogService.logEvent("SECURITY", "Blocked login attempt on locked account: " + user.getEmail(), context);
                throw new UserBlockedException("Account is locked. Try again later or contact admin.");
            }
        }
        
        // Check if the user is deleted
        if (user.getIsDeleted()) {
            auditLogService.logEvent("SECURITY", "Blocked login attempt on deleted account: " + user.getEmail(), context);
            throw new UserBlockedException("Account is deleted. Contact admin.");
        }

        // Validate password match
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
        	// Increment and persist failure count in a separate transaction so it doesn't get rolled back
        	// Fetch proxy dynamically at runtime to honor @Transactional(propagation = REQUIRES_NEW)
            applicationContext.getBean(AuthService.class).handleFailedLogin(user);
            throw new InvalidCredentialsException("Invalid credentials");
        }

        // Successful login: Reset failures, unlock if needed, and set loggedIn = true	
        handleSuccessfulLogin(user);

        // Enforce Max 5 Devices Limit (Evict oldest active sessions if limit reached)
        List<UserSession> activeSessions = userSessionRepository.findByUserIdAndRefreshTokenExpiryAfterOrderByLastActiveAsc(user.getId(), Instant.now());
        while (activeSessions.size() >= 5) {
            userSessionRepository.delete(activeSessions.get(0));
            activeSessions.remove(0);
        }

        // Generate Tokens (Access Token: 15 mins, Refresh Token: 10 hours)
        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = java.util.UUID.randomUUID().toString();
        String parsedDevice = DeviceUtils.parseDevice(deviceInfo);

        // Save New Session Record
        UserSession session = new UserSession();
        session.setUser(user);
        session.setRefreshToken(refreshToken);
        session.setRefreshTokenExpiry(Instant.now().plus(10, ChronoUnit.HOURS));
        session.setDeviceInfo(parsedDevice);
        session.setIpAddress(clientIp);
        session.setLastActive(Instant.now());
        userSessionRepository.save(session);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().getName())
                .loggedIn(user.isLoggedIn())
                .build();
    }

    /**
     * Runs in a separate transaction so failed attempts are saved 
     * even though authenticate() throws an exception.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void handleFailedLogin(User user) {
    	
    	String clientIp = IpUtils.getClientIpAddress(httpRequest);
    	AuditContext context = new AuditContext(user.getEmail(), clientIp, httpRequest.getHeader("User-Agent"));
    	
        int attempts = user.getFailedLoginAttempts() + 1;
        user.setFailedLoginAttempts(attempts);

        if (attempts >= MAX_FAILED_ATTEMPTS) {
            user.setLocked(true);
            user.setLockTime(Instant.now()); // Marks this as a time-based failure lock
            auditLogService.logEvent("SECURITY", "Account locked due to max failed attempts: " + user.getEmail(), context);
        } else {
            auditLogService.logEvent("AUTHENTICATION", "Failed password attempt for user: " + user.getEmail(), context);
        }
        userRepository.save(user);
    }

    @Transactional
    public void handleSuccessfulLogin(User user) {
        user.setFailedLoginAttempts(0);
        user.setLocked(false);
        user.setLockTime(null);
        user.setLoggedIn(true);
        userRepository.save(user);
        
        String clientIp = IpUtils.getClientIpAddress(httpRequest);
        AuditContext context = new AuditContext(user.getEmail(), clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("AUTHENTICATION", "Successful login for user: " + user.getEmail(), context);
    }    
    
    // Session Logout
    @Transactional
    public void logoutSession(String refreshToken) {
        userSessionRepository.findByRefreshToken(refreshToken).ifPresent(session -> {
            User user = session.getUser();
            userSessionRepository.delete(session);

            // Check if user has any remaining sessions across other devices
            List<UserSession> remainingSessions = userSessionRepository.findByUserIdOrderByLastActiveAsc(user.getId());
            if (remainingSessions.isEmpty()) {
                user.setLoggedIn(false);
                userRepository.save(user);
            }
            
            String clientIp = IpUtils.getClientIpAddress(httpRequest);
            AuditContext context = new AuditContext(user.getEmail(), clientIp, httpRequest.getHeader("User-Agent"));
            auditLogService.logEvent("AUTHENTICATION", "User logged out successfully: " + user.getEmail(), context);
        });
    }
    
    // Logout from all devices
    @Transactional
    public void logoutAll(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // 1. Delete all active sessions for this user immediately on logout
        userSessionRepository.deleteByUserId(user.getId());

        // 2. Check if they have any other sessions left (just to be safe, though deleteByUserId wipes all)
        boolean hasActiveSessions = !userSessionRepository.findByUserIdOrderByLastActiveAsc(user.getId()).isEmpty();
        
        user.setLoggedIn(hasActiveSessions);
        userRepository.save(user);

        // 3. Audit log the logout
        String clientIp = IpUtils.getClientIpAddress(httpRequest);
        AuditContext context = new AuditContext(user.getEmail(), clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("AUTHENTICATION", "User logged out from all devices: " + user.getEmail(), context);
    }
    
    // Forgot Password Request
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        String email = request.email().toLowerCase().trim();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with this email"));

        // Verify Date of Birth match
        if (user.getDob() == null || !user.getDob().equals(request.dob())) {
            throw new InvalidCredentialsException("Provided Date of Birth does not match our records");
        }

        // Update password, clear locks, and reset failure counts
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setFailedLoginAttempts(0);
        user.setLocked(false);
        user.setLockTime(null);
        user.setLoggedIn(false);
        
        // Invalidate existing sessions for security
        userSessionRepository.deleteByUserId(user.getId());
        userRepository.save(user);

        // Audit Log Entry
        String clientIp = IpUtils.getClientIpAddress(httpRequest);
        AuditContext context = new AuditContext(user.getEmail(), clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("SECURITY", "Password successfully reset via Forgot Password flow for: " + user.getEmail(), context);
    }
    
    // Refresh Token Request
    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        UserSession session = userSessionRepository.findByRefreshToken(request.getRefreshToken())
                .orElseThrow(() -> new InvalidTokenException("Invalid or revoked refresh token"));

        // 1. Check Absolute Expiry (Hard cap: e.g., 10 hours since initial login)
        if (session.getRefreshTokenExpiry().isBefore(Instant.now())) {
            userSessionRepository.delete(session);
            throw new InvalidTokenException("Session has expired. Please log in again.");
        }

        // 2. Check Sliding Inactivity Timeout (e.g., 1 hour of total idle silence)
        if (session.getLastActive().plus(1, ChronoUnit.HOURS).isBefore(Instant.now())) {
            userSessionRepository.delete(session);
            throw new InvalidTokenException("Session expired due to inactivity.");
        }

        // 3. Update last active timestamp to slide the inactivity window forward
        session.setLastActive(Instant.now());
        userSessionRepository.saveAndFlush(session);

        User user = session.getUser();
        String newAccessToken = jwtTokenProvider.generateAccessToken(user);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(session.getRefreshToken())
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().getName())
                .loggedIn(true)
                .build();
    }
    
}


