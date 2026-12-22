package com.bel.nvms.common.utils;

public class StringUtils {
	public static boolean isNullOrEmpty(String str) {
        return str == null || str.trim().isEmpty();
    }
	
	public static boolean isNullOrBlank(String str) {
        return str == null || str.isBlank();
    }

    public static String sanitize(String str) {
        return str == null ? null : str.trim();
    }
    
    public static String capitalize(String str) {
        if (isNullOrBlank(str)) return str;
        return str.substring(0, 1).toUpperCase() + str.substring(1).toLowerCase();
    }
}
