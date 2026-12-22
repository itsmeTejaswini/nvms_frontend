package com.bel.nvms.auth.entity;

import com.bel.nvms.common.entity.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "roles", schema = "auth")
public class Role extends BaseEntity {
	
	@Column(nullable = false, unique = true, length = 50)
	private String name; // e.g., Superadmin, Admin, Project manager
	
	@Column(name = "is_system_role", nullable = false)
	private boolean isSystemRole = false;
}
