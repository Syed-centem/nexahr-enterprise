package com.nexahr.enterprise.identity.security;

import com.nexahr.enterprise.identity.entity.JwtToken;
import com.nexahr.enterprise.identity.entity.User;
import com.nexahr.enterprise.identity.entity.UserStatus;
import com.nexahr.enterprise.identity.repository.JwtTokenRepository;
import com.nexahr.enterprise.identity.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider tokenProvider;
    private final JwtTokenRepository jwtTokenRepository;
    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String bearer = resolveBearerToken(request);
        if (StringUtils.hasText(bearer) && tokenProvider.validateSignatureAndExpiry(bearer)) {
            Optional<JwtToken> dbTokenOpt = jwtTokenRepository.findByToken(bearer);
            if (dbTokenOpt.isPresent() && dbTokenOpt.get().getExpiresAt().isAfter(Instant.now())) {
                Integer userId = tokenProvider.extractUserId(bearer);
                // Real-time dynamic permission load from MySQL on every request
                Optional<User> userOpt = userRepository.findByIdWithAuthorities(userId);
                if (userOpt.isPresent() && userOpt.get().getStatus() == UserStatus.ACTIVE) {
                    UserPrincipal principal = new UserPrincipal(userOpt.get());
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(principal, bearer, principal.getAuthorities());
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            }
        }
        filterChain.doFilter(request, response);
    }

    public static String resolveBearerToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }
}
