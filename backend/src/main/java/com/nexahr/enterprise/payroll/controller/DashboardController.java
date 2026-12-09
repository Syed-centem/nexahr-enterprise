package com.nexahr.enterprise.payroll.controller;

import com.nexahr.enterprise.common.dto.ApiResponse;
import com.nexahr.enterprise.identity.security.CurrentUser;
import com.nexahr.enterprise.identity.security.UserPrincipal;
import com.nexahr.enterprise.payroll.dto.DashboardDtos.DashboardSummaryDto;
import com.nexahr.enterprise.payroll.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "7. Executive Analytics", description = "Aggregated KPI metrics and Recharts visualization data")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    @Operation(summary = "Get live executive and personal KPIs, department headcount, attendance series, and payroll breakdown")
    public ApiResponse<DashboardSummaryDto> summary(@CurrentUser UserPrincipal principal) {
        return ApiResponse.ok(dashboardService.getSummary(principal));
    }
}
