package com.bel.nvms.common.security;

/*import java.util.Optional;*/

public interface AuditorDetailsProvider {
	 AuditInfo getCurrentAuditInfo();

	 record AuditInfo(String username, String role) {}
}
