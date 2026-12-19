package com.Employee.EmployeeAPI.dto;

public record EmployeeAggregate(
    long totalEmployees,
    double totalPayroll,
    double averageSalary,
    double highestSalary,
    long activeEmployees,
    long onLeaveEmployees
) {
}
