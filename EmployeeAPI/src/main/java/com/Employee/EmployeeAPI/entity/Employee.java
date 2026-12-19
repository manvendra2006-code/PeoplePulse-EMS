package com.Employee.EmployeeAPI.entity;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonCreator;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

@Entity
@Table(
    name = "employee",
    indexes = {
        @Index(name = "idx_employee_department", columnList = "department"),
        @Index(name = "idx_employee_name", columnList = "name"),
        @Index(name = "idx_employee_status", columnList = "status")
    }
)
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @NotBlank(message = "Employee name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    @Column(nullable = false, length = 100)
    private String name;

    @Email(message = "Please enter a valid email address")
    @Size(max = 120, message = "Email must be at most 120 characters")
    @Column(length = 120, unique = true)
    private String email;

    @NotBlank(message = "Department is required")
    @Size(min = 2, max = 80, message = "Department must be between 2 and 80 characters")
    @Column(nullable = false, length = 80)
    private String department;

    @Size(max = 80, message = "Designation must be at most 80 characters")
    @Column(length = 80)
    private String designation;

    @Positive(message = "Salary must be greater than 0")
    @Column(nullable = false)
    private double salary;

    @Pattern(
        regexp = "^$|^[+0-9\\s()-]{7,20}$",
        message = "Phone number must be 7 to 20 valid characters"
    )
    @Column(length = 25)
    private String phone;

    @Size(max = 80, message = "Location must be at most 80 characters")
    @Column(length = 80)
    private String location;

    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    @Column(name = "join_date")
    private LocalDate joinDate;

    @JsonCreator
    public Employee() {
        this.status = "ACTIVE";
    }

    private Employee(Builder builder) {
        this.id = builder.id;
        this.name = builder.name;
        this.email = builder.email;
        this.department = builder.department;
        this.designation = builder.designation;
        this.salary = builder.salary;
        this.phone = builder.phone;
        this.location = builder.location;
        this.status = builder.status != null ? builder.status : "ACTIVE";
        this.joinDate = builder.joinDate;
    }

    public static Builder builder() {
        return new Builder();
    }

    @PrePersist
    public void applyDefaults() {
        if (status == null || status.isBlank()) {
            status = "ACTIVE";
        }
        if (joinDate == null) {
            joinDate = LocalDate.now();
        }
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public double getSalary() {
        return salary;
    }

    public void setSalary(double salary) {
        this.salary = salary;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDate getJoinDate() {
        return joinDate;
    }

    public void setJoinDate(LocalDate joinDate) {
        this.joinDate = joinDate;
    }

    public static class Builder {
        private int id;
        private String name;
        private String email;
        private String department;
        private String designation;
        private double salary;
        private String phone;
        private String location;
        private String status = "ACTIVE";
        private LocalDate joinDate;

        public Builder id(int id) {
            this.id = id;
            return this;
        }

        public Builder name(String name) {
            this.name = name;
            return this;
        }

        public Builder email(String email) {
            this.email = email;
            return this;
        }

        public Builder department(String department) {
            this.department = department;
            return this;
        }

        public Builder designation(String designation) {
            this.designation = designation;
            return this;
        }

        public Builder salary(double salary) {
            this.salary = salary;
            return this;
        }

        public Builder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public Builder location(String location) {
            this.location = location;
            return this;
        }

        public Builder status(String status) {
            this.status = status;
            return this;
        }

        public Builder joinDate(LocalDate joinDate) {
            this.joinDate = joinDate;
            return this;
        }

        public Employee build() {
            return new Employee(this);
        }
    }
}
