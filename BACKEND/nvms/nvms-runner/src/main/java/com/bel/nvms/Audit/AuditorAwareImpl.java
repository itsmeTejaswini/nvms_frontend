package com.bel.nvms.Audit;

import org.springframework.data.domain.AuditorAware;
import org.springframework.stereotype.Component;

import com.bel.nvms.common.security.AuditorDetailsProvider;

import java.util.Optional;

@Component
public class AuditorAwareImpl implements AuditorAware<String> {

    private final AuditorDetailsProvider auditorDetailsProvider;

    public AuditorAwareImpl(AuditorDetailsProvider auditorDetailsProvider) {
        this.auditorDetailsProvider = auditorDetailsProvider;
    }

    @Override
    public Optional<String> getCurrentAuditor() {
        AuditorDetailsProvider.AuditInfo info = auditorDetailsProvider.getCurrentAuditInfo();
        return Optional.of(info.username());
    }
}
