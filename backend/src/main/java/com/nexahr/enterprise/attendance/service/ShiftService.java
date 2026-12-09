package com.nexahr.enterprise.attendance.service;

import com.nexahr.enterprise.attendance.dto.AttendanceDtos.CreateShiftRequest;
import com.nexahr.enterprise.attendance.dto.AttendanceDtos.ShiftDto;
import com.nexahr.enterprise.attendance.entity.Shift;
import com.nexahr.enterprise.attendance.repository.ShiftRepository;
import com.nexahr.enterprise.common.exception.BusinessRuleException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ShiftService {

    private final ShiftRepository shiftRepository;

    @Transactional(readOnly = true)
    public List<ShiftDto> getAllShifts() {
        return shiftRepository.findAll(Sort.by("shiftId")).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public ShiftDto createShift(CreateShiftRequest req) {
        String name = req.getShiftName().trim();
        if (shiftRepository.existsByShiftNameIgnoreCase(name)) {
            throw new BusinessRuleException("Shift already exists: " + name);
        }
        Shift saved = shiftRepository.save(Shift.builder()
                .shiftName(name)
                .startTime(req.getStartTime())
                .endTime(req.getEndTime())
                .graceMinutes(req.getGraceMinutes() != null ? req.getGraceMinutes() : 0)
                .build());
        return toDto(saved);
    }

    public ShiftDto toDto(Shift s) {
        return ShiftDto.builder()
                .shiftId(s.getShiftId())
                .shiftName(s.getShiftName())
                .startTime(s.getStartTime())
                .endTime(s.getEndTime())
                .graceMinutes(s.getGraceMinutes())
                .build();
    }
}
