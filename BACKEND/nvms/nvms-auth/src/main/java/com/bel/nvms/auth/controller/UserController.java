package com.bel.nvms.auth.controller;

import com.bel.nvms.auth.dto.AdminPasswordResetRequest;
import com.bel.nvms.auth.dto.ChangePasswordRequest;
import com.bel.nvms.auth.dto.RoleResponse;
import com.bel.nvms.auth.dto.UserRegistrationRequest;
import com.bel.nvms.auth.dto.UserResponse;
import com.bel.nvms.auth.service.UserService;
import com.bel.nvms.common.dto.ApiResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/users")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(@Valid @RequestBody UserRegistrationRequest request,
        Authentication authentication) {
        String performedBy = getUsername(authentication);
        UserResponse response = userService.createUser(request, performedBy);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("User registered successfully", response));
    }

    @GetMapping("/users/all")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        List<UserResponse> users = userService.getAllUsers();
        return ResponseEntity.ok(ApiResponse.success(users));
    }
    
    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getActiveUsers() {
        List<UserResponse> users = userService.getActiveUsers();
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @GetMapping("/users/deleted")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getDeletedUsers() {
        List<UserResponse> users = userService.getDeletedUsers();
        return ResponseEntity.ok(ApiResponse.success(users));
    }
    
    @PatchMapping("/users/{publicId}/restore")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> restoreUser(
       @PathVariable UUID publicId,
       Authentication authentication) {
       String performedBy = getUsername(authentication);
       UserResponse restoredUser = userService.restoreUser(publicId, performedBy);
       return ResponseEntity.ok(ApiResponse.success("User restored successfully", restoredUser));
    }
    
    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<Object>> changePassword(
    		Principal principal, 
    		@RequestBody ChangePasswordRequest request) {
        userService.changePassword(request);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully!", null));
    }
    
    @PutMapping("/admin/{publicId}/reset-password")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> adminResetPassword(
            @PathVariable UUID publicId, 
            @Valid @RequestBody AdminPasswordResetRequest request,
            Authentication authentication) {         
        String performedBy = getUsername(authentication);
        UserResponse updatedUser = userService.adminResetPassword(publicId, request.newPassword(), performedBy);      
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully!", updatedUser));
    }
    
    @GetMapping("/roles/all")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<RoleResponse>>> getAllRoles() {
        List<RoleResponse> roles = userService.getAllRoles();
        return ResponseEntity.ok(ApiResponse.success(roles));
    }
    
    @GetMapping("/roles")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<RoleResponse>>> getActiveRoles() {
        List<RoleResponse> roles = userService.getActiveRoles();
        return ResponseEntity.ok(ApiResponse.success(roles));
    }

    @GetMapping("/roles/deleted")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<RoleResponse>>> getDeletedRoles() {
        List<RoleResponse> roles = userService.getDeletedRoles();
        return ResponseEntity.ok(ApiResponse.success(roles));
    }
    
    @PatchMapping("/roles/{publicId}/restore")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<RoleResponse>> restoreRole(
        @PathVariable UUID publicId,
        Authentication authentication) {
        String performedBy = getUsername(authentication);
        RoleResponse restoredRole = userService.restoreRole(publicId, performedBy);
        return ResponseEntity.ok(ApiResponse.success("Role restored successfully",restoredRole));
    }

    @GetMapping("/users/{publicId}")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> getUserByPublicId(@PathVariable UUID publicId) {
        UserResponse user = userService.findByPublicIdAndIsDeletedFalse(publicId);
        return ResponseEntity.ok(ApiResponse.success(user));
    }
    
    @GetMapping("/users/role/{roleName}")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getUsersByRole(@PathVariable String roleName) {
    	List<UserResponse> users = userService.getUsersByRole(roleName.toUpperCase());
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @PatchMapping("/users/{publicId}/lock")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> toggleUserLockStatus(
            @PathVariable UUID publicId,
            @RequestParam boolean locked,
            Authentication authentication) {
        String performedBy = getUsername(authentication);
        UserResponse user = userService.toggleUserLockStatus(publicId, locked, performedBy);
        return ResponseEntity.ok(ApiResponse.success("User lock status updated successfully", user));
    }

    @PatchMapping("/users/{publicId}/role")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> updateUserRole(
            @PathVariable UUID publicId,
            @RequestParam @NotBlank String role,
            Authentication authentication) {
        String performedBy = getUsername(authentication);
        userService.updateUserRole(publicId, role.toUpperCase().trim(), performedBy);
        return ResponseEntity.ok(ApiResponse.success("User role updated successfully", null));
    }

    @DeleteMapping("/users/{publicId}")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> softDeleteUser(
            @PathVariable UUID publicId,
            Authentication authentication) {
        String performedBy = getUsername(authentication);
        userService.softDeleteUser(publicId, performedBy);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully", null));
    }

    @PostMapping("/roles")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> addRole(
            @RequestParam @NotBlank String roleName,
            Authentication authentication) {
        String performedBy = getUsername(authentication);
        userService.addRole(roleName, performedBy);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Role added successfully", null));
    }

    @DeleteMapping("/roles/{publicId}")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> softDeleteRole(
            @PathVariable UUID publicId,
            Authentication authentication) {
        String performedBy = getUsername(authentication);
        userService.softDeleteRole(publicId, performedBy);
        return ResponseEntity.ok(ApiResponse.success("Role soft-deleted successfully", null));
    }
    
    private String getUsername(Authentication authentication) {
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getName();
        }
        return "SYSTEM";
    }

}
