package com.bel.nvms.auth.service;

import com.bel.nvms.auth.dto.ChangePasswordRequest;
import com.bel.nvms.auth.dto.RoleResponse;
import com.bel.nvms.auth.dto.UserRegistrationRequest;
import com.bel.nvms.auth.dto.UserResponse;
import com.bel.nvms.auth.entity.Role;
import com.bel.nvms.auth.entity.User;
import com.bel.nvms.auth.repository.RoleRepository;
import com.bel.nvms.auth.repository.UserRepository;
import com.bel.nvms.auth.repository.UserSessionRepository;
import com.bel.nvms.common.dto.AuditContext;
import com.bel.nvms.common.exception.BadRequestException;
import com.bel.nvms.common.exception.InvalidCredentialsException;
import com.bel.nvms.common.exception.ResourceNotFoundException;
import com.bel.nvms.common.service.AuditLogService;
import com.bel.nvms.common.utils.IpUtils;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserSessionRepository userSessionRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final HttpServletRequest httpRequest;

    public UserService(UserRepository userRepository, UserSessionRepository userSessionRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder, AuditLogService auditLogService, HttpServletRequest httpRequest) {
        this.userRepository = userRepository;
        this.userSessionRepository = userSessionRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
        this.httpRequest = httpRequest;
    }
    
    // Create User
    @Transactional
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public UserResponse createUser(UserRegistrationRequest request, String performedByAdmin) {  	
        // 1. Business Check: Duplicate Email
        if (userRepository.findByEmail(request.getEmail().toLowerCase().trim()).isPresent()) {
            throw new BadRequestException("Email is already registered");
        }

        // 2. Business Check: Duplicate Employee ID
        if (userRepository.findByEmpId(request.getEmpId().trim()).isPresent()) {
            throw new BadRequestException("Employee ID is already registered");
        }

        // 3. Business Check: Validate Roles existence (Updated for Soft Delete)
        // We now use findByNameAndIsDeletedFalse to ignore soft-deleted roles
        Role assignedRole = roleRepository.findByNameAndIsDeletedFalse(request.getRole().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + request.getRole()));

        User user = new User();
        user.setEmpId(request.getEmpId().trim());
        user.setName(request.getName().trim());
        user.setEmail(request.getEmail().toLowerCase().trim());
        user.setMobile(request.getMobile() != null ? request.getMobile().trim() : null);
        user.setDob(request.getDob());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(assignedRole);

        User savedUser = userRepository.save(user);
        String clientIp = IpUtils.getClientIpAddress(httpRequest);
    	AuditContext context = new AuditContext(performedByAdmin, clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("ADMIN_ACTION", "New user registered with email: " + savedUser.getEmail() + " by " + performedByAdmin, context);
        return mapToResponse(savedUser);
    }

    // Get all Users
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    // Get all Active Users
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public List<UserResponse> getActiveUsers() {
        return userRepository.findByIsDeletedFalse().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Get all Deleted Users
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public List<UserResponse> getDeletedUsers() {
        return userRepository.findByIsDeletedTrue().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    // Restore Deleted User
    @Transactional
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public UserResponse restoreUser(UUID publicId, String performedByAdmin) {
        User user = userRepository.findByPublicIdAndIsDeletedTrue(publicId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + publicId));
        user.setIsDeleted(false);
        user.setDeletedAt(null);
        user.setDeletedBy(null);
        user.setLocked(false);
        user.setLockTime(null);
        user.setFailedLoginAttempts(0);
        User updatedUser = userRepository.save(user);

        String clientIp = IpUtils.getClientIpAddress(httpRequest);
    	AuditContext context = new AuditContext(performedByAdmin, clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("SECURITY_ADMIN", "User account " + user.getEmail() + " was restored by " + performedByAdmin, context);

        return mapToResponse(updatedUser);
    }
    
    // User Change Password
    @Transactional
    public void changePassword(ChangePasswordRequest request) {
    	String currentEmail = SecurityContextHolder.getContext().getAuthentication().getName();
    	
    	User user = userRepository.findByEmailAndIsDeletedFalse(currentEmail)
    	        .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String clientIp = IpUtils.getClientIpAddress(httpRequest);
        AuditContext context = new AuditContext(user.getEmail(), clientIp, httpRequest.getHeader("User-Agent"));
        
        if (!passwordEncoder.matches(request.oldPassword(), user.getPassword())) {
        	auditLogService.logEvent("SECURITY", "User failed to changed their password (Incorrect old password): " + user.getEmail(), context);
            throw new InvalidCredentialsException("Incorrect old password");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        
        auditLogService.logEvent("SECURITY", "User successfully changed their password: " + user.getEmail(), context);
    }
    
    // Admin Reset User Password
    @Transactional
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public UserResponse adminResetPassword(UUID publicId, String newPassword, String performedByAdmin) {
        User user = userRepository.findByPublicIdAndIsDeletedFalse(publicId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
       
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setFailedLoginAttempts(0);
        user.setLocked(false);
        user.setLockTime(null);
        userRepository.save(user);

        String clientIp = IpUtils.getClientIpAddress(httpRequest);
    	AuditContext context = new AuditContext(performedByAdmin, clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("SECURITY_ADMIN", "User account " + user.getEmail() + " password was changed by " + performedByAdmin, context);
        return mapToResponse(user);
    }
    
    // Get all Roles
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public List<RoleResponse> getAllRoles() {
        return roleRepository.findAll().stream()
                .map(this::mapToRoleResponse)
                .collect(Collectors.toList());
    }
    
    // Get all Active Roles
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public List<RoleResponse> getActiveRoles() {
        return roleRepository.findByIsDeletedFalse().stream()
                .map(this::mapToRoleResponse)
                .collect(Collectors.toList());
    }

    // Get all Deleted Roles
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public List<RoleResponse> getDeletedRoles() {
        return roleRepository.findByIsDeletedTrue().stream()
                .map(this::mapToRoleResponse)
                .collect(Collectors.toList());
    }
    
    // Restore Deleted Roles
    @Transactional
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public RoleResponse restoreRole(UUID publicId, String performedByAdmin) {
        Role role = roleRepository.findByPublicIdAndIsDeletedTrue(publicId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + publicId));
        role.setIsDeleted(false);
        role.setDeletedAt(null);
        role.setDeletedBy(null);
        Role updatedRole = roleRepository.save(role);

        String clientIp = IpUtils.getClientIpAddress(httpRequest);
    	AuditContext context = new AuditContext(performedByAdmin, clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("SECURITY_ADMIN", "Role" + role.getName() + " was restored by " + performedByAdmin, context);

        return mapToRoleResponse(updatedRole);
    }

    // Get User by Public ID
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public UserResponse findByPublicIdAndIsDeletedFalse(UUID publicId) {
        User user = userRepository.findByPublicId(publicId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + publicId));
        return mapToResponse(user);
    }
    
    // Get Active Users by Role
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public List<UserResponse> getUsersByRole(String roleName) {
    	String formattedRole = roleName.trim().toUpperCase();
    	
    	// 1. Ensure the role exists and is active (not soft-deleted)
        roleRepository.findByNameAndIsDeletedFalse(formattedRole)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found or is inactive: " + formattedRole));

        // 2. Fetch only active users assigned to this active role
        return userRepository.findActiveUsersByRoleName(formattedRole).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Toggle User Lock Status
    @Transactional
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public UserResponse toggleUserLockStatus(UUID publicId, boolean lock, String performedByAdmin) {
        User user = userRepository.findByPublicIdAndIsDeletedFalse(publicId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + publicId));

        if ("SUPERADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("SuperAdmin account cannot be locked.");
        }

        user.setLocked(lock);
        if (lock) {
        	user.setLockTime(null); // Explicitly nullify so the 30-min auto-unlock check ignores admin locks
            user.setLoggedIn(false); // Force session drop on lock
            // Invalidate all active sessions for this user immediately upon locking
            userSessionRepository.deleteByUserId(user.getId());
        } else {
            user.setLockTime(null);
            user.setFailedLoginAttempts(0);
        }
        
        User savedUser = userRepository.save(user);
        String action = lock ? "locked" : "unlocked";
        String clientIp = IpUtils.getClientIpAddress(httpRequest);
    	AuditContext context = new AuditContext(performedByAdmin, clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("SECURITY_ADMIN", "User account " + user.getEmail() + " was " + action + " by " + performedByAdmin, context);
        
        return mapToResponse(savedUser);
    }
    
    // Update User Role
    @Transactional
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public void updateUserRole(UUID publicId, String newRoleName, String performedByAdmin) {
        User user = userRepository.findByPublicIdAndIsDeletedFalse(publicId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if ("SUPERADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("SuperAdmin role cannot be changed.");
        }

        String oldRole = user.getRole().getName();
        Role role = roleRepository.findByName(newRoleName)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + newRoleName));
        
        user.setRole(role);
        userRepository.save(user);
        String clientIp = IpUtils.getClientIpAddress(httpRequest);
    	AuditContext context = new AuditContext(performedByAdmin, clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("SECURITY_ADMIN", "Role changed for user " + user.getEmail() + " from " + oldRole + " to " + newRoleName + " by " + performedByAdmin, context);
    }
    
    // Soft Delete User
    @Transactional
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public void softDeleteUser(UUID publicId, String performedByAdmin) {
        User user = userRepository.findByPublicIdAndIsDeletedFalse(publicId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + publicId));

        if ("SUPERADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("SuperAdmin account cannot be deleted.");
        }

        user.setIsDeleted(true);
        user.setDeletedAt(Instant.now());
        user.setDeletedBy(performedByAdmin);
        user.setLoggedIn(false);
        // Wipe sessions on delete
        userSessionRepository.deleteByUserId(user.getId());
        userRepository.save(user);
        String clientIp = IpUtils.getClientIpAddress(httpRequest);
    	AuditContext context = new AuditContext(performedByAdmin, clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("USER_ACTION", "User account soft-deleted: " + user.getEmail() + " by " + performedByAdmin, context);
    }

    // Soft Delete Role
    @Transactional
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public void softDeleteRole(UUID publicId, String performedByAdmin) {
        Role role = roleRepository.findByPublicIdAndIsDeletedFalse(publicId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found"));
        
        System.out.println("jshgdjsdgf: " +role.getName());
        
        if (role.isSystemRole()) {
            throw new BadRequestException("System core roles cannot be deleted.");
        }

        role.setIsDeleted(true);
        role.setDeletedAt(Instant.now());
        role.setDeletedBy(performedByAdmin);
        roleRepository.save(role);
        String clientIp = IpUtils.getClientIpAddress(httpRequest);
    	AuditContext context = new AuditContext(performedByAdmin, clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("SECURITY_ADMIN", "Role soft-deleted: " + role.getName() + " by " + performedByAdmin, context);
    }
    
    // Add Role
    @Transactional
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public void addRole(String roleName, String performedByAdmin) {
        String formattedRole = roleName.toUpperCase().trim();
        if (roleRepository.findByName(formattedRole).isPresent()) {
            throw new BadRequestException("Role already exists");
        }

        Role role = new Role();
        role.setName(formattedRole);
        roleRepository.save(role);
        String clientIp = IpUtils.getClientIpAddress(httpRequest);
    	AuditContext context = new AuditContext(performedByAdmin, clientIp, httpRequest.getHeader("User-Agent"));
        auditLogService.logEvent("SECURITY_ADMIN", "New role added: " + formattedRole + " by " + performedByAdmin, context);
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .publicId(user.getPublicId())
                .empId(user.getEmpId())
                .name(user.getName())
                .email(user.getEmail())
                .mobile(user.getMobile())
                .isLocked(user.isLocked())
                .role(user.getRole() != null ? user.getRole().getName() : null)
                .build();
    }
    
    private RoleResponse mapToRoleResponse(Role role) {
        return RoleResponse.builder()
                .publicId(role.getPublicId())
                .name(role.getName())
                .build();
    }
}
