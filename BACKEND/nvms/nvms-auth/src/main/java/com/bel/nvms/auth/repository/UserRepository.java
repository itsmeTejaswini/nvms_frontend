package com.bel.nvms.auth.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.bel.nvms.auth.entity.User;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByEmailAndIsDeletedFalse(String email);
    Optional<User> findByEmpId(String empId);
    Optional<User> findByPublicId(UUID publicId); 
    Optional<User> findByPublicIdAndIsDeletedTrue(UUID publicId);
    Optional<User> findByPublicIdAndIsDeletedFalse(UUID publicId);
    List<User> findByIsDeletedFalse(); // Fetches only non-deleted users
    List<User> findByIsDeletedTrue();  // Fetches only soft-deleted users
    Optional<User> findById(Long id);

    @Query("SELECT u FROM User u WHERE LOWER(u.email) = LOWER(:identifier) OR u.empId = :identifier")
    Optional<User> findByEmailOrEmpId(@Param("identifier") String identifier);

    @Query("SELECT u FROM User u JOIN u.role r WHERE r.name = :roleName")
    List<User> findByRoleName(@Param("roleName") String roleName);
    
    @Query("SELECT COUNT(u) > 0 FROM User u JOIN u.role r WHERE r.name = :roleName")
    boolean existsByRoleName(@Param("roleName") String roleName);
    
    @Query("SELECT u FROM User u JOIN u.role r WHERE r.name = :roleName AND u.isDeleted = false")
    List<User> findActiveUsersByRoleName(@Param("roleName") String roleName);
}