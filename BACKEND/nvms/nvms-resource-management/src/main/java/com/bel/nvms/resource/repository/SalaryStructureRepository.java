package com.bel.nvms.resource.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bel.nvms.resource.entity.SalaryStructure;

public interface SalaryStructureRepository extends JpaRepository<SalaryStructure, Long> {
    Optional<SalaryStructure> findByTierCategoryAndLevel(String tierCategory, Integer level);
    List<SalaryStructure> findAllByOrderByTierCategoryAscLevelAsc();
}
