package com.nexahr.enterprise;

import com.nexahr.enterprise.identity.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;

class DomainAndSecurityUnitTest {

    @Test
    void jwtTokenRoundTripWorks() {
        JwtTokenProvider provider = new JwtTokenProvider(
                "NexaHREnterprise2026UltraSecureJwtSigningKeyForHMACSHA256ProductionGrade!",
                86400000L
        );
        String token = provider.generateToken(1, 101, "anjali@hrms.com");
        assertTrue(provider.validateSignatureAndExpiry(token));
        assertEquals("anjali@hrms.com", provider.extractEmail(token));
        assertEquals(1, provider.extractUserId(token));
    }

    @Test
    void bcryptPasswordMatchesSeededHash() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String seededHash = "$2a$10$jKVjiVczz3pjx4pExLMUUuNQnffUGlHCr951K5CMhFSPUmhtoA7Ge";
        assertTrue(encoder.matches("NexaHR@2026", seededHash));
    }
}
