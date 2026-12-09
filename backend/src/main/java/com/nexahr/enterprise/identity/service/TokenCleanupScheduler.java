package com.nexahr.enterprise.identity.service;

import com.nexahr.enterprise.identity.repository.JwtTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Slf4j
@Component
@RequiredArgsConstructor
public class TokenCleanupScheduler {

    private final JwtTokenRepository jwtTokenRepository;

    @Scheduled(fixedRate = 3600000)
    @Transactional
    public void purgeExpiredTokens() {
        int deleted = jwtTokenRepository.deleteExpiredTokens(Instant.now());
        if (deleted > 0) {
            log.info("Purged {} expired JWT session tokens from jwt_tokens table.", deleted);
        }
    }
}
