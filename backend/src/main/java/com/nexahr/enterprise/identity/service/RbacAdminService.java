package com.nexahr.enterprise.identity.service;

import com.nexahr.enterprise.common.exception.BusinessRuleException;
import com.nexahr.enterprise.common.exception.ResourceNotFoundException;
import com.nexahr.enterprise.identity.dto.RbacDtos.*;
import com.nexahr.enterprise.identity.entity.*;
import com.nexahr.enterprise.identity.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RbacAdminService {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final JwtTokenRepository jwtTokenRepository;

    @Transactional(readOnly = true)
    public RbacMatrixResponse getRbacMatrix() {
        List<RoleDto> roles = roleRepository.findAllWithPermissions().stream()
                .map(r -> RoleDto.builder()
                        .roleId(r.getRoleId())
                        .roleName(r.getRoleName())
                        .permissions(r.getRolePermissions().stream()
                                .map(rp -> rp.getPermission().getPermissionCode())
                                .collect(Collectors.toSet()))
                        .build())
                .toList();

        List<PermissionDto> permissions = permissionRepository.findAll().stream()
                .map(p -> PermissionDto.builder()
                        .permissionId(p.getPermissionId())
                        .permissionCode(p.getPermissionCode())
                        .build())
                .toList();

        return RbacMatrixResponse.builder()
                .roles(roles)
                .permissions(permissions)
                .build();
    }

    @Transactional
    public RoleDto toggleRolePermission(Integer roleId, Integer permissionId, boolean enabled) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleId));
        Permission permission = permissionRepository.findById(permissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Permission not found: " + permissionId));

        if ("ADMIN".equalsIgnoreCase(role.getRoleName())
                && "ROLE_MANAGE".equalsIgnoreCase(permission.getPermissionCode())
                && !enabled) {
            throw new BusinessRuleException("Cannot revoke ROLE_MANAGE from ADMIN role to prevent administrative lockout.");
        }

        RolePermissionId id = new RolePermissionId(roleId, permissionId);
        if (enabled) {
            if (!rolePermissionRepository.existsById(id)) {
                rolePermissionRepository.save(RolePermission.builder()
                        .id(id)
                        .role(role)
                        .permission(permission)
                        .build());
            }
        } else {
            if (rolePermissionRepository.existsById(id)) {
                rolePermissionRepository.deleteById(id);
            }
        }

        roleRepository.flush();
        Role refreshed = roleRepository.findAllWithPermissions().stream()
                .filter(r -> r.getRoleId().equals(roleId))
                .findFirst()
                .orElse(role);

        return RoleDto.builder()
                .roleId(refreshed.getRoleId())
                .roleName(refreshed.getRoleName())
                .permissions(refreshed.getRolePermissions().stream()
                        .map(rp -> rp.getPermission().getPermissionCode())
                        .collect(Collectors.toSet()))
                .build();
    }

    @Transactional(readOnly = true)
    public List<UserAccountDto> getAllUsers() {
        return userRepository.findAllWithEmployeeAndRoles().stream()
                .map(this::toUserAccountDto)
                .toList();
    }

    @Transactional
    public UserAccountDto updateUserStatus(Integer userId, UserStatus status, Integer currentAdminUserId) {
        if (userId.equals(currentAdminUserId) && status != UserStatus.ACTIVE) {
            throw new BusinessRuleException("You cannot lock or deactivate your own administrator account.");
        }
        User user = userRepository.findByIdWithAuthorities(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        user.setStatus(status);
        userRepository.save(user);

        if (status != UserStatus.ACTIVE) {
            jwtTokenRepository.deleteAllByUserId(userId);
        }
        return toUserAccountDto(user);
    }

    @Transactional
    public UserAccountDto updateUserRoles(Integer userId, Set<String> roleNames) {
        User user = userRepository.findByIdWithAuthorities(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        userRoleRepository.deleteByUserId(userId);
        userRoleRepository.flush();
        user.getUserRoles().clear();

        for (String roleName : roleNames) {
            Role role = roleRepository.findByRoleName(roleName.trim().toUpperCase())
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleName));
            UserRole ur = UserRole.builder()
                    .id(new UserRoleId(userId, role.getRoleId()))
                    .user(user)
                    .role(role)
                    .build();
            userRoleRepository.save(ur);
            user.getUserRoles().add(ur);
        }
        return toUserAccountDto(user);
    }

    private UserAccountDto toUserAccountDto(User u) {
        return UserAccountDto.builder()
                .userId(u.getUserId())
                .employeeId(u.getEmployee().getEmployeeId())
                .employeeCode(u.getEmployee().getEmployeeCode())
                .fullName(u.getEmployee().getFullName())
                .email(u.getEmail())
                .departmentName(u.getEmployee().getDepartment().getDepartmentName())
                .designationName(u.getEmployee().getDesignation().getDesignationName())
                .status(u.getStatus())
                .lastLoginAt(u.getLastLoginAt())
                .roles(u.getUserRoles().stream()
                        .map(ur -> ur.getRole().getRoleName())
                        .collect(Collectors.toSet()))
                .build();
    }
}
