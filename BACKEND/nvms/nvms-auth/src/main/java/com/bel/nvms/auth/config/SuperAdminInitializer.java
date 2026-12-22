package com.bel.nvms.auth.config;

import com.bel.nvms.auth.entity.Role;
import com.bel.nvms.auth.entity.User;
import com.bel.nvms.auth.repository.RoleRepository;
import com.bel.nvms.auth.repository.UserRepository;

import java.time.LocalDate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class SuperAdminInitializer implements CommandLineRunner {
	
	public static final Logger log = LoggerFactory.getLogger(SuperAdminInitializer.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public SuperAdminInitializer(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // Fast database-level check that runs only once if no SuperAdmin exists
        if (!userRepository.existsByRoleName("SUPERADMIN")) {
            Role superAdminRole = roleRepository.findByName("SUPERADMIN")
                    .orElseThrow(() -> new RuntimeException("Critical Error: SUPERADMIN role not found in database. Ensure V2 seed script ran."));

            User superAdmin = new User();
            superAdmin.setEmpId("SA-001");
            superAdmin.setName("System SuperAdmin");
            superAdmin.setEmail("superadmin@nvms.bel.com");
            superAdmin.setMobile("9999999999");
            superAdmin.setDob(LocalDate.of(1990, 1, 1));
            superAdmin.setPassword(passwordEncoder.encode("SuperAdmin@123!"));
            superAdmin.setRole(superAdminRole);
            superAdmin.setLocked(false);
            superAdmin.setIsDeleted(false);

            userRepository.save(superAdmin);
            log.info(">>> Default SuperAdmin account created successfully.");
        }
    }
}