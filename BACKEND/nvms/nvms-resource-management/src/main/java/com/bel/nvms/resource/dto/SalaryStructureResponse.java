package com.bel.nvms.resource.dto;

import java.math.BigDecimal;

public record SalaryStructureResponse(
        String tierCategory,
        String categoryLabel,
        Integer level,
        BigDecimal monthlySalary
) {}
