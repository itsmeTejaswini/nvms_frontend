package com.bel.nvms.common.security;

import java.util.Optional;

public interface SecurityAuditorContext {
	Optional<String> getCurrentUser();
	Optional<String> getCurrentRole();
}
