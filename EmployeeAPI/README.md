# PeoplePulse — Full-Stack Employee Management System

A full-stack Employee Management System built with **Spring Boot 4 (Java 24)** + **Spring Data JPA** + **MySQL / H2** and a modern **React + Vite** dashboard.

## What Was Fixed & Upgraded

1. **Controller & Service Alignment (`EmployeeController.java`)**
   - Fixed mismatched `service.getAllEmployees()` call and `void` return in `deleteEmployee(int id)`.
   - Added `@Valid` request validation on `POST` and `PUT` endpoints.
   - Exposed full REST endpoints under both `/employees` and `/api/employees`:
     - `GET /api/employees` — list/filter employees (`search`, `department`, `status`)
     - `GET /api/employees/paged` — paginated, sortable, filterable list (`page`, `size`, `sortBy`, `sortDir`)
     - `GET /api/employees/stats` — KPI totals and per-department breakdown
     - `GET /api/employees/departments` — distinct department list
     - `GET /api/employees/{id}` — single employee lookup
     - `POST /api/employees` — create employee (`201 Created`)
     - `PUT /api/employees/{id}` — update employee (`200 OK`)
     - `PATCH /api/employees/{id}/status` — quick status update (`ACTIVE`, `ON_LEAVE`, `INACTIVE`)
     - `DELETE /api/employees/{id}` — delete employee (`200 OK` JSON response)

2. **Jackson 3 & Exception Handling (`Employee.java`, `GlobalExceptionHandler.java`)**
   - Added `@JsonCreator` on the no-arg constructor so Jackson 3 deserializes payloads without failing on omitted primitive `id`.
   - Added `DuplicateResourceException` (`409 Conflict`) for duplicate emails plus `DataIntegrityViolationException`, `HttpRequestMethodNotSupportedException`, `IllegalArgumentException`, and `NoResourceFoundException` handlers.

3. **Database & Startup (`application.properties`, `application-h2.properties`, `DataSeeder.java`)**
   - Added safe defaults for `${DB_USERNAME:root}` and `${DB_PASSWORD:}` and `createDatabaseIfNotExist=true` for MySQL.
   - Added an optional `h2` Spring profile (`application-h2.properties`) for instant local runs without needing MySQL.
   - Added `DataSeeder` to automatically populate sample employees when the database is empty.

4. **Full-Stack React Dashboard (`frontend/`)**
   - Workforce KPI cards, interactive department breakdown, live search/filter/sort/pagination, Add/Edit modal with server-side validation error display, Employee Detail drawer with quick status switcher, Delete confirmation modal, CSV export, Light/Dark theme, and INR/USD currency switcher.
   - Built into `src/main/resources/static` so Spring Boot serves the full app at `http://localhost:8080`.

---

## How to Run

### Option 1: One-Click Run with Embedded H2 Database (Zero DB Setup)
```powershell
.\start.ps1 -Profile h2
```
Then open: **http://localhost:8080**

### Option 2: Run with MySQL
Make sure MySQL is running on `localhost:3306` (database `employee_db` is auto-created if permitted):
```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
.\start.ps1 -Profile mysql
```

### Option 3: Frontend Development Mode (Hot Reload)
In terminal 1 (Backend on port `8080`):
```powershell
.\start.ps1 -Profile h2
```
In terminal 2 (Frontend Vite dev server on port `5173`):
```powershell
cd frontend
npm run dev
```
Open: **http://localhost:5173**

To rebuild the frontend bundle into Spring Boot static resources:
```powershell
cd frontend
npm run build
```

### Run Backend Tests
```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-24'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
mvn test
```
