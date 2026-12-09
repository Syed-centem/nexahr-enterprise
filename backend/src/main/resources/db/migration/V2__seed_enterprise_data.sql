-- NexaHR Enterprise: Seed Data (Roles, Permissions, Org, Employees starting at 101, Users, Attendance, Leave, Payroll)
-- Demo Password for all seeded accounts: NexaHR@2026

-- 1. Organization Master Data
INSERT INTO departments (department_id, department_name) VALUES
(1, 'Engineering'),
(2, 'Human Resources'),
(3, 'Product & Design'),
(4, 'Finance & Operations');

INSERT INTO designations (designation_id, designation_name) VALUES
(1, 'Chief Technology Officer'),
(2, 'Engineering Manager'),
(3, 'Senior Software Engineer'),
(4, 'HR Business Partner'),
(5, 'Product Designer'),
(6, 'System Administrator');

INSERT INTO office_locations (location_id, location_name, address) VALUES
(1, 'Bengaluru HQ', 'Outer Ring Road, Bellandur, Bengaluru 560103'),
(2, 'Hyderabad Tech Hub', 'HITEC City, Madhapur, Hyderabad 500081'),
(3, 'Mumbai Corporate', 'Bandra Kurla Complex, Mumbai 400051');

-- 2. Shifts
INSERT INTO shifts (shift_id, shift_name, start_time, end_time, grace_minutes) VALUES
(1, 'General Shift', '09:00:00', '18:00:00', 10),
(2, 'Morning Shift', '06:00:00', '15:00:00', 10),
(3, 'Night Shift', '21:00:00', '06:00:00', 15);

-- 3. Employees (seeded starting at 101; inserted in topological order for manager_id FK)
INSERT INTO employees (employee_id, employee_code, first_name, last_name, phone, department_id, designation_id, location_id, shift_id, manager_id, employment_type, joining_date, status) VALUES
(106, 'EMP006', 'Vikram', 'Rathore', '+91-98450-10006', 4, 6, 1, 1, NULL, 'FULL_TIME', '2021-01-10', 'ACTIVE'),
(102, 'EMP002', 'Meera', 'Nair', '+91-98450-10002', 1, 2, 1, 1, 106, 'FULL_TIME', '2022-03-15', 'ACTIVE'),
(103, 'EMP003', 'Kavya', 'Iyer', '+91-98450-10003', 2, 4, 1, 1, 106, 'FULL_TIME', '2022-06-01', 'ACTIVE'),
(101, 'EMP001', 'Anjali', 'Sharma', '+91-98450-10001', 1, 3, 1, 1, 102, 'FULL_TIME', '2023-02-01', 'ACTIVE'),
(104, 'EMP004', 'Arjun', 'Mehta', '+91-98450-10004', 1, 3, 2, 2, 102, 'FULL_TIME', '2023-08-14', 'ACTIVE'),
(105, 'EMP005', 'Kiran', 'Deshmukh', '+91-98450-10005', 3, 5, 3, 1, 102, 'FULL_TIME', '2024-01-08', 'ACTIVE');

ALTER TABLE employees AUTO_INCREMENT = 107;

-- 4. Identity & Access (Users, Roles, Permissions)
-- BCrypt hash for 'NexaHR@2026'
INSERT INTO users (user_id, employee_id, email, password_hash, status) VALUES
(1, 101, 'anjali@hrms.com', '$2a$10$jKVjiVczz3pjx4pExLMUUuNQnffUGlHCr951K5CMhFSPUmhtoA7Ge', 'ACTIVE'),
(2, 102, 'meera@hrms.com',  '$2a$10$jKVjiVczz3pjx4pExLMUUuNQnffUGlHCr951K5CMhFSPUmhtoA7Ge', 'ACTIVE'),
(3, 103, 'kavya@hrms.com',  '$2a$10$jKVjiVczz3pjx4pExLMUUuNQnffUGlHCr951K5CMhFSPUmhtoA7Ge', 'ACTIVE'),
(4, 104, 'arjun@hrms.com',  '$2a$10$jKVjiVczz3pjx4pExLMUUuNQnffUGlHCr951K5CMhFSPUmhtoA7Ge', 'ACTIVE'),
(5, 105, 'kiran@hrms.com',  '$2a$10$jKVjiVczz3pjx4pExLMUUuNQnffUGlHCr951K5CMhFSPUmhtoA7Ge', 'ACTIVE'),
(6, 106, 'admin@hrms.com',  '$2a$10$jKVjiVczz3pjx4pExLMUUuNQnffUGlHCr951K5CMhFSPUmhtoA7Ge', 'ACTIVE');

INSERT INTO roles (role_id, role_name) VALUES
(1, 'EMPLOYEE'),
(2, 'MANAGER'),
(3, 'HR'),
(4, 'ADMIN');

