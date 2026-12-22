package com.bel.nvms.resource.dto;

import java.util.UUID;

public record CandidateDocumentResponse(
        UUID publicId,
        String documentType,
        String originalFileName,
        String contentType,
        Long fileSize
) {}
