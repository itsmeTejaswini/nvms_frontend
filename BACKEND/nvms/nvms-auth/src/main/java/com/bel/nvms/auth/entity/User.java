package com.bel.nvms.auth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

//import org.hibernate.annotations.SQLRestriction;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.bel.nvms.common.entity.BaseEntity;

@Getter
@Setter
@Entity
@Table(
		name = "users", 
		schema = "auth", 
		indexes = {
        @Index(name = "idx_user_email", columnList = "email"),
        @Index(name = "idx_user_emp_id", columnList = "emp_id")
    })
// @SQLRestriction("is_deleted = false") // Automatically ignores soft-deleted users in queries
public class User extends BaseEntity implements UserDetails {

	private static final long serialVersionUID = 1L;

	@Column(name = "emp_id", nullable = false, unique = true, length = 50)
    private String empId;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;

    @Column(name = "mobile", length = 15)
    private String mobile;
    
    @Column(name = "dob")
    private LocalDate dob;

    @Column(name = "password", nullable = false)
    private String password;
    
    @Column(name = "logged_in", nullable = false)
    private boolean loggedIn = false;

    @Column(name = "failed_login_attempts", nullable = false)
    private int failedLoginAttempts = 0;

    @Column(name = "is_locked", nullable = false)
    private boolean isLocked = false;

    @Column(name = "lock_time")
    private Instant lockTime;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.getName().toUpperCase()));
    }

    @Override
    public String getUsername() {
        return this.email;
    }
    
    public LocalDate getDob() {
        return dob;
    }

    public void setDob(LocalDate dob) {
        this.dob = dob;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return !this.isLocked; // Dynamically enforces your max-attempt lock rule!
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return !this.getIsDeleted(); // Ties system enable flag to soft-delete
    }
}
