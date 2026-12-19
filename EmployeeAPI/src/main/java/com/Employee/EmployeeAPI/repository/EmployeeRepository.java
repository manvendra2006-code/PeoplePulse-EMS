package com.Employee.EmployeeAPI.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.Employee.EmployeeAPI.dto.DepartmentSummary;
import com.Employee.EmployeeAPI.dto.EmployeeAggregate;
import com.Employee.EmployeeAPI.entity.Employee;

public interface EmployeeRepository extends JpaRepository<Employee, Integer> {

    @Query("""
        SELECT e FROM Employee e
        WHERE (:search IS NULL OR :search = ''
               OR LOWER(e.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(e.department) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(e.designation, '')) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(e.email, '')) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(e.location, '')) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:department IS NULL OR :department = ''
               OR LOWER(e.department) = LOWER(:department))
          AND (:status IS NULL OR :status = ''
               OR UPPER(e.status) = UPPER(:status))
        """)
    Page<Employee> searchEmployees(
        @Param("search") String search,
        @Param("department") String department,
        @Param("status") String status,
        Pageable pageable
    );

    @Query("""
        SELECT e FROM Employee e
        WHERE (:search IS NULL OR :search = ''
               OR LOWER(e.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(e.department) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(e.designation, '')) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(e.email, '')) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(e.location, '')) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:department IS NULL OR :department = ''
               OR LOWER(e.department) = LOWER(:department))
          AND (:status IS NULL OR :status = ''
               OR UPPER(e.status) = UPPER(:status))
        """)
    List<Employee> searchEmployeesList(
        @Param("search") String search,
        @Param("department") String department,
        @Param("status") String status,
        Sort sort
    );

    @Query("SELECT DISTINCT e.department FROM Employee e ORDER BY e.department ASC")
    List<String> findDistinctDepartments();

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, int id);

    @Query("""
        SELECT new com.Employee.EmployeeAPI.dto.EmployeeAggregate(
            COUNT(e),
            COALESCE(SUM(e.salary), 0.0),
            COALESCE(AVG(e.salary), 0.0),
            COALESCE(MAX(e.salary), 0.0),
            COALESCE(SUM(CASE WHEN e.status = 'ACTIVE' THEN 1L ELSE 0L END), 0L),
            COALESCE(SUM(CASE WHEN e.status = 'ON_LEAVE' THEN 1L ELSE 0L END), 0L)
        )
        FROM Employee e
        """)
    EmployeeAggregate fetchAggregateStats();

    @Query("""
        SELECT new com.Employee.EmployeeAPI.dto.DepartmentSummary(
            e.department,
            COUNT(e),
            COALESCE(AVG(e.salary), 0.0)
        )
        FROM Employee e
        GROUP BY e.department
        ORDER BY COUNT(e) DESC, e.department ASC
        """)
    List<DepartmentSummary> fetchDepartmentBreakdown();
}
