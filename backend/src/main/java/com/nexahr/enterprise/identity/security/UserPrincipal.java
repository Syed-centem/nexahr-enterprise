package com.nexahr.enterprise.identity.security;

import com.nexahr.enterprise.identity.entity.User;
import com.nexahr.enterprise.identity.entity.UserStatus;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.HashSet;
import java.util.Set;

@Getter
public class UserPrincipal implements UserDetails {

    private final Integer userId;
    private final Integer employeeId;
    private final String employeeCode;
    private final String fullName;
    private final String email;
    private final String passwordHash;
    private final UserStatus status;
    private final Set<String> roles;
    private final Set<String> permissions;
    private final Collection<? extends GrantedAuthority> authorities;

    public UserPrincipal(User user) {
        this.userId = user.getUserId();
        this.employeeId = user.getEmployee().getEmployeeId();
        this.employeeCode = user.getEmployee().getEmployeeCode();
        this.fullName = user.getEmployee().getFullName();
        this.email = user.getEmail();
        this.passwordHash = user.getPasswordHash();
        this.status = user.getStatus();

        Set<String> roleSet = new HashSet<>();
        Set<String> permSet = new HashSet<>();
        Set<GrantedAuthority> auths = new HashSet<>();

        user.getUserRoles().forEach(ur -> {
            String roleName = ur.getRole().getRoleName();
            roleSet.add(roleName);
            auths.add(new SimpleGrantedAuthority("ROLE_" + roleName));
            ur.getRole().getRolePermissions().forEach(rp -> {
                String permCode = rp.getPermission().getPermissionCode();
                permSet.add(permCode);
                auths.add(new SimpleGrantedAuthority(permCode));
            });
        });

        this.roles = roleSet;
        this.permissions = permSet;
        this.authorities = auths;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return status != UserStatus.LOCKED;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return status == UserStatus.ACTIVE;
    }
}
