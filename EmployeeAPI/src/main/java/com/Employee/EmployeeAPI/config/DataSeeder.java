package com.Employee.EmployeeAPI.config;

import java.time.LocalDate;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import com.Employee.EmployeeAPI.entity.Employee;
import com.Employee.EmployeeAPI.repository.EmployeeRepository;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = false)
public class DataSeeder implements CommandLineRunner {

    private final EmployeeRepository repository;

    public DataSeeder(EmployeeRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) {
            return;
        }

        List<Employee> sampleEmployees = List.of(
            Employee.builder()
                .name("Aarav Sharma")
                .email("aarav.sharma@company.com")
                .department("Engineering")
                .designation("Staff Backend Engineer")
                .salary(145000)
                .phone("+91 98765 43210")
                .location("Bengaluru")
                .status("ACTIVE")
                .joinDate(LocalDate.of(2023, 3, 15))
                .build(),
            Employee.builder()
                .name("Priya Nair")
                .email("priya.nair@company.com")
                .department("Product")
                .designation("Senior Product Manager")
                .salary(132000)
                .phone("+91 98112 34567")
                .location("Mumbai")
                .status("ACTIVE")
                .joinDate(LocalDate.of(2023, 7, 1))
                .build(),
            Employee.builder()
                .name("Rohan Verma")
                .email("rohan.verma@company.com")
                .department("Engineering")
                .designation("Frontend Lead")
                .salary(118000)
                .phone("+91 99201 77889")
                .location("Pune")
                .status("ACTIVE")
                .joinDate(LocalDate.of(2024, 1, 10))
                .build(),
            Employee.builder()
                .name("Ananya Iyer")
                .email("ananya.iyer@company.com")
                .department("Design")
                .designation("Principal UX Designer")
                .salary(108000)
                .phone("+91 97400 11223")
                .location("Bengaluru")
                .status("ON_LEAVE")
                .joinDate(LocalDate.of(2022, 11, 20))
                .build(),
            Employee.builder()
                .name("Vikram Singh")
                .email("vikram.singh@company.com")
                .department("Finance")
                .designation("Finance Controller")
                .salary(112000)
                .phone("+91 98100 55443")
                .location("Gurugram")
                .status("ACTIVE")
                .joinDate(LocalDate.of(2022, 6, 5))
                .build(),
            Employee.builder()
                .name("Sneha Kulkarni")
                .email("sneha.kulkarni@company.com")
                .department("Human Resources")
                .designation("People Operations Lead")
                .salary(84000)
                .phone("+91 97654 22110")
                .location("Hyderabad")
                .status("ACTIVE")
                .joinDate(LocalDate.of(2024, 4, 18))
                .build(),
            Employee.builder()
                .name("Kabir Mehta")
                .email("kabir.mehta@company.com")
                .department("Marketing")
                .designation("Growth Marketing Manager")
                .salary(92000)
                .phone("+91 98220 99881")
                .location("Remote")
                .status("ACTIVE")
                .joinDate(LocalDate.of(2024, 8, 12))
                .build(),
            Employee.builder()
                .name("Meera Krishnan")
                .email("meera.krishnan@company.com")
                .department("Engineering")
                .designation("DevOps & Cloud Architect")
                .salary(138000)
                .phone("+91 99001 33445")
                .location("Chennai")
                .status("ACTIVE")
                .joinDate(LocalDate.of(2023, 9, 4))
                .build(),
            Employee.builder()
                .name("Aditya Joshi")
                .email("aditya.joshi@company.com")
                .department("Sales")
                .designation("Enterprise Account Executive")
                .salary(96000)
                .phone("+91 98450 66778")
                .location("Delhi NCR")
                .status("INACTIVE")
                .joinDate(LocalDate.of(2021, 10, 11))
                .build(),
            Employee.builder()
                .name("Divya Kapoor")
                .email("divya.kapoor@company.com")
                .department("Design")
                .designation("Product Designer")
                .salary(88000)
                .phone("+91 98331 44556")
                .location("Remote")
                .status("ACTIVE")
                .joinDate(LocalDate.of(2025, 2, 3))
                .build()
        );

        repository.saveAll(sampleEmployees);
    }
}
