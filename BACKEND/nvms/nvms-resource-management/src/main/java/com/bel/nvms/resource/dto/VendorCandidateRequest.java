package com.bel.nvms.resource.dto;

import java.time.LocalDate;
import jakarta.validation.constraints.Size;

public record VendorCandidateRequest(
        @Size(max = 10) String unitCode, // <--- ADD THIS LINE
        @Size(max = 150) String fullName,
        @Size(max = 180) String emailAddress,
        String phoneNumber,
        String aadhaarNumber,
        @Size(max = 120) String department,
        String tierCategory,
        Integer level,
        @Size(max = 180) String sourceCompany,
        LocalDate dateOfJoiningBel,
        LocalDate contractExpiry,
        @Size(max = 150) String projectManagerInCharge
) {}