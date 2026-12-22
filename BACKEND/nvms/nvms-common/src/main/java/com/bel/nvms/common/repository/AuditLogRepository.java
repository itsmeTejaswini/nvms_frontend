package com.bel.nvms.common.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bel.nvms.common.entity.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
}