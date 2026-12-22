package com.bel.nvms.auth.dto;

public record ChangePasswordRequest(String oldPassword, String newPassword) {

}
