package com.bel.nvms.resource.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bel.nvms.resource.entity.CandidateStatus;
import com.bel.nvms.resource.entity.VendorCandidate;

public interface VendorCandidateRepository extends JpaRepository<VendorCandidate, Long> {

    boolean existsByVendorIdIgnoreCase(String vendorId);

    boolean existsByPhoneNumber(String phoneNumber);

    boolean existsByAadhaarHash(String aadhaarHash);

    boolean existsByPhoneNumberAndPublicIdNot(String phoneNumber, UUID publicId);

    boolean existsByAadhaarHashAndPublicIdNot(String aadhaarHash, UUID publicId);

    Optional<VendorCandidate> findTopByVendorIdEndingWithOrderByVendorIdDesc(String suffix);

    Optional<VendorCandidate> findByPublicId(UUID publicId);

    Optional<VendorCandidate> findByPublicIdAndDeletedFalse(UUID publicId);

    Optional<VendorCandidate> findByPublicIdAndDeletedTrue(UUID publicId);

    List<VendorCandidate> findAllByDeletedFalseOrderByCreatedAtDesc();

    List<VendorCandidate> findAllByStatusAndDeletedFalseOrderByCreatedAtDesc(CandidateStatus status);
}
