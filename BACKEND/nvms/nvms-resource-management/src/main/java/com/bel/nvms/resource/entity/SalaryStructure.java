package com.bel.nvms.resource.entity;

import java.math.BigDecimal;

import com.bel.nvms.common.entity.MinimalBaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "salary_structures", uniqueConstraints = {
        @UniqueConstraint(name = "uk_salary_category_level", columnNames = {"tier_category", "level"})
})
public class SalaryStructure extends MinimalBaseEntity {

    @Column(name = "tier_category", nullable = false, length = 40)
    private String tierCategory;

    @Column(name = "category_label", nullable = false, length = 100)
    private String categoryLabel;

    @Column(name = "level", nullable = false)
    private Integer level;

    @Column(name = "monthly_salary", nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlySalary;
}
