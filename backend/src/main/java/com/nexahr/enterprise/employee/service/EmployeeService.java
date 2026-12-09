package com.nexahr.enterprise.employee.service;

import com.nexahr.enterprise.attendance.entity.Shift;
import com.nexahr.enterprise.attendance.repository.ShiftRepository;
import com.nexahr.enterprise.common.dto.PagedResponse;
import com.nexahr.enterprise.common.exception.BusinessRuleException;
import com.nexahr.enterprise.common.exception.ResourceNotFoundException;
import com.nexahr.enterprise.employee.dto.EmployeeDtos.*;
import com.nexahr.enterprise.employee.entity.Employee;
import com.nexahr.enterprise.employee.entity.EmployeeStatus;
import com.nexahr.enterprise.employee.entity.EmploymentType;
import com.nexahr.enterprise.employee.repository.EmployeeRepository;
import com.nexahr.enterprise.employee.repository.EmployeeSpecifications;
import com.nexahr.enterprise.identity.entity.Role;
import com.nexahr.enterprise.identity.entity.User;
import com.nexahr.enterprise.identity.entity.UserRole;
import com.nexahr.enterprise.identity.entity.UserRoleId;
import com.nexahr.enterprise.identity.entity.UserStatus;
import com.nexahr.enterprise.identity.repository.RoleRepository;
import com.nexahr.enterprise.identity.repository.UserRepository;
import com.nexahr.enterprise.identity.repository.UserRoleRepository;
import com.nexahr.enterprise.leave.entity.LeaveBalance;
import com.nexahr.enterprise.leave.entity.LeaveType;
import com.nexahr.enterprise.leave.repository.LeaveBalanceRepository;
import com.nexahr.enterprise.leave.repository.LeaveTypeRepository;
import com.nexahr.enterprise.organization.entity.Department;
import com.nexahr.enterprise.organization.entity.Designation;
import com.nexahr.enterprise.organization.entity.OfficeLocation;
import com.nexahr.enterprise.organization.repository.DepartmentRepository;
import com.nexahr.enterprise.organization.repository.DesignationRepository;
import com.nexahr.enterprise.organization.repository.OfficeLocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Year;
import java.util.*;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final DesignationRepository designationRepository;
    private final OfficeLocationRepository officeLocationRepository;
    private final ShiftRepository shiftRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public PagedResponse<EmployeeDto> searchEmployees(
            String search,
            Integer departmentId,
            Integer locationId,
            EmployeeStatus status,
            EmploymentType employmentType,
            Integer managerId,
            int page,
            int size
    ) {
        var spec = EmployeeSpecifications.withFilters(search, departmentId, locationId, status, employmentType, managerId);
        Page<Employee> result = employeeRepository.findAll(spec, PageRequest.of(page, size, Sort.by("employeeId").ascending()));
        Map<Integer, String> emailByEmpId = buildEmailMap();
        return PagedResponse.from(result.map(e -> toDto(e, emailByEmpId.get(e.getEmployeeId()))));
    }

    @Transactional(readOnly = true)
    public EmployeeDto getEmployeeById(Integer employeeId) {
        Employee emp = employeeRepository.findByIdWithDetails(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        String email = userRepository.findByEmployeeEmployeeId(employeeId).map(User::getEmail).orElse(null);
        return toDto(emp, email);
    }

    @Transactional(readOnly = true)
    public List<EmployeeDto> getDirectReports(Integer managerId) {
        Map<Integer, String> emailByEmpId = buildEmailMap();
        return employeeRepository.findByManagerIdWithDetails(managerId).stream()
                .map(e -> toDto(e, emailByEmpId.get(e.getEmployeeId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrgChartNodeDto> getOrgChart() {
        List<Employee> all = employeeRepository.findAllWithDetails();
        Map<Integer, OrgChartNodeDto> nodeMap = new LinkedHashMap<>();
        for (Employee e : all) {
            nodeMap.put(e.getEmployeeId(), OrgChartNodeDto.builder()
                    .employeeId(e.getEmployeeId())
                    .employeeCode(e.getEmployeeCode())
                    .fullName(e.getFullName())
                    .departmentName(e.getDepartment().getDepartmentName())
                    .designationName(e.getDesignation().getDesignationName())
                    .locationName(e.getLocation().getLocationName())
                    .status(e.getStatus())
                    .managerId(e.getManager() != null ? e.getManager().getEmployeeId() : null)
                    .directReports(new ArrayList<>())
                    .build());
        }
        List<OrgChartNodeDto> roots = new ArrayList<>();
        for (OrgChartNodeDto node : nodeMap.values()) {
            if (node.getManagerId() == null || !nodeMap.containsKey(node.getManagerId())) {
                roots.add(node);
            } else {
                nodeMap.get(node.getManagerId()).getDirectReports().add(node);
            }
        }
        return roots;
    }

    @Transactional
    public EmployeeDto createEmployee(CreateEmployeeRequest req) {
        String code = req.getEmployeeCode().trim().toUpperCase();
        String email = req.getEmail().trim().toLowerCase();

        if (employeeRepository.existsByEmployeeCode(code)) {
            throw new BusinessRuleException("Employee code already exists: " + code);
        }
        if (userRepository.existsByEmail(email)) {
            throw new BusinessRuleException("Email is already registered: " + email);
        }

        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        Designation desig = designationRepository.findById(req.getDesignationId())
                .orElseThrow(() -> new ResourceNotFoundException("Designation not found"));
        OfficeLocation loc = officeLocationRepository.findById(req.getLocationId())
                .orElseThrow(() -> new ResourceNotFoundException("Office location not found"));
        Shift shift = shiftRepository.findById(req.getShiftId())
                .orElseThrow(() -> new ResourceNotFoundException("Shift not found"));

        Employee manager = null;
        if (req.getManagerId() != null) {
            manager = employeeRepository.findById(req.getManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found: " + req.getManagerId()));
        }

        Employee saved = employeeRepository.save(Employee.builder()
                .employeeCode(code)
                .firstName(req.getFirstName().trim())
                .lastName(req.getLastName().trim())
                .phone(req.getPhone().trim())
                .department(dept)
                .designation(desig)
                .location(loc)
                .shift(shift)
                .manager(manager)
                .employmentType(req.getEmploymentType())
                .joiningDate(req.getJoiningDate())
                .status(EmployeeStatus.ACTIVE)
                .build());

        String rawPassword = (req.getInitialPassword() != null && !req.getInitialPassword().isBlank())
                ? req.getInitialPassword() : "NexaHR@2026";
        User user = userRepository.save(User.builder()
                .employee(saved)
                .email(email)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .status(UserStatus.ACTIVE)
                .build());

        String roleName = (req.getInitialRole() != null && !req.getInitialRole().isBlank())
                ? req.getInitialRole().trim().toUpperCase() : "EMPLOYEE";
        Role role = roleRepository.findByRoleName(roleName)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleName));

        userRoleRepository.save(UserRole.builder()
                .id(new UserRoleId(user.getUserId(), role.getRoleId()))
                .user(user)
                .role(role)
                .build());

        // Provision annual leave balances for the current year
        int currentYear = Year.now().getValue();
        for (LeaveType lt : leaveTypeRepository.findAll()) {
            leaveBalanceRepository.save(LeaveBalance.builder()
                    .employee(saved)
                    .leaveType(lt)
                    .balanceYear(currentYear)
                    .allocatedDays(lt.getDaysPerYear())
                    .usedDays(BigDecimal.ZERO)
                    .build());
        }

        return toDto(saved, email);
    }

    @Transactional
    public EmployeeDto updateEmployee(Integer employeeId, UpdateEmployeeRequest req) {
        Employee emp = employeeRepository.findByIdWithDetails(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));

        Employee newManager = null;
        if (req.getManagerId() != null) {
            validateNoManagerCycle(employeeId, req.getManagerId());
            newManager = employeeRepository.findById(req.getManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found: " + req.getManagerId()));
        }

        emp.setFirstName(req.getFirstName().trim());
        emp.setLastName(req.getLastName().trim());
        emp.setPhone(req.getPhone().trim());
        emp.setDepartment(departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found")));
        emp.setDesignation(designationRepository.findById(req.getDesignationId())
                .orElseThrow(() -> new ResourceNotFoundException("Designation not found")));
        emp.setLocation(officeLocationRepository.findById(req.getLocationId())
                .orElseThrow(() -> new ResourceNotFoundException("Office location not found")));
        emp.setShift(shiftRepository.findById(req.getShiftId())
                .orElseThrow(() -> new ResourceNotFoundException("Shift not found")));
        emp.setManager(newManager);
        emp.setEmploymentType(req.getEmploymentType());
        emp.setStatus(req.getStatus());

        Employee updated = employeeRepository.save(emp);
        String email = userRepository.findByEmployeeEmployeeId(employeeId).map(User::getEmail).orElse(null);
        return toDto(updated, email);
    }

    @Transactional
    public EmployeeDto updateSelfProfile(Integer employeeId, UpdateSelfProfileRequest req) {
        Employee emp = employeeRepository.findByIdWithDetails(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        emp.setFirstName(req.getFirstName().trim());
        emp.setLastName(req.getLastName().trim());
        emp.setPhone(req.getPhone().trim());
        Employee updated = employeeRepository.save(emp);
        String email = userRepository.findByEmployeeEmployeeId(employeeId).map(User::getEmail).orElse(null);
        return toDto(updated, email);
    }

    /**
     * Self-Hierarchy Cycle Guard: prevents self-management and arbitrary circular reporting chains (A -> B -> A).
     */
    private void validateNoManagerCycle(Integer employeeId, Integer candidateManagerId) {
        if (employeeId.equals(candidateManagerId)) {
            throw new BusinessRuleException("Hierarchy cycle violation: an employee cannot report to themselves.");
        }
        Set<Integer> visited = new HashSet<>();
        visited.add(employeeId);
        Integer cursorId = candidateManagerId;
        while (cursorId != null) {
            if (!visited.add(cursorId)) {
                throw new BusinessRuleException(
                        "Hierarchy cycle violation: assigning manager " + candidateManagerId
                                + " creates a circular reporting chain involving employee " + cursorId + ".");
            }
            Employee mgr = employeeRepository.findById(cursorId).orElse(null);
            cursorId = (mgr != null && mgr.getManager() != null) ? mgr.getManager().getEmployeeId() : null;
        }
    }

    private Map<Integer, String> buildEmailMap() {
        Map<Integer, String> map = new HashMap<>();
        for (User u : userRepository.findAllWithEmployeeAndRoles()) {
            map.put(u.getEmployee().getEmployeeId(), u.getEmail());
        }
        return map;
    }

    public EmployeeDto toDto(Employee e, String email) {
        return EmployeeDto.builder()
                .employeeId(e.getEmployeeId())
                .employeeCode(e.getEmployeeCode())
                .firstName(e.getFirstName())
                .lastName(e.getLastName())
                .fullName(e.getFullName())
                .email(email)
                .phone(e.getPhone())
                .departmentId(e.getDepartment().getDepartmentId())
                .departmentName(e.getDepartment().getDepartmentName())
                .designationId(e.getDesignation().getDesignationId())
                .designationName(e.getDesignation().getDesignationName())
                .locationId(e.getLocation().getLocationId())
                .locationName(e.getLocation().getLocationName())
                .shiftId(e.getShift().getShiftId())
                .shiftName(e.getShift().getShiftName())
                .managerId(e.getManager() != null ? e.getManager().getEmployeeId() : null)
                .managerName(e.getManager() != null ? e.getManager().getFullName() : null)
                .employmentType(e.getEmploymentType())
                .joiningDate(e.getJoiningDate())
                .status(e.getStatus())
                .build();
    }
}
