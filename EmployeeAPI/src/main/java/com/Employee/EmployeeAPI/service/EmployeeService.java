package com.Employee.EmployeeAPI.service;

import java.util.List;

import org.springframework.data.domain.Page;

import com.Employee.EmployeeAPI.dto.EmployeeStats;
import com.Employee.EmployeeAPI.entity.Employee;

public interface EmployeeService {

    default List<Employee> getAllEmployees() {
        return getAllEmployees(null, null, null);
    }

    default List<Employee> getAllEmployees(String search, String department) {
        return getAllEmployees(search, department, null);
    }

    List<Employee> getAllEmployees(String search, String department, String status);

    default Page<Employee> getEmployeesPaged(
            String search,
            String department,
            int page,
            int size,
            String sortBy,
            String sortDir) {
        return getEmployeesPaged(search, department, null, page, size, sortBy, sortDir);
    }

    Page<Employee> getEmployeesPaged(
        String search,
        String department,
        String status,
        int page,
        int size,
        String sortBy,
        String sortDir
    );

    EmployeeStats getEmployeeStats();

    List<String> getDepartments();

    Employee getEmployee(int id);

    Employee createEmployee(Employee employee);

    Employee updateEmployee(int id, Employee employee);

    Employee updateEmployeeStatus(int id, String status);

    void deleteEmployee(int id);
}
