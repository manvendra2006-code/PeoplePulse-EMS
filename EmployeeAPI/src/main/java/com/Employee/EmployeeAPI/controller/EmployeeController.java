package com.Employee.EmployeeAPI.controller;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.Employee.EmployeeAPI.dto.EmployeeStats;
import com.Employee.EmployeeAPI.entity.Employee;
import com.Employee.EmployeeAPI.service.EmployeeService;

import jakarta.validation.Valid;

@RestController
@RequestMapping({"/employees", "/api/employees"})
public class EmployeeController {

    private final EmployeeService service;

    public EmployeeController(EmployeeService service) {
        this.service = service;
    }

    @GetMapping
    public List<Employee> getEmployees(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String status) {
        return service.getAllEmployees(search, department, status);
    }

    @GetMapping("/paged")
    public Page<Employee> getEmployeesPaged(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        return service.getEmployeesPaged(search, department, status, page, size, sortBy, sortDir);
    }

    @GetMapping("/stats")
    public EmployeeStats getEmployeeStats() {
        return service.getEmployeeStats();
    }

    @GetMapping("/departments")
    public List<String> getDepartments() {
        return service.getDepartments();
    }

    @GetMapping("/{id}")
    public Employee getEmployee(@PathVariable int id) {
        return service.getEmployee(id);
    }

    @PostMapping
    public ResponseEntity<Employee> createEmployee(@Valid @RequestBody Employee employee) {
        Employee created = service.createEmployee(employee);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public Employee updateEmployee(
            @PathVariable int id,
            @Valid @RequestBody Employee employee) {
        return service.updateEmployee(id, employee);
    }

    @PatchMapping("/{id}/status")
    public Employee updateEmployeeStatus(
            @PathVariable int id,
            @RequestBody Map<String, String> payload) {
        String status = payload == null ? null : payload.get("status");
        return service.updateEmployeeStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteEmployee(@PathVariable int id) {
        service.deleteEmployee(id);
        return ResponseEntity.ok(Map.of(
            "message", "Employee deleted successfully",
            "id", id
        ));
    }
}
