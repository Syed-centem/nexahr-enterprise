package com.nexahr.enterprise.organization.service;

import com.nexahr.enterprise.common.exception.BusinessRuleException;
import com.nexahr.enterprise.organization.dto.OrganizationDtos.*;
import com.nexahr.enterprise.organization.entity.Department;
import com.nexahr.enterprise.organization.entity.Designation;
import com.nexahr.enterprise.organization.entity.OfficeLocation;
import com.nexahr.enterprise.organization.repository.DepartmentRepository;
import com.nexahr.enterprise.organization.repository.DesignationRepository;
import com.nexahr.enterprise.organization.repository.OfficeLocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrganizationService {

    private final DepartmentRepository departmentRepository;
    private final DesignationRepository designationRepository;
    private final OfficeLocationRepository officeLocationRepository;

    @Transactional(readOnly = true)
    public OrganizationSummaryDto getSummary() {
        return OrganizationSummaryDto.builder()
                .departments(getDepartments())
                .designations(getDesignations())
                .locations(getLocations())
                .build();
    }

    @Transactional(readOnly = true)
    public List<DepartmentDto> getDepartments() {
        return departmentRepository.findAll(Sort.by("departmentName")).stream()
                .map(d -> DepartmentDto.builder().departmentId(d.getDepartmentId()).departmentName(d.getDepartmentName()).build())
                .toList();
    }

    @Transactional
    public DepartmentDto createDepartment(CreateDepartmentRequest req) {
        String name = req.getDepartmentName().trim();
        if (departmentRepository.existsByDepartmentNameIgnoreCase(name)) {
            throw new BusinessRuleException("Department already exists: " + name);
        }
        Department saved = departmentRepository.save(Department.builder().departmentName(name).build());
        return DepartmentDto.builder().departmentId(saved.getDepartmentId()).departmentName(saved.getDepartmentName()).build();
    }

    @Transactional(readOnly = true)
    public List<DesignationDto> getDesignations() {
        return designationRepository.findAll(Sort.by("designationName")).stream()
                .map(d -> DesignationDto.builder().designationId(d.getDesignationId()).designationName(d.getDesignationName()).build())
                .toList();
    }

    @Transactional
    public DesignationDto createDesignation(CreateDesignationRequest req) {
        String name = req.getDesignationName().trim();
        if (designationRepository.existsByDesignationNameIgnoreCase(name)) {
            throw new BusinessRuleException("Designation already exists: " + name);
        }
        Designation saved = designationRepository.save(Designation.builder().designationName(name).build());
        return DesignationDto.builder().designationId(saved.getDesignationId()).designationName(saved.getDesignationName()).build();
    }

    @Transactional(readOnly = true)
    public List<OfficeLocationDto> getLocations() {
        return officeLocationRepository.findAll(Sort.by("locationName")).stream()
                .map(l -> OfficeLocationDto.builder()
                        .locationId(l.getLocationId())
                        .locationName(l.getLocationName())
                        .address(l.getAddress())
                        .build())
                .toList();
    }

    @Transactional
    public OfficeLocationDto createLocation(CreateOfficeLocationRequest req) {
        String name = req.getLocationName().trim();
        if (officeLocationRepository.existsByLocationNameIgnoreCase(name)) {
            throw new BusinessRuleException("Office location already exists: " + name);
        }
        OfficeLocation saved = officeLocationRepository.save(OfficeLocation.builder()
                .locationName(name)
                .address(req.getAddress().trim())
                .build());
        return OfficeLocationDto.builder()
                .locationId(saved.getLocationId())
                .locationName(saved.getLocationName())
                .address(saved.getAddress())
                .build();
    }
}
