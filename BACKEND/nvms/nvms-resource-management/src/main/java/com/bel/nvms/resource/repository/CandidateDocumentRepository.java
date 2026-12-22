package com.bel.nvms.resource.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bel.nvms.resource.entity.CandidateDocument;

public interface CandidateDocumentRepository extends JpaRepository<CandidateDocument, Long> {
    List<CandidateDocument> findAllByCandidate_IdOrderByCreatedAtAsc(Long candidateId);
}