INSERT INTO permissions (permission_id, permission_code) VALUES
(1, 'PROFILE_VIEW_SELF'),
(2, 'PROFILE_UPDATE_SELF'),
(3, 'ATTENDANCE_MARK'),
(4, 'LEAVE_APPLY'),
(5, 'TEAM_VIEW'),
(6, 'LEAVE_REVIEW_TEAM'),
(7, 'EMPLOYEE_CREATE'),
(8, 'EMPLOYEE_UPDATE'),
(9, 'SALARY_MANAGE'),
(10, 'ROLE_MANAGE');

INSERT INTO user_roles (user_id, role_id) VALUES
(1, 1),
(2, 2),
(3, 3),
(4, 1),
(5, 1),
(6, 4);

-- EMPLOYEE permissions (1..4)
INSERT INTO role_permissions (role_id, permission_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4),
-- MANAGER permissions (1..6)
(2, 1), (2, 2), (2, 3), (2, 4), (2, 5), (2, 6),
-- HR permissions (1..5, 7..9)
(3, 1), (3, 2), (3, 3), (3, 4), (3, 5), (3, 7), (3, 8), (3, 9),
-- ADMIN permissions (1..10)
(4, 1), (4, 2), (4, 3), (4, 4), (4, 5), (4, 6), (4, 7), (4, 8), (4, 9), (4, 10);

-- 5. Leave Types & Balances (2026)
INSERT INTO leave_types (leave_type_id, leave_name, days_per_year, is_paid) VALUES
(1, 'Casual Leave', 12.00, TRUE),
(2, 'Sick Leave', 10.00, TRUE),
(3, 'Unpaid Leave', 0.00, FALSE);

INSERT INTO leave_balances (employee_id, leave_type_id, balance_year, allocated_days, used_days) VALUES
(101, 1, 2026, 12.00, 2.00), (101, 2, 2026, 10.00, 1.00), (101, 3, 2026, 0.00, 0.00),
(102, 1, 2026, 12.00, 1.00), (102, 2, 2026, 10.00, 0.00), (102, 3, 2026, 0.00, 0.00),
(103, 1, 2026, 12.00, 3.00), (103, 2, 2026, 10.00, 0.00), (103, 3, 2026, 0.00, 0.00),
(104, 1, 2026, 12.00, 1.00), (104, 2, 2026, 10.00, 2.00), (104, 3, 2026, 0.00, 1.00),
(105, 1, 2026, 12.00, 0.00), (105, 2, 2026, 10.00, 1.00), (105, 3, 2026, 0.00, 0.00),
(106, 1, 2026, 12.00, 0.00), (106, 2, 2026, 10.00, 0.00), (106, 3, 2026, 0.00, 0.00);

-- 6. Leave Requests
INSERT INTO leave_requests (employee_id, leave_type_id, start_date, end_date, total_days, reason, status, reviewed_by) VALUES
(101, 1, '2026-11-12', '2026-11-13', 2.00, 'Family function in Pune', 'APPROVED', 102),
(101, 2, '2026-12-03', '2026-12-03', 1.00, 'Migraine & doctor visit', 'APPROVED', 102),
(101, 1, '2026-12-21', '2026-12-23', 3.00, 'Year-end family travel', 'PENDING', NULL),
(104, 1, '2026-12-18', '2026-12-19', 2.00, 'Personal errands in Hyderabad', 'PENDING', NULL),
(105, 2, '2026-12-04', '2026-12-04', 1.00, 'Dental appointment', 'APPROVED', 102);

