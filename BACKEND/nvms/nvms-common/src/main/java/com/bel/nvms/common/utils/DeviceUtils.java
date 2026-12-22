package com.bel.nvms.common.utils;

public class DeviceUtils {

    public static String parseDevice(String userAgent) {
        if (userAgent == null || userAgent.isBlank()) {
            return "Unknown Device";
        }

        String ua = userAgent.toLowerCase();
        String browser = "Unknown Browser";
        String os = "Unknown OS";

        // Detect Browser
        if (ua.contains("edg/")) {
            browser = "Microsoft Edge";
        } else if (ua.contains("chrome/") && !ua.contains("edg/")) {
            browser = "Google Chrome";
        } else if (ua.contains("firefox/")) {
            browser = "Mozilla Firefox";
        } else if (ua.contains("safari/") && !ua.contains("chrome/")) {
            browser = "Apple Safari";
        } else if (ua.contains("opr/") || ua.contains("opera/")) {
            browser = "Opera";
        }

        // Detect Operating System
        if (ua.contains("windows nt 10.0") || ua.contains("windows nt 11.0")) {
            os = "Windows";
        } else if (ua.contains("macintosh") || ua.contains("mac os x")) {
            os = "macOS";
        } else if (ua.contains("iphone") || ua.contains("ipad")) {
            os = "iOS";
        } else if (ua.contains("android")) {
            os = "Android";
        } else if (ua.contains("linux")) {
            os = "Linux";
        }

        return browser + " on " + os;
    }
}