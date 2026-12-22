package com.bel.nvms.common.entity;

import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import com.bel.nvms.common.security.AuditorDetailsProvider;
import com.bel.nvms.common.utils.SpringContext;

public class FullAuditEntityListener {

    @PrePersist
    public void prePersist(BaseEntity entity) {
        AuditorDetailsProvider auditorProvider = SpringContext.getBean(AuditorDetailsProvider.class);
        if (auditorProvider != null) {
            var auditInfo = auditorProvider.getCurrentAuditInfo();
            if (entity.getCreatedBy() == null) {
                entity.setCreatedBy(auditInfo.username());
            }
            if (entity.getCreatedRole() == null) {
                entity.setCreatedRole(auditInfo.role());
            }
            entity.setUpdatedBy(auditInfo.username());
            entity.setUpdatedRole(auditInfo.role());
        }
    }

    @PreUpdate
    public void preUpdate(BaseEntity entity) {
        AuditorDetailsProvider auditorProvider = SpringContext.getBean(AuditorDetailsProvider.class);
        if (auditorProvider != null) {
            var auditInfo = auditorProvider.getCurrentAuditInfo();
            entity.setUpdatedBy(auditInfo.username());
            entity.setUpdatedRole(auditInfo.role());
        }
    }
}