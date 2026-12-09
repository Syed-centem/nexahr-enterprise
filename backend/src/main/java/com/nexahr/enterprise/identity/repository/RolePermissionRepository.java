package com.nexahr.enterprise.identity.repository;

import com.nexahr.enterprise.identity.entity.RolePermission;
import com.nexahr.enterprise.identity.entity.RolePermissionId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RolePermissionRepository extends JpaRepository<RolePermission, RolePermissionId> {
}
