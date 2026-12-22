package com.bel.nvms.resource.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import com.bel.nvms.common.exception.BadRequestException;
import com.bel.nvms.common.exception.ResourceNotFoundException;
import com.bel.nvms.resource.dto.CandidateDocumentResponse;
import com.bel.nvms.resource.dto.SalaryStructureResponse;
import com.bel.nvms.resource.dto.VendorCandidateRequest;
import com.bel.nvms.resource.dto.VendorCandidateResponse;
import com.bel.nvms.resource.entity.CandidateDocument;
import com.bel.nvms.resource.entity.CandidateStatus;
import com.bel.nvms.resource.entity.DocumentType;
import com.bel.nvms.resource.entity.SalaryStructure;
import com.bel.nvms.resource.entity.VendorCandidate;
import com.bel.nvms.resource.repository.CandidateDocumentRepository;
import com.bel.nvms.resource.repository.SalaryStructureRepository;
import com.bel.nvms.resource.repository.VendorCandidateRepository;

@Service
public class VendorCandidateService {

    private final VendorCandidateRepository candidateRepository;
    private final SalaryStructureRepository salaryRepository;
    private final CandidateDocumentRepository documentRepository;
    private final AadhaarCryptoService aadhaarCryptoService;
    private final LocalDocumentStorageService storageService;

    public VendorCandidateService(VendorCandidateRepository candidateRepository,
                                  SalaryStructureRepository salaryRepository,
                                  CandidateDocumentRepository documentRepository,
                                  AadhaarCryptoService aadhaarCryptoService,
                                  LocalDocumentStorageService storageService) {
        this.candidateRepository = candidateRepository;
        this.salaryRepository = salaryRepository;
        this.documentRepository = documentRepository;
        this.aadhaarCryptoService = aadhaarCryptoService;
        this.storageService = storageService;
    }

    @Transactional
    public VendorCandidateResponse create(VendorCandidateRequest request, MultipartFile photo,
                                          MultipartFile aadhaarCard, MultipartFile policeVerification,
                                          MultipartFile offerLetter) {
        validateCandidateRequest(request, true);

        String unitCode = request.unitCode() == null || request.unitCode().isBlank()
                ? "BG" : request.unitCode().trim().toUpperCase(Locale.ROOT);
        String vendorId = generateNextVendorId(unitCode);
        String phone = request.phoneNumber().trim();
        String aadhaar = request.aadhaarNumber().trim();
        String aadhaarHash = aadhaarCryptoService.hash(aadhaar);

        if (candidateRepository.existsByVendorIdIgnoreCase(vendorId)) {
            throw new BadRequestException("Generated Vendor ID already exists.");
        }
        if (candidateRepository.existsByPhoneNumber(phone)) {
            throw new BadRequestException("Phone number already belongs to another candidate.");
        }
        if (candidateRepository.existsByAadhaarHash(aadhaarHash)) {
            throw new BadRequestException("Aadhaar number already belongs to another candidate.");
        }

        SalaryStructure salary = getSalary(request.tierCategory(), request.level());

        VendorCandidate candidate = new VendorCandidate();
        mapRequestToCandidate(request, candidate, salary);
        candidate.setVendorId(vendorId);
        candidate.setPhoneNumber(phone);
        candidate.setAadhaarEncrypted(aadhaarCryptoService.encrypt(aadhaar));
        candidate.setAadhaarHash(aadhaarHash);
        candidate.setAadhaarLast4(aadhaar.substring(aadhaar.length() - 4));
        candidate.setStatus(CandidateStatus.PENDING);
        candidate.setDeleted(false);

        candidate = candidateRepository.save(candidate);
        UUID candidatePublicId = candidate.getPublicId();

        try {
            saveDocument(candidate, photo, DocumentType.VENDOR_PHOTO);
            saveDocument(candidate, aadhaarCard, DocumentType.AADHAAR_CARD);
            saveDocument(candidate, policeVerification, DocumentType.POLICE_VERIFICATION);
            saveDocument(candidate, offerLetter, DocumentType.OFFER_LETTER);
        } catch (RuntimeException ex) {
            storageService.deleteCandidateFolder(candidatePublicId);
            throw ex;
        }

        return toResponse(candidate);
    }

