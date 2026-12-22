package com.bel.nvms.auth.service;

import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.bel.nvms.auth.repository.UserSessionRepository;

@EnableScheduling 
@Component
public class SessionCleanupTask {
	public static final Logger log = LoggerFactory.getLogger(SessionCleanupTask.class);
	
	private final UserSessionRepository userSessionRepository;

    public SessionCleanupTask(UserSessionRepository userSessionRepository) {
        this.userSessionRepository = userSessionRepository;
    }

    // Runs every hour to delete expired refresh tokens.
    @Scheduled(cron = "0 0 * * * *") 
    public void cleanUpExpiredSessions() {
        userSessionRepository.deleteExpiredSessions(Instant.now());
        log.info("Successfully cleaned up expired sessions from the database.");
    }
}
