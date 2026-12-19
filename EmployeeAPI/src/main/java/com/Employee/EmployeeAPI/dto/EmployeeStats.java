package com.Employee.EmployeeAPI.dto;

import java.util.List;

public record EmployeeStats(
    long totalEmployees,
    double totalPayroll,
    double averageSalary,
    double highestSalary,
    long totalDepartments,
    long activeEmployees,
    long onLeaveEmployees,
    List<DepartmentSummary> departments
) {
}