-- 7. Attendance & Timesheets (December 2026)
INSERT INTO attendance_records (employee_id, attendance_date, check_in, check_out, status, overtime_minutes) VALUES
(101, '2026-12-01', '2026-12-01 08:56:00', '2026-12-01 18:45:00', 'PRESENT', 45),
(101, '2026-12-02', '2026-12-02 09:18:00', '2026-12-02 18:10:00', 'LATE', 10),
(101, '2026-12-03', NULL, NULL, 'ON_LEAVE', 0),
(101, '2026-12-04', '2026-12-04 08:59:00', '2026-12-04 19:00:00', 'PRESENT', 60),
(101, '2026-12-07', '2026-12-07 09:04:00', '2026-12-07 18:30:00', 'PRESENT', 30),
(101, '2026-12-08', '2026-12-08 09:01:00', '2026-12-08 18:15:00', 'PRESENT', 15),
(102, '2026-12-01', '2026-12-01 08:50:00', '2026-12-01 18:30:00', 'PRESENT', 30),
(102, '2026-12-02', '2026-12-02 08:55:00', '2026-12-02 18:20:00', 'PRESENT', 20),
(102, '2026-12-04', '2026-12-04 09:02:00', '2026-12-04 18:05:00', 'PRESENT', 5),
(102, '2026-12-07', '2026-12-07 08:58:00', '2026-12-07 18:40:00', 'PRESENT', 40),
(102, '2026-12-08', '2026-12-08 09:00:00', '2026-12-08 18:00:00', 'PRESENT', 0),
(103, '2026-12-01', '2026-12-01 09:03:00', '2026-12-01 18:05:00', 'PRESENT', 5),
(103, '2026-12-02', '2026-12-02 09:05:00', '2026-12-02 18:10:00', 'PRESENT', 10),
(103, '2026-12-07', '2026-12-07 09:15:00', '2026-12-07 18:00:00', 'LATE', 0),
(104, '2026-12-01', '2026-12-01 05:55:00', '2026-12-01 15:45:00', 'PRESENT', 45),
(104, '2026-12-02', '2026-12-02 06:05:00', '2026-12-02 15:10:00', 'PRESENT', 10),
(104, '2026-12-07', '2026-12-07 06:22:00', '2026-12-07 15:30:00', 'LATE', 30),
(105, '2026-12-01', '2026-12-01 09:00:00', '2026-12-01 18:15:00', 'PRESENT', 15),
(105, '2026-12-04', NULL, NULL, 'ON_LEAVE', 0),
(105, '2026-12-07', '2026-12-07 09:08:00', '2026-12-07 18:25:00', 'PRESENT', 25);

INSERT INTO timesheets (employee_id, work_date, task_description, hours_worked, status, reviewed_by) VALUES
(101, '2026-12-07', 'Implemented RBAC permission caching & Flyway schema verification', 8.50, 'APPROVED', 102),
(101, '2026-12-08', 'Built Payroll BigDecimal engine and PDF Payslip API endpoint', 8.25, 'SUBMITTED', NULL),
(104, '2026-12-07', 'Optimized attendance query indexes and shift grace calculations', 8.50, 'SUBMITTED', NULL),
(105, '2026-12-07', 'Redesigned Employee 360 drawer and Org Chart hierarchy connectors', 8.00, 'APPROVED', 102);

-- 8. Compensation & Historical Payroll
INSERT INTO employee_salaries (employee_id, basic_salary, house_allowance, travel_allowance, pf_deduction, insurance_deduction) VALUES
(101, 75000.00, 30000.00, 8000.00, 4500.00, 2200.00),
(102, 110000.00, 44000.00, 12000.00, 6600.00, 3000.00),
(103, 68000.00, 27200.00, 6000.00, 4080.00, 2200.00),
(104, 72000.00, 28800.00, 8000.00, 4320.00, 2200.00),
(105, 65000.00, 26000.00, 6000.00, 3900.00, 2000.00),
(106, 160000.00, 64000.00, 16000.00, 9600.00, 4000.00);

INSERT INTO payroll_records (employee_id, payroll_month, basic_salary, allowance_amount, incentive_amount, overtime_amount, tax_amount, pf_amount, insurance_amount, loan_amount, unpaid_leave_amount, gross_salary, total_deductions, net_salary, status, paid_at) VALUES
(101, '2026-11-01', 75000.00, 38000.00, 5000.00, 1250.00, 9500.00, 4500.00, 2200.00, 0.00, 0.00, 119250.00, 16200.00, 103050.00, 'PAID', '2026-11-30 18:00:00'),
(102, '2026-11-01', 110000.00, 56000.00, 10000.00, 0.00, 18500.00, 6600.00, 3000.00, 0.00, 0.00, 176000.00, 28100.00, 147900.00, 'PAID', '2026-11-30 18:00:00'),
(103, '2026-11-01', 68000.00, 33200.00, 3000.00, 0.00, 7200.00, 4080.00, 2200.00, 0.00, 0.00, 104200.00, 13480.00, 90720.00, 'PAID', '2026-11-30 18:00:00'),
(104, '2026-11-01', 72000.00, 36800.00, 4000.00, 1800.00, 8800.00, 4320.00, 2200.00, 0.00, 2400.00, 114600.00, 17720.00, 96880.00, 'PAID', '2026-11-30 18:00:00'),
(105, '2026-11-01', 65000.00, 32000.00, 2500.00, 600.00, 6500.00, 3900.00, 2000.00, 0.00, 0.00, 100100.00, 12400.00, 87700.00, 'PAID', '2026-11-30 18:00:00'),
(106, '2026-11-01', 160000.00, 80000.00, 15000.00, 0.00, 34000.00, 9600.00, 4000.00, 0.00, 0.00, 255000.00, 47600.00, 207400.00, 'PAID', '2026-11-30 18:00:00');
