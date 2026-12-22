package com.bel.nvms.auth.audit;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.bel.nvms.common.security.AuditorDetailsProvider;

@Component
public class SecurityContextAuditorProvider implements AuditorDetailsProvider {

    @Override
    public AuditInfo getCurrentAuditInfo() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return new AuditInfo("SYSTEM", "ROLE_SYSTEM");
        }

        String username = auth.getName();

        // Extract the single assigned role directly from authorities
        String role = auth.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority)
            .findFirst()
            .orElse("ROLE_USER");

        return new AuditInfo(username, role);
    }
}