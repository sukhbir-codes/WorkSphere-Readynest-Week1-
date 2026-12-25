# WorkSphere — Enterprise Project & Task Management System
*Project Planning Document*

## Tech Stack
- **Frontend:** React.js (Vite) + Tailwind CSS — builds the responsive Login page, dashboards, and Kanban board.
- **Backend:** Java 21 + Spring Boot (Maven) — powers REST APIs, business logic, and layered architecture (Controller → Service → Repository).
- **Security & Auth:** Spring Security + JWT (JSON Web Tokens) — handles login authentication and enforces role-based access control (Admin, Manager, Employee).
- **Database & ORM:** PostgreSQL + Spring Data JPA (Hibernate) — provides persistent relational storage with strict integrity.
- **Tools & Testing:** VS Code / IntelliJ IDEA, Postman (API & status-code testing), Swagger (API documentation), Git & GitHub.
- **Deployment:** Vercel (Frontend) and Render / Railway (Spring Boot backend + PostgreSQL database).

## 1. Problem Statement
Modern organizations frequently rely on fragmented communication tools—such as chat groups, emails, and manual spreadsheets—to assign work, track progress, and maintain employee records. This creates ambiguity around task ownership, missed deadlines, duplicated effort, and poor visibility for leadership. **WorkSphere** centralizes project management, task assignment, progress tracking, HR workflows, and role-based access into a single platform so every team member knows what they are responsible for, while management maintains an auditable, real-time record of execution.

## 2. User Roles & Access Control (RBAC)
WorkSphere implements Role-Based Access Control (RBAC) across three hierarchical roles:

- **Admin (System Authority):** Highest-level access across the entire organization. Manages user accounts (Managers and Employees), creates and configures teams, oversees all projects and tasks, approves high-level requests (e.g., Manager leaves), and views system-wide reports.
- **Manager (Team Authority):** Manages assigned team(s) and their members. Creates projects and assigns tasks, monitors individual and team progress via dashboards/Kanban boards, reviews and approves work updates, and reviews Employee leave and attendance requests. Restricted strictly to their assigned team(s).
- **Employee (Individual Contributor):** Access limited strictly to their own account and assigned work. Views assigned tasks, deadlines, and salary details; updates task statuses across the Kanban workflow (`To Do` → `In Progress` → `Done`); logs attendance; submits leave requests; and files resignation requests if needed.

## 3. Feature List
- **Authentication & Security:** Secure login with role-based dashboard redirection (JWT + Spring Security).
- **Role-Based Dashboards:** Dedicated views for Admin, Manager, and Employee displaying key metrics (Active Projects, Open Tasks, Completed Tasks).
- **Team & Project Management:** Admin/Manager creation and management of teams, projects, and member assignments.
- **Task Management & Kanban Board:** Full task lifecycle tracking (`To Do`, `In Progress`, `Done`) with priorities, due dates, and assignees.
- **Reports & Audit Visibility:** Summary metrics tracking team performance and project completion rates.
- **Attendance & Leave Management:** Attendance logging and leave request/approval workflows (Employee → Manager; Manager → Admin).
- **Salary Overview:** Read-only salary and payroll view for employees.
- **Resignation & Offboarding:** Formal resignation submission and tracking workflow.

## 4. User Stories

### Admin
- As an Admin, I want to create and manage user accounts, roles, and teams, so that every employee operates with the correct permissions and team structure.
- As an Admin, I want to view system-wide project and task reports across all teams, so that I can identify bottlenecks and maintain organizational accountability.

### Manager
- As a Manager, I want to create projects and assign tasks with clear deadlines to my team members, so that there is clear ownership for each deliverable.
- As a Manager, I want to monitor my team's Kanban board and review task status updates, so that I can track progress in real time and approve completed work without constant manual follow-ups.

### Employee
- As an Employee, I want to view all tasks assigned to me along with their priorities and due dates, so that I can plan my daily work efficiently.
- As an Employee, I want to update my task status from `To Do` to `In Progress` to `Done`, so that my Manager always has an accurate record of my progress.