    @Transactional
    public VendorCandidateResponse update(UUID publicId, VendorCandidateRequest request) {
        validateCandidateRequest(request, false);
        VendorCandidate candidate = getActiveRecord(publicId);

        String phone = request.phoneNumber().trim();
        if (candidateRepository.existsByPhoneNumberAndPublicIdNot(phone, publicId)) {
            throw new BadRequestException("Phone number already belongs to another candidate.");
        }

        String aadhaar = request.aadhaarNumber();
        if (aadhaar != null && !aadhaar.isBlank()) {
            aadhaar = aadhaar.trim();
            String newHash = aadhaarCryptoService.hash(aadhaar);
            if (candidateRepository.existsByAadhaarHashAndPublicIdNot(newHash, publicId)) {
                throw new BadRequestException("Aadhaar number already belongs to another candidate.");
            }
            candidate.setAadhaarEncrypted(aadhaarCryptoService.encrypt(aadhaar));
            candidate.setAadhaarHash(newHash);
            candidate.setAadhaarLast4(aadhaar.substring(aadhaar.length() - 4));
        }

        SalaryStructure salary = getSalary(request.tierCategory(), request.level());
        mapRequestToCandidate(request, candidate, salary);
        candidate.setPhoneNumber(phone);

        return toResponse(candidateRepository.save(candidate));
    }

