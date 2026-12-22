package com.bel.nvms.resource.service;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.bel.nvms.common.exception.BadRequestException;

@Service
public class AadhaarCryptoService {

    private final String encodedKey;
    private final SecureRandom secureRandom = new SecureRandom();

    public AadhaarCryptoService(@Value("${app.security.aadhaar-encryption-key:}") String encodedKey) {
        this.encodedKey = encodedKey;
    }

    public String hash(String aadhaarNumber) {
        try {
            // Use a keyed HMAC rather than plain SHA-256 because Aadhaar has a limited numeric space.
            byte[] masterKey = getMasterKey();
            Mac keyDerivation = Mac.getInstance("HmacSHA256");
            keyDerivation.init(new SecretKeySpec(masterKey, "HmacSHA256"));
            byte[] hashKey = keyDerivation.doFinal("NVMS-AADHAAR-HASH-KEY".getBytes(StandardCharsets.UTF_8));

            Mac hmac = Mac.getInstance("HmacSHA256");
            hmac.init(new SecretKeySpec(hashKey, "HmacSHA256"));
            return java.util.HexFormat.of().formatHex(hmac.doFinal(aadhaarNumber.getBytes(StandardCharsets.UTF_8)));
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to process Aadhaar number", ex);
        }
    }

    private byte[] getMasterKey() {
        if (encodedKey == null || encodedKey.isBlank()) {
            throw new BadRequestException("Aadhaar encryption key is not configured. Set AADHAAR_ENCRYPTION_KEY before creating candidates.");
        }
        byte[] key = Base64.getDecoder().decode(encodedKey);
        if (key.length != 32) {
            throw new BadRequestException("AADHAAR_ENCRYPTION_KEY must be a Base64-encoded 32-byte key.");
        }
        return key;
    }

    public String encrypt(String aadhaarNumber) {
        try {
            byte[] key = getMasterKey();
            byte[] iv = new byte[12];
            secureRandom.nextBytes(iv);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, iv));
            byte[] encrypted = cipher.doFinal(aadhaarNumber.getBytes(StandardCharsets.UTF_8));
            ByteBuffer buffer = ByteBuffer.allocate(iv.length + encrypted.length);
            buffer.put(iv);
            buffer.put(encrypted);
            return Base64.getEncoder().encodeToString(buffer.array());
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to encrypt Aadhaar number", ex);
        }
    }
}
