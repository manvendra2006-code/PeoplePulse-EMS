package com.Employee.EmployeeAPI;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.Employee.EmployeeAPI.entity.Employee;
import com.Employee.EmployeeAPI.repository.EmployeeRepository;

@SpringBootTest
@AutoConfigureMockMvc
class EmployeeControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EmployeeRepository repository;

    @BeforeEach
    void setUp() {
        repository.deleteAll();
    }

    @Test
    void shouldCreateFetchUpdateAndDeleteEmployee() throws Exception {
        String payload = """
            {
              "name": "Aarav Sharma",
              "email": "aarav@company.com",
              "department": "Engineering",
              "designation": "Backend Engineer",
              "salary": 95000,
              "location": "Bengaluru"
            }
            """;

        mockMvc.perform(post("/api/employees")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.name", is("Aarav Sharma")))
            .andExpect(jsonPath("$.status", is("ACTIVE")));

        Employee saved = repository.findAll().get(0);

        mockMvc.perform(get("/employees/" + saved.getId()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.department", is("Engineering")));

        String updatePayload = """
            {
              "name": "Aarav Sharma",
              "email": "aarav@company.com",
              "department": "Platform",
              "designation": "Senior Engineer",
              "salary": 115000,
              "status": "ON_LEAVE"
            }
            """;

        mockMvc.perform(put("/api/employees/" + saved.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(updatePayload))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.department", is("Platform")))
            .andExpect(jsonPath("$.status", is("ON_LEAVE")));

        mockMvc.perform(patch("/api/employees/" + saved.getId() + "/status")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"ACTIVE\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status", is("ACTIVE")));

        mockMvc.perform(delete("/employees/" + saved.getId()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id", is(saved.getId())));

        mockMvc.perform(get("/employees/" + saved.getId()))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error", is("Not Found")));
    }

    @Test
    void shouldValidateInvalidPayloadAndRejectDuplicateEmail() throws Exception {
        String invalidPayload = """
            {
              "name": "A",
              "department": "",
              "salary": -100,
              "email": "not-an-email"
            }
            """;

        mockMvc.perform(post("/api/employees")
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidPayload))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error", is("Validation Failed")))
            .andExpect(jsonPath("$.validationErrors.name").exists())
            .andExpect(jsonPath("$.validationErrors.department").exists())
            .andExpect(jsonPath("$.validationErrors.salary").exists())
            .andExpect(jsonPath("$.validationErrors.email").exists());

        repository.save(Employee.builder()
            .name("Priya Nair")
            .email("priya@company.com")
            .department("Product")
            .salary(120000)
            .build());

        String duplicatePayload = """
            {
              "name": "Another Priya",
              "email": "PRIYA@company.com",
              "department": "Design",
              "salary": 90000
            }
            """;

        mockMvc.perform(post("/api/employees")
                .contentType(MediaType.APPLICATION_JSON)
                .content(duplicatePayload))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.error", is("Conflict")));
    }

    @Test
    void shouldReturnPagedFilteredEmployeesAndStats() throws Exception {
        repository.save(Employee.builder()
            .name("Rohan Verma")
            .email("rohan@company.com")
            .department("Engineering")
            .salary(100000)
            .status("ACTIVE")
            .build());
        repository.save(Employee.builder()
            .name("Ananya Iyer")
            .email("ananya@company.com")
            .department("Design")
            .salary(80000)
            .status("ON_LEAVE")
            .build());

        mockMvc.perform(get("/api/employees/paged")
                .param("search", "rohan")
                .param("department", "Engineering")
                .param("page", "0")
                .param("size", "5"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content", hasSize(1)))
            .andExpect(jsonPath("$.content[0].name", is("Rohan Verma")));

        mockMvc.perform(get("/api/employees/stats"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalEmployees", is(2)))
            .andExpect(jsonPath("$.totalDepartments", is(2)))
            .andExpect(jsonPath("$.activeEmployees", is(1)))
            .andExpect(jsonPath("$.onLeaveEmployees", is(1)))
            .andExpect(jsonPath("$.departments", hasSize(2)));
    }
}
