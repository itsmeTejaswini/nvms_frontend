package com.bel.nvms.resource.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

import com.bel.nvms.common.entity.MinimalBaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "vendor_candidates")
public class VendorCandidate extends MinimalBaseEntity {

    @Column(name = "vendor_id", nullable = false, length = 50)
    private String vendorId;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(name = "email_address", nullable = false, length = 180)
    private String emailAddress;

    @Column(name = "phone_number", nullable = false, length = 10, unique = true)
    private String phoneNumber;

    // Aadhaar is encrypted before it reaches this column. Never return this value from an API.
    @Column(name = "aadhaar_encrypted", nullable = false, columnDefinition = "TEXT")
    private String aadhaarEncrypted;

    // Keyed HMAC digest is used only for duplicate detection.
    @Column(name = "aadhaar_hash", nullable = false, length = 64, unique = true)
    private String aadhaarHash;

    @Column(name = "aadhaar_last4", nullable = false, length = 4)
    private String aadhaarLast4;

    @Column(name = "department", nullable = false, length = 120)
    private String department;

    @Column(name = "tier_category", nullable = false, length = 40)
    private String tierCategory;

    @Column(name = "level", nullable = false)
    private Integer level;

    @Column(name = "monthly_salary", nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlySalary;

    @Column(name = "total_ctc", nullable = false, precision = 14, scale = 2)
    private BigDecimal totalCtc;

    @Column(name = "source_company", nullable = false, length = 180)
    private String sourceCompany;

    @Column(name = "date_of_joining_bel", nullable = false)
    private LocalDate dateOfJoiningBel;

    @Column(name = "contract_expiry", nullable = false)
    private LocalDate contractExpiry;

    @Column(name = "project_manager_in_charge", nullable = false, length = 150)
    private String projectManagerInCharge;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private CandidateStatus status = CandidateStatus.PENDING;

    @Column(name = "approved_by", length = 180)
    private String approvedBy;

    @Column(name = "approved_at")
    private Instant approvedAt;

    @Column(name = "rejected_by", length = 180)
    private String rejectedBy;

    @Column(name = "rejected_at")
    private Instant rejectedAt;

    @Column(name = "rejection_reason", length = 1000)
    private String rejectionReason;

    @Column(name = "is_deleted", nullable = false)
    private boolean deleted = false;

    @Column(name = "deleted_by", length = 180)
    private String deletedBy;

    @Column(name = "deleted_at")
    private Instant deletedAt;
}
