package com.bel.nvms.auth.repository;

import com.bel.nvms.auth.entity.Role;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByName(String name);
    Optional<Role> findByNameAndIsDeletedFalse(String name);
    List<Role> findByIsDeletedFalse(); // Fetches only non-deleted roles
    List<Role> findByIsDeletedTrue();  // Fetches only soft-deleted roles
    Optional<Role> findById(Long id);
	Optional<Role> findByPublicId(UUID publicId);
	Optional<Role> findByPublicIdAndIsDeletedTrue(UUID publicId);
	Optional<Role> findByPublicIdAndIsDeletedFalse(UUID publicId);
}