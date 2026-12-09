package com.nexahr.enterprise.identity.repository;

import com.nexahr.enterprise.identity.entity.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer> {

    @Query("""
            SELECT DISTINCT u FROM User u
            JOIN FETCH u.employee e
            JOIN FETCH e.department
            JOIN FETCH e.designation
            JOIN FETCH e.location
            JOIN FETCH e.shift
            LEFT JOIN FETCH e.manager
            LEFT JOIN FETCH u.userRoles ur
            LEFT JOIN FETCH ur.role r
            LEFT JOIN FETCH r.rolePermissions rp
            LEFT JOIN FETCH rp.permission
            WHERE u.email = :email
            """)
    Optional<User> findByEmailWithAuthorities(@Param("email") String email);

    @Query("""
            SELECT DISTINCT u FROM User u
            JOIN FETCH u.employee e
            LEFT JOIN FETCH u.userRoles ur
            LEFT JOIN FETCH ur.role r
            LEFT JOIN FETCH r.rolePermissions rp
            LEFT JOIN FETCH rp.permission
            WHERE u.userId = :userId
            """)
    Optional<User> findByIdWithAuthorities(@Param("userId") Integer userId);

    @Query("""
            SELECT DISTINCT u FROM User u
            JOIN FETCH u.employee e
            JOIN FETCH e.department
            JOIN FETCH e.designation
            LEFT JOIN FETCH u.userRoles ur
            LEFT JOIN FETCH ur.role
            ORDER BY u.userId ASC
            """)
    List<User> findAllWithEmployeeAndRoles();

    @EntityGraph(attributePaths = {"employee", "userRoles", "userRoles.role"})
    Optional<User> findByEmployeeEmployeeId(Integer employeeId);

    boolean existsByEmail(String email);
}
