package com.nexahr.enterprise.identity.repository;

import com.nexahr.enterprise.identity.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Integer> {
    Optional<Role> findByRoleName(String roleName);

    @Query("""
            SELECT DISTINCT r FROM Role r
            LEFT JOIN FETCH r.rolePermissions rp
            LEFT JOIN FETCH rp.permission
            ORDER BY r.roleId ASC
            """)
    List<Role> findAllWithPermissions();
}
