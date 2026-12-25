# WorkSphere — Database Design (ER Diagram)

## Core & HR Entities
- **Core WorkSphere Tables:** `roles`, `users`, `teams`, `projects`, `tasks`
- **HR & Operations Tables:** `attendance`, `leave_requests`, `salaries`, `resignations`

## Design Rules Applied
- **One-to-One (Manager to Team):** Each team has exactly one assigned manager (`teams.manager_id` is unique).
- **One-to-Many (Project to Tasks & Single Ownership):** A project splits into multiple tasks, and each task has exactly one assignee (`tasks.assigned_to`).
- **Soft Delete (`is_active`):** Users are deactivated (`is_active = false`) instead of hard-deleted so historical tasks, leave records, and audit trails remain intact.

## ER Diagram

```mermaid
erDiagram
    ROLES ||--o{ USERS : "assigns"
    TEAMS ||--o{ USERS : "contains"
    USERS ||--o| TEAMS : "manages"
    TEAMS ||--o{ PROJECTS : "owns"
    PROJECTS ||--o{ TASKS : "contains"
    USERS ||--o{ TASKS : "assigned_to"
    USERS ||--o{ ATTENDANCE : "logs"
    USERS ||--o{ LEAVE_REQUESTS : "submits"
    USERS ||--o{ LEAVE_REQUESTS : "reviews"
    USERS ||--|| SALARIES : "has"
    USERS ||--o{ RESIGNATIONS : "files"

    ROLES {
        int role_id PK
        string role_name "ADMIN, MANAGER, EMPLOYEE"
    }

    USERS {
        int user_id PK
        string full_name
        string email "UNIQUE"
        string password_hash
        int role_id FK
        int team_id FK
        boolean is_active "Soft delete flag"
        timestamp created_at
    }

    TEAMS {
        int team_id PK
        string team_name
        int manager_id FK "UNIQUE - 1 Manager per Team"
        timestamp created_at
    }

    PROJECTS {
        int project_id PK
        string title
        string description
        int team_id FK
        string status "ACTIVE, COMPLETED, ON_HOLD"
        date due_date
    }

    TASKS {
        int task_id PK
        string title
        string description
        int project_id FK
        int assigned_to FK "Single owner"
        string status "TODO, IN_PROGRESS, DONE"
        string priority "LOW, MEDIUM, HIGH"
        date due_date
    }

    ATTENDANCE {
        int attendance_id PK
        int user_id FK
        date work_date
        string status "PRESENT, ABSENT, LATE"
    }

    LEAVE_REQUESTS {
        int leave_id PK
        int user_id FK
        int reviewer_id FK "Manager or Admin"
        date start_date
        date end_date
        string reason
        string status "PENDING, APPROVED, REJECTED"
    }

    SALARIES {
        int salary_id PK
        int user_id FK "UNIQUE"
        decimal base_amount
        string pay_cycle
        date last_updated
    }

    RESIGNATIONS {
        int resignation_id PK
        int user_id FK
        string reason
        date last_working_day
        string status "SUBMITTED, APPROVED, REJECTED"
    }