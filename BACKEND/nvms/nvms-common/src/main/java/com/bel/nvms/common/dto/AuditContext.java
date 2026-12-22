package com.bel.nvms.common.dto;

/**
 * Represents the context of an audit event.
 * Using a record ensures immutability and conciseness.
 */
public record AuditContext (
    String username,
    String ipAddress,
    String userAgent
) {}