package com.bel.nvms.common.entity;

import jakarta.persistence.*;
import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;
import java.security.SecureRandom;
/*import java.time.LocalDateTime;*/

@Getter
@Setter
@MappedSuperclass
@EntityListeners({AuditingEntityListener.class, FullAuditEntityListener.class})

public class BaseEntity {

    /**
     * Internal Primary Key (PK) optimized for database performance, indexing, and foreign key joins.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Public-facing identifier using UUIDv7 (time-ordered). 
     * Used for API endpoints, cross-module communication, and future microservice migration.
     */
    @Column(name = "public_id", nullable = false, updatable = false, unique = true)
    private UUID publicId;

    /**
     * Optimistic locking version to prevent concurrent update conflicts.
     */
    @Version
    @Column(nullable = false)
    private Long version = 0L;

    /**
     * Multi-tenancy isolation boundary.
     */
    @Column(name = "tenant_id", nullable = false)
    private String tenantId = "DEFAULT_TENANT";

    /**
     * Timestamp of record creation.
     */
    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /**
     * Timestamp of the last modification.
     */
    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
	/* private LocalDateTime updatedAt; */

    /**
     * Identifier of the user who created the record.
     */
    @CreatedBy
    @Column(name = "created_by", updatable = false)
    private String createdBy;

    /**
     * Identifier of the user who last modified the record.
     */
    @LastModifiedBy
    @Column(name = "updated_by")
    private String updatedBy;

    /**
     * Security role active when the record was created (Role-Based Auditing).
     */
    @Column(name = "created_role", updatable = false)
    private String createdRole;

    /**
     * Security role active when the record was last modified.
     */
    @Column(name = "updated_role")
    private String updatedRole;

    /**
     * Soft delete indicator to preserve history and comply with audit requirements.
     */
    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;

    /**
     * Timestamp when the record was soft-deleted.
     */
    @Column(name = "deleted_at")
    private Instant deletedAt;

    /**
     * Identifier of the user who performed the soft delete.
     */
    @Column(name = "deleted_by")
    private String deletedBy;

    @PrePersist
    public void prePersist() {
        if (this.publicId == null) {
            this.publicId = generateUUIDv7();
        }
        if (this.isDeleted == null) {
            this.isDeleted = false;
        }
        if (this.tenantId == null || this.tenantId.isBlank()) {
            this.tenantId = "DEFAULT_TENANT";
        }
    }

    /**
     * Generates a time-ordered UUIDv7. 
     * (Note: If using Java 19+, you can use UUID.randomUUID() or a specialized UUIDv7 library like Jug).
     */
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private UUID generateUUIDv7() {
        // Placeholder for UUIDv7 generation logic 
        // e.g., using com.fasterxml.uuid.Generators.timeBasedEpochGenerator()
		/* return UUID.randomUUID(); */
    	 long millis = System.currentTimeMillis();
    	    
    	    // 48-bit timestamp in the most significant bits
    	    long msb = (millis << 16);
    	    
    	    // Add version 7 (0111) to the 4 most bits of the 7th byte
    	    msb |= 0x7000; 
    	    
    	    // Add 12 more random bits to complete the time/rand block
    	    long randomBytes = SECURE_RANDOM.nextLong();
    	    msb |= (randomBytes & 0x0FFFL); 

    	    // 64-bit least significant bits with variant 2 (10xx)
    	    long lsb = SECURE_RANDOM.nextLong();
    	    lsb = (lsb & 0x3FFFFFFFFFFFFFFFL) | 0x8000000000000000L;

    	    return new UUID(msb, lsb);
    }
    
 // Getters and Setters

    public Long getId() {
        return id;
    }

    public UUID getPublicId() {
        return publicId;
    }

    public Long getVersion() {
        return version;
    }

    public String getTenantId() {
        return tenantId;
    }

    public void setTenantId(String tenantId) {
        this.tenantId = tenantId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public String getUpdatedBy() {
        return updatedBy;
    }
    
    public void setCreatedBy(String createdBy) { 
    	this.createdBy = createdBy; 
    }
    public void setUpdatedBy(String updatedBy) {
    	this.updatedBy = updatedBy;
    }

    public String getCreatedRole() {
        return createdRole;
    }

    public void setCreatedRole(String createdRole) {
        this.createdRole = createdRole;
    }

    public String getUpdatedRole() {
        return updatedRole;
    }

    public void setUpdatedRole(String updatedRole) {
        this.updatedRole = updatedRole;
    }

    public Boolean getIsDeleted() {
        return isDeleted;
    }

    public void setIsDeleted(Boolean deleted) {
        isDeleted = deleted;
    }

    public Instant getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(Instant deletedAt) {
        this.deletedAt = deletedAt;
    }

    public String getDeletedBy() {
        return deletedBy;
    }

    public void setDeletedBy(String deletedBy) {
        this.deletedBy = deletedBy;
    }
}