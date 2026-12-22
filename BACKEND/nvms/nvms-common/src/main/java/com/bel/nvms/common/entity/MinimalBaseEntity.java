package com.bel.nvms.common.entity;

import jakarta.persistence.*;
import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;
import java.security.SecureRandom;
/*import java.time.LocalDateTime;*/

@Getter
@Setter
@MappedSuperclass
@EntityListeners({AuditingEntityListener.class})

public class MinimalBaseEntity {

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

    @PrePersist
    public void prePersist() {
        if (this.publicId == null) {
            this.publicId = generateUUIDv7();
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

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
