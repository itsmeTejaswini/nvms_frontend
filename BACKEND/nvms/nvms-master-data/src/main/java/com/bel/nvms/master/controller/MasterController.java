package com.bel.nvms.master.controller;

import com.bel.nvms.common.dto.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/master")
public class MasterController {

    @GetMapping("/items")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN', 'PROJECT_MANAGER')")
    public ResponseEntity<ApiResponse<String>> getMasterItems() {
        return ResponseEntity.ok(ApiResponse.success("Master items retrieved successfully", "List of critical inventory/resources"));
    }
}
