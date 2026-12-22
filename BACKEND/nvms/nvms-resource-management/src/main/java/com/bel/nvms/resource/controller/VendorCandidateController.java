package com.bel.nvms.resource.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.bel.nvms.common.dto.ApiResponse;
import com.bel.nvms.resource.dto.CandidateRejectionRequest;
import com.bel.nvms.resource.dto.SalaryStructureResponse;
import com.bel.nvms.resource.dto.VendorCandidateRequest;
import com.bel.nvms.resource.dto.VendorCandidateResponse;
import com.bel.nvms.resource.service.VendorCandidateService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/vendors")
public class VendorCandidateController {

    private final VendorCandidateService candidateService;

    public VendorCandidateController(VendorCandidateService candidateService) {
        this.candidateService = candidateService;
    }

    @Operation(summary = "Create a vendor candidate request")
    @PostMapping(value = "/vendor-candidates", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN', 'PROJECT_MANAGER')")
    public ResponseEntity<ApiResponse<VendorCandidateResponse>> createCandidate(
            @Parameter(description = "JSON candidate details",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = VendorCandidateRequest.class)))
            @Valid @RequestPart("candidate") VendorCandidateRequest candidate,
            @RequestPart(value = "photo", required = false) MultipartFile photo,
            @RequestPart(value = "aadhaarCard", required = false) MultipartFile aadhaarCard,
            @RequestPart(value = "policeVerification", required = false) MultipartFile policeVerification,
            @RequestPart(value = "offerLetter", required = false) MultipartFile offerLetter) {

        VendorCandidateResponse response = candidateService.create(candidate, photo, aadhaarCard,
                policeVerification, offerLetter);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Vendor candidate request created with PENDING status", response));
    }

    @Operation(summary = "Get all non-deleted vendor candidates")
    @GetMapping("/vendor-candidates")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN', 'PROJECT_MANAGER')")
    public ResponseEntity<ApiResponse<List<VendorCandidateResponse>>> getAllCandidates() {
        return ResponseEntity.ok(ApiResponse.success(candidateService.getAll()));
    }

    @Operation(summary = "Get pending vendor candidate requests")
    @GetMapping("/vendor-candidates/pending")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<VendorCandidateResponse>>> getPendingCandidates() {
        return ResponseEntity.ok(ApiResponse.success(candidateService.getPending()));
    }

    @Operation(summary = "Get vendor candidate details")
    @GetMapping("/vendor-candidates/{publicId}")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN', 'PROJECT_MANAGER')")
    public ResponseEntity<ApiResponse<VendorCandidateResponse>> getCandidate(@PathVariable UUID publicId) {
        return ResponseEntity.ok(ApiResponse.success(candidateService.getByPublicId(publicId)));
    }

    @Operation(summary = "Update vendor candidate details")
    @PutMapping(value = "/vendor-candidates/{publicId}", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN', 'PROJECT_MANAGER')")
    public ResponseEntity<ApiResponse<VendorCandidateResponse>> updateCandidate(
            @PathVariable UUID publicId, @Valid @RequestBody VendorCandidateRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Vendor candidate updated successfully", candidateService.update(publicId, request)));
    }

    @Operation(summary = "Approve a pending vendor candidate")
    @PutMapping("/vendor-candidates/{publicId}/approve")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<VendorCandidateResponse>> approveCandidate(@PathVariable UUID publicId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Vendor candidate approved successfully", candidateService.approve(publicId)));
    }

    @Operation(summary = "Reject a pending vendor candidate")
    @PutMapping("/vendor-candidates/{publicId}/reject")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<VendorCandidateResponse>> rejectCandidate(
            @PathVariable UUID publicId, @Valid @RequestBody CandidateRejectionRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Vendor candidate rejected", candidateService.reject(publicId, request.reason())));
    }

    @Operation(summary = "Close an active vendor candidate")
    @PutMapping("/vendor-candidates/{publicId}/close")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<VendorCandidateResponse>> closeCandidate(@PathVariable UUID publicId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Vendor candidate closed successfully", candidateService.close(publicId)));
    }

    @Operation(summary = "Soft-delete a vendor candidate")
    @DeleteMapping("/vendor-candidates/{publicId}")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN','PROJECT_MANAGER')")
    public ResponseEntity<ApiResponse<Void>> softDeleteCandidate(@PathVariable UUID publicId) {
        candidateService.softDelete(publicId);
        return ResponseEntity.ok(ApiResponse.success("Vendor candidate moved to deleted records", null));
    }

    @Operation(summary = "Restore a soft-deleted vendor candidate")
    @PutMapping("/vendor-candidates/{publicId}/restore")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<VendorCandidateResponse>> restoreCandidate(@PathVariable UUID publicId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Vendor candidate restored successfully", candidateService.restore(publicId)));
    }

    @Operation(summary = "Permanently delete a soft-deleted vendor candidate and its documents")
    @DeleteMapping("/vendor-candidates/{publicId}/permanent")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<ApiResponse<Void>> permanentlyDeleteCandidate(@PathVariable UUID publicId) {
        candidateService.permanentDelete(publicId);
        return ResponseEntity.ok(ApiResponse.success("Vendor candidate permanently deleted", null));
    }

    @GetMapping("/salary-structures")
    @PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN', 'PROJECT_MANAGER')")
    public ResponseEntity<ApiResponse<List<SalaryStructureResponse>>> getSalaryStructures() {
        return ResponseEntity.ok(ApiResponse.success(candidateService.getSalaryStructures()));
    }
}
