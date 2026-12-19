package com.Employee.EmployeeAPI.dto;

public record DepartmentSummary(
    String department,
    long count,
    double averageSalary
) {
}
