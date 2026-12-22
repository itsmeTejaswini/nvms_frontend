package com.bel.nvms.resource.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import com.bel.nvms.resource.entity.CandidateStatus;

public record VendorCandidateResponse(
        UUID publicId,
        String vendorId,
        String fullName,
        String emailAddress,
        String phoneNumber,
        String aadhaarMasked,
        String department,
        String tierCategory,
        Integer level,
        BigDecimal monthlySalary,
        BigDecimal totalCtc,
        String sourceCompany,
        LocalDate dateOfJoiningBel,
        LocalDate contractExpiry,
        String projectManagerInCharge,
        CandidateStatus status,
        String approvedBy,
        Instant approvedAt,
        String rejectedBy,
        Instant rejectedAt,
        String rejectionReason,
        boolean deleted,
        List<CandidateDocumentResponse> documents
) {}
