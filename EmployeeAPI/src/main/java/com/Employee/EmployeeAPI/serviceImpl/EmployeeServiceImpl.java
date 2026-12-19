package com.Employee.EmployeeAPI.serviceImpl;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.Employee.EmployeeAPI.dto.DepartmentSummary;
import com.Employee.EmployeeAPI.dto.EmployeeAggregate;
import com.Employee.EmployeeAPI.dto.EmployeeStats;
import com.Employee.EmployeeAPI.entity.Employee;
import com.Employee.EmployeeAPI.exception.DuplicateResourceException;
import com.Employee.EmployeeAPI.exception.EmployeeNotFoundException;
import com.Employee.EmployeeAPI.repository.EmployeeRepository;
import com.Employee.EmployeeAPI.service.EmployeeService;

@Service
@Transactional(readOnly = true)
public class EmployeeServiceImpl implements EmployeeService {

    private static final Set<String> SORTABLE_FIELDS = Set.of(
        "id", "name", "department", "designation", "salary", "status", "joinDate"
    );
    private static final Set<String> VALID_STATUSES = Set.of("ACTIVE", "ON_LEAVE", "INACTIVE");
    private static final int MAX_PAGE_SIZE = 100;

    private final EmployeeRepository repository;

    public EmployeeServiceImpl(EmployeeRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<Employee> getAllEmployees(String search, String department, String status) {
        return repository.searchEmployeesList(
            normalize(search),
            normalize(department),
            normalizeFilterStatus(status),
            Sort.by(Sort.Direction.ASC, "id")
        );
    }

    @Override
    public Page<Employee> getEmployeesPaged(
            String search,
            String department,
            String status,
            int page,
            int size,
            String sortBy,
            String sortDir) {

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        String safeSortField = SORTABLE_FIELDS.contains(sortBy) ? sortBy : "id";
        Sort.Direction direction = "desc".equalsIgnoreCase(sortDir)
            ? Sort.Direction.DESC
            : Sort.Direction.ASC;

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortField));
        return repository.searchEmployees(
            normalize(search),
            normalize(department),
            normalizeFilterStatus(status),
            pageable
        );
    }

    @Override
    public EmployeeStats getEmployeeStats() {
        EmployeeAggregate aggregate = repository.fetchAggregateStats();
        List<DepartmentSummary> departments = repository.fetchDepartmentBreakdown();
        return new EmployeeStats(
            aggregate.totalEmployees(),
            aggregate.totalPayroll(),
            aggregate.averageSalary(),
            aggregate.highestSalary(),
            departments.size(),
            aggregate.activeEmployees(),
            aggregate.onLeaveEmployees(),
            departments
        );
    }

    @Override
    public List<String> getDepartments() {
        return repository.findDistinctDepartments();
    }

    @Override
    public Employee getEmployee(int id) {
        return repository.findById(id)
            .orElseThrow(() -> new EmployeeNotFoundException("Employee not found with id: " + id));
    }

    @Override
    @Transactional
    public Employee createEmployee(Employee employee) {
        String cleanEmail = normalizeOptional(employee.getEmail());
        if (cleanEmail != null && repository.existsByEmailIgnoreCase(cleanEmail)) {
            throw new DuplicateResourceException("An employee with email '" + cleanEmail + "' already exists.");
        }

        employee.setId(0);
        applySanitizedFields(employee, employee, cleanEmail);
        return repository.save(employee);
    }

    @Override
    @Transactional
    public Employee updateEmployee(int id, Employee employee) {
        Employee existing = getEmployee(id);
        String cleanEmail = normalizeOptional(employee.getEmail());
        if (cleanEmail != null && repository.existsByEmailIgnoreCaseAndIdNot(cleanEmail, id)) {
            throw new DuplicateResourceException("An employee with email '" + cleanEmail + "' already exists.");
        }

        applySanitizedFields(existing, employee, cleanEmail);
        return repository.save(existing);
    }

    @Override
    @Transactional
    public Employee updateEmployeeStatus(int id, String status) {
        Employee existing = getEmployee(id);
        existing.setStatus(validateStatus(status));
        return repository.save(existing);
    }

    @Override
    @Transactional
    public void deleteEmployee(int id) {
        Employee existing = getEmployee(id);
        repository.delete(existing);
    }

    private void applySanitizedFields(Employee target, Employee source, String cleanEmail) {
        target.setName(requireTrimmed(source.getName(), "Employee name is required"));
        target.setEmail(cleanEmail);
        target.setDepartment(requireTrimmed(source.getDepartment(), "Department is required"));
        target.setDesignation(normalizeOptional(source.getDesignation()));
        target.setSalary(source.getSalary());
        target.setPhone(normalizeOptional(source.getPhone()));
        target.setLocation(normalizeOptional(source.getLocation()));
        target.setStatus(source.getStatus() == null || source.getStatus().isBlank()
            ? (target.getStatus() == null ? "ACTIVE" : target.getStatus())
            : validateStatus(source.getStatus()));
        target.setJoinDate(source.getJoinDate() != null
            ? source.getJoinDate()
            : (target.getJoinDate() != null ? target.getJoinDate() : LocalDate.now()));
    }

    private static String validateStatus(String status) {
        String normalized = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);
        if (!VALID_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Status must be one of: ACTIVE, ON_LEAVE, INACTIVE");
        }
        return normalized;
    }

    private static String normalizeFilterStatus(String status) {
        String cleaned = normalize(status);
        return (cleaned == null || cleaned.isEmpty()) ? null : cleaned.toUpperCase(Locale.ROOT);
    }

    private static String requireTrimmed(String value, String errorMessage) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(errorMessage);
        }
        return value.trim();
    }

    private static String normalize(String value) {
        return value == null ? null : value.trim();
    }

    private static String normalizeOptional(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