    @Transactional(readOnly = true)
    public List<VendorCandidateResponse> getAll() {
        return candidateRepository.findAllByDeletedFalseOrderByCreatedAtDesc()
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<VendorCandidateResponse> getPending() {
        return candidateRepository.findAllByStatusAndDeletedFalseOrderByCreatedAtDesc(CandidateStatus.PENDING)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public VendorCandidateResponse getByPublicId(UUID publicId) {
        return toResponse(getActiveRecord(publicId));
    }

    @Transactional(readOnly = true)
    public List<SalaryStructureResponse> getSalaryStructures() {
        return salaryRepository.findAllByOrderByTierCategoryAscLevelAsc().stream()
                .map(s -> new SalaryStructureResponse(s.getTierCategory(), s.getCategoryLabel(),
                        s.getLevel(), s.getMonthlySalary()))
                .toList();
    }

    @Transactional
    public VendorCandidateResponse approve(UUID publicId) {
        VendorCandidate candidate = getActiveRecord(publicId);
        requireStatus(candidate, CandidateStatus.PENDING, "Only pending candidates can be approved.");
        candidate.setStatus(CandidateStatus.ACTIVE);
        candidate.setApprovedBy(currentActor());
        candidate.setApprovedAt(Instant.now());
        candidate.setRejectedBy(null);
        candidate.setRejectedAt(null);
        candidate.setRejectionReason(null);
        return toResponse(candidateRepository.save(candidate));
    }

    @Transactional
    public VendorCandidateResponse reject(UUID publicId, String reason) {
        if (reason == null || reason.isBlank()) {
            throw new BadRequestException("Rejection reason is required.");
        }
        if (reason.trim().length() > 1000) {
            throw new BadRequestException("Rejection reason cannot exceed 1000 characters.");
        }

        VendorCandidate candidate = getActiveRecord(publicId);
        requireStatus(candidate, CandidateStatus.PENDING, "Only pending candidates can be rejected.");
        candidate.setStatus(CandidateStatus.REJECTED);
        candidate.setRejectedBy(currentActor());
        candidate.setRejectedAt(Instant.now());
        candidate.setRejectionReason(reason.trim());
        return toResponse(candidateRepository.save(candidate));
    }

    @Transactional
    public VendorCandidateResponse close(UUID publicId) {
        VendorCandidate candidate = getActiveRecord(publicId);
        requireStatus(candidate, CandidateStatus.ACTIVE, "Only active candidates can be closed.");
        candidate.setStatus(CandidateStatus.CLOSED);
        return toResponse(candidateRepository.save(candidate));
    }

    @Transactional
    public VendorCandidateResponse softDelete(UUID publicId) {
        VendorCandidate candidate = getActiveRecord(publicId);
        candidate.setDeleted(true);
        candidate.setDeletedBy(currentActor());
        candidate.setDeletedAt(Instant.now());
        return toResponse(candidateRepository.save(candidate));
    }

    @Transactional
    public VendorCandidateResponse restore(UUID publicId) {
        VendorCandidate candidate = candidateRepository.findByPublicIdAndDeletedTrue(publicId)
                .orElseThrow(() -> new ResourceNotFoundException("Deleted vendor candidate not found."));
        candidate.setDeleted(false);
        candidate.setDeletedBy(null);
        candidate.setDeletedAt(null);
        return toResponse(candidateRepository.save(candidate));
    }

    @Transactional
    public void permanentDelete(UUID publicId) {
        VendorCandidate candidate = candidateRepository.findByPublicIdAndDeletedTrue(publicId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Candidate must be soft-deleted before permanent deletion."));
        UUID candidatePublicId = candidate.getPublicId();
        candidateRepository.delete(candidate);

        // Delete physical files only after the database transaction commits.
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    storageService.deleteCandidateFolder(candidatePublicId);
                }
            });
        }
    }

    private VendorCandidate getActiveRecord(UUID publicId) {
        return candidateRepository.findByPublicIdAndDeletedFalse(publicId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor candidate not found."));
    }

    private void requireStatus(VendorCandidate candidate, CandidateStatus expected, String message) {
        if (candidate.getStatus() != expected) {
            throw new BadRequestException(message);
        }
    }

    private String currentActor() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null
                || authentication.getName().isBlank() || "anonymousUser".equals(authentication.getName())) {
            return "SYSTEM";
        }
        return authentication.getName();
    }

    private void validateCandidateRequest(VendorCandidateRequest request, boolean requireAadhaar) {
        if (request == null) {
            throw new BadRequestException("Candidate details are required.");
        }
        requireText(request.fullName(), "Full name");
        requireText(request.emailAddress(), "Email address");
        requireText(request.phoneNumber(), "Phone number");
        if (requireAadhaar) {
            requireText(request.aadhaarNumber(), "Aadhaar number");
        }
        if (request.aadhaarNumber() != null && !request.aadhaarNumber().isBlank()
                && !request.aadhaarNumber().trim().matches("\\d{12}")) {
            throw new BadRequestException("Aadhaar number must contain exactly 12 digits.");
        }
        if (!request.phoneNumber().trim().matches("\\d{10}")) {
            throw new BadRequestException("Phone number must contain exactly 10 digits.");
        }
        requireText(request.department(), "Department");
        requireText(request.tierCategory(), "Tier category");
        requireText(request.sourceCompany(), "Source company");
        requireText(request.projectManagerInCharge(), "Project Manager in-charge");
        if (request.level() == null || request.level() == 12
                || request.level() < 1 || request.level() > 18) {
            throw new BadRequestException("Allowed levels are 1 to 11 and 13 to 18. Level 12 is not available.");
        }
        if (request.dateOfJoiningBel() == null || request.contractExpiry() == null) {
            throw new BadRequestException("Date of Joining and Contract Expiry date are mandatory.");
        }
        if (request.contractExpiry().isBefore(request.dateOfJoiningBel())) {
            throw new BadRequestException("Contract expiry date cannot be before the date of joining.");
        }
        if (request.emailAddress().trim().length() > 180
                || request.fullName().trim().length() > 150
                || request.department().trim().length() > 120
                || request.sourceCompany().trim().length() > 180
                || request.projectManagerInCharge().trim().length() > 150) {
            throw new BadRequestException("One or more candidate fields exceed the allowed length.");
        }
        String category = request.tierCategory().trim().toUpperCase(Locale.ROOT);
        if (!isValidCategory(category)) {
            throw new BadRequestException("Invalid tier/increment category.");
        }
    }

    private void requireText(String value, String field) {
        if (value == null || value.isBlank()) {
            throw new BadRequestException(field + " is mandatory.");
        }
    }

    private SalaryStructure getSalary(String tierCategory, Integer level) {
        String category = tierCategory.trim().toUpperCase(Locale.ROOT);
        return salaryRepository.findByTierCategoryAndLevel(category, level)
                .orElseThrow(() -> new BadRequestException(
                        "Salary is not configured for the selected tier category and level."));
    }

    private void mapRequestToCandidate(VendorCandidateRequest request,
                                       VendorCandidate candidate, SalaryStructure salary) {
        candidate.setFullName(request.fullName().trim());
        candidate.setEmailAddress(request.emailAddress().trim().toLowerCase(Locale.ROOT));
        candidate.setDepartment(request.department().trim());
        candidate.setTierCategory(request.tierCategory().trim().toUpperCase(Locale.ROOT));
        candidate.setLevel(request.level());
        candidate.setMonthlySalary(salary.getMonthlySalary());
        candidate.setTotalCtc(salary.getMonthlySalary().multiply(BigDecimal.valueOf(12)));
        candidate.setSourceCompany(request.sourceCompany().trim());
        candidate.setDateOfJoiningBel(request.dateOfJoiningBel());
        candidate.setContractExpiry(request.contractExpiry());
        candidate.setProjectManagerInCharge(request.projectManagerInCharge().trim());
    }

    private String generateNextVendorId(String unitCode) {
        Optional<VendorCandidate> lastVendor = candidateRepository
                .findTopByVendorIdEndingWithOrderByVendorIdDesc(unitCode);
        int nextSequence = 1;
        if (lastVendor.isPresent()) {
            String numericPart = lastVendor.get().getVendorId().replaceAll("\\D+", "");
            if (!numericPart.isEmpty()) {
                try {
                    nextSequence = Integer.parseInt(numericPart) + 1;
                } catch (NumberFormatException ex) {
                    throw new BadRequestException("Unable to generate the next Vendor ID sequence.");
                }
            }
        }
        return String.format("NIC%04d%s", nextSequence, unitCode);
    }

    private void saveDocument(VendorCandidate candidate, MultipartFile file, DocumentType type) {
        if (file == null || file.isEmpty()) return;
        LocalDocumentStorageService.StoredDocument stored =
                storageService.store(file, candidate.getPublicId(), type);
        CandidateDocument document = new CandidateDocument();
        document.setCandidate(candidate);
        document.setDocumentType(type);
        document.setOriginalFileName(stored.originalFileName());
        document.setStoredFileName(stored.storedFileName());
        document.setFilePath(stored.filePath());
        document.setContentType(stored.contentType());
        document.setFileSize(stored.fileSize());
        documentRepository.save(document);
    }

    private VendorCandidateResponse toResponse(VendorCandidate candidate) {
        List<CandidateDocumentResponse> documents = documentRepository
                .findAllByCandidate_IdOrderByCreatedAtAsc(candidate.getId()).stream()
                .map(d -> new CandidateDocumentResponse(d.getPublicId(), d.getDocumentType().name(),
                        d.getOriginalFileName(), d.getContentType(), d.getFileSize()))
                .toList();

        return new VendorCandidateResponse(candidate.getPublicId(), candidate.getVendorId(),
                candidate.getFullName(), candidate.getEmailAddress(), candidate.getPhoneNumber(),
                "XXXX-XXXX-" + candidate.getAadhaarLast4(), candidate.getDepartment(),
                candidate.getTierCategory(), candidate.getLevel(), candidate.getMonthlySalary(),
                candidate.getTotalCtc(), candidate.getSourceCompany(), candidate.getDateOfJoiningBel(),
                candidate.getContractExpiry(), candidate.getProjectManagerInCharge(), candidate.getStatus(),
                candidate.getApprovedBy(), candidate.getApprovedAt(), candidate.getRejectedBy(),
                candidate.getRejectedAt(), candidate.getRejectionReason(), candidate.isDeleted(), documents);
    }

    private boolean isValidCategory(String category) {
        return switch (category) {
            case "TIER_3_NO_INCREMENT", "TIER_3_ONE_INCREMENT", "TIER_3_TWO_INCREMENT",
                 "TIER_3_THREE_INCREMENT", "TIER_3_FOUR_INCREMENT",
                 "TIER_2_NO_INCREMENT", "TIER_2_ONE_INCREMENT" -> true;
            default -> false;
        };
    }
}
