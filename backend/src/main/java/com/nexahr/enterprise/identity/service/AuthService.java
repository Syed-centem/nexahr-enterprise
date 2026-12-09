package com.nexahr.enterprise.identity.service;

import com.nexahr.enterprise.common.exception.ResourceNotFoundException;
import com.nexahr.enterprise.employee.entity.Employee;
import com.nexahr.enterprise.identity.dto.AuthDtos.*;
import com.nexahr.enterprise.identity.entity.JwtToken;
import com.nexahr.enterprise.identity.entity.User;
import com.nexahr.enterprise.identity.entity.UserStatus;
import com.nexahr.enterprise.identity.repository.JwtTokenRepository;
import com.nexahr.enterprise.identity.repository.UserRepository;
import com.nexahr.enterprise.identity.security.JwtTokenProvider;
import com.nexahr.enterprise.identity.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtTokenRepository jwtTokenRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmailWithAuthorities(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (user.getStatus() == UserStatus.LOCKED) {
            throw new LockedException("Account is locked. Please contact System Administrator.");
        }
        if (user.getStatus() == UserStatus.INACTIVE) {
            throw new BadCredentialsException("Account is inactive. Please contact HR or Admin.");
        }
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        String token = jwtTokenProvider.generateToken(
                user.getUserId(),
                user.getEmployee().getEmployeeId(),
                user.getEmail()
        );
        Instant expiresAt = jwtTokenProvider.computeExpiryInstant();

        jwtTokenRepository.save(JwtToken.builder()
                .user(user)
                .token(token)
                .expiresAt(expiresAt)
                .build());

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        return LoginResponse.builder()
                .accessToken(token)
                .expiresAt(expiresAt)
                .user(toUserSessionInfo(user))
                .build();
    }

    @Transactional
    public void logout(String token) {
        if (token != null && !token.isBlank()) {
            jwtTokenRepository.deleteByToken(token);
        }
    }

    @Transactional
    public SessionInvalidateResponse invalidateAllSessions() {
        int count = jwtTokenRepository.deleteAllTokens();
        return SessionInvalidateResponse.builder().revokedTokensCount(count).build();
    }

    @Transactional(readOnly = true)
    public UserSessionInfo getCurrentSession(UserPrincipal principal) {
        User user = userRepository.findByEmailWithAuthorities(principal.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
        return toUserSessionInfo(user);
    }

    public List<DemoAccountInfo> getDemoAccounts() {
        return List.of(
                DemoAccountInfo.builder().role("EMPLOYEE").label("Employee").email("anjali@hrms.com").fullName("Anjali Sharma").designation("Senior Software Engineer").build(),
                DemoAccountInfo.builder().role("MANAGER").label("Manager").email("meera@hrms.com").fullName("Meera Nair").designation("Engineering Manager").build(),
                DemoAccountInfo.builder().role("HR").label("HR Partner").email("kavya@hrms.com").fullName("Kavya Iyer").designation("HR Business Partner").build(),
                DemoAccountInfo.builder().role("ADMIN").label("Admin").email("admin@hrms.com").fullName("Vikram Rathore").designation("System Administrator").build()
        );
    }

    private UserSessionInfo toUserSessionInfo(User user) {
        Employee emp = user.getEmployee();
        Set<String> roles = user.getUserRoles().stream()
                .map(ur -> ur.getRole().getRoleName())
                .collect(Collectors.toSet());
        Set<String> permissions = user.getUserRoles().stream()
                .flatMap(ur -> ur.getRole().getRolePermissions().stream())
                .map(rp -> rp.getPermission().getPermissionCode())
                .collect(Collectors.toSet());

        return UserSessionInfo.builder()
                .userId(user.getUserId())
                .employeeId(emp.getEmployeeId())
                .employeeCode(emp.getEmployeeCode())
                .firstName(emp.getFirstName())
                .lastName(emp.getLastName())
                .fullName(emp.getFullName())
                .email(user.getEmail())
                .departmentName(emp.getDepartment().getDepartmentName())
                .designationName(emp.getDesignation().getDesignationName())
                .locationName(emp.getLocation().getLocationName())
                .shiftName(emp.getShift().getShiftName())
                .managerId(emp.getManager() != null ? emp.getManager().getEmployeeId() : null)
                .managerName(emp.getManager() != null ? emp.getManager().getFullName() : null)
                .status(user.getStatus())
                .lastLoginAt(user.getLastLoginAt())
                .roles(roles)
                .permissions(permissions)
                .build();
    }
}
