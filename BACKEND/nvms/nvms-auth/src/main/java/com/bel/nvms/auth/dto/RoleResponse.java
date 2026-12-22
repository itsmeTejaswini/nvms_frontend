package com.bel.nvms.auth.dto;

import lombok.Builder;
import lombok.Data;

import java.util.UUID;

@Data
@Builder
public class RoleResponse {
	private UUID publicId;
	private String name;
}
