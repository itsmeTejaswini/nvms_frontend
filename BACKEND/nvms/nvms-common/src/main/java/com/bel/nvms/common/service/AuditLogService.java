package com.bel.nvms.common.service;

import com.bel.nvms.common.dto.AuditContext;
import com.bel.nvms.common.entity.AuditLog;
import com.bel.nvms.common.repository.AuditLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    /**
     * Records an audit event in a separate transaction (REQUIRES_NEW).
     * This guarantees the log is saved even if the caller transaction rolls back.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logEvent(String logType, String message, AuditContext context) {
        AuditLog auditLog = AuditLog.builder()
                .logType(logType)
                .message(message)
                .username(context != null ? context.username() : "SYSTEM")
                .ipAddress(context != null ? context.ipAddress() : "UNKNOWN")
                .build();
        
        auditLogRepository.save(auditLog);
    }
}