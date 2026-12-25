# WorkSphere — UI Wireframes (Low-Fidelity)

Low-fidelity structural blueprints for the four primary WorkSphere screens, covering core project/task workflows and HR modules (Attendance, Leave, Salary, Resignation).

## 1. Login Page
```text
+------------------------------------------------------------------+
|                        WORKSPHERE                                |
|             Enterprise Project & Task Management                 |
|                                                                  |
|            +----------------------------------------+            |
|            |              Sign In                   |            |
|            |                                        |            |
|            |  Email                                 |            |
|            |  [ name@company.com                 ]  |            |
|            |                                        |            |
|            |  Password                              |            |
|            |  [ ••••••••••••                     ]  |            |
|            |                                        |            |
|            |  Demo Role Preview (Prototype)         |            |
|            |  ( ) Admin   (•) Manager   ( ) Employee|            |
|            |                                        |            |
|            |  [            Sign In               ]  |            |
|            +----------------------------------------+            |
+------------------------------------------------------------------+
```
## 2. Admin Dashboard
```text
+------------------------------------------------------------------+
| WorkSphere          [Search...]         [Role: Admin]  [Logout]  |
+----------------+-------------------------------------------------+
|                |  KPI Summary                                    |
| > Dashboard    |  [Total Users: 48] [Teams: 6] [Active Proj: 14] |
| - Users & Roles|-------------------------------------------------|
| - Teams        |  Pending Approvals (Manager Leaves / Offboard)  |
| - Projects     |  +-------------------------------------------+  |
| - Leave Req    |  | Name        | Type        | Action        |  |
| - Resignations |  | R. Verma    | Leave (2d)  | [Approve][No] |  |
| - Reports      |  | S. Patel    | Resignation | [Review]      |  |
|                |  +-------------------------------------------+  |
|                |                                                 |
|                |  System-Wide Projects Overview                  |
|                |  +-------------------------------------------+  |
|                |  | Team Alpha | 5 Projects | 82% Complete    |  |
|                |  | Team Beta  | 4 Projects | 60% Complete    |  |
|                |  +-------------------------------------------+  |
+----------------+-------------------------------------------------+
```

## 3. Manager Dashboard
```text
+------------------------------------------------------------------+
| WorkSphere          [Search...]        [Role: Manager] [Logout]  |
+----------------+-------------------------------------------------+
|                |  Team KPIs                                      |
| > Dashboard    |  [Active Proj: 4] [Open Tasks: 12] [Done: 8]    |
| - My Team      |-------------------------------------------------+
| - Projects     |  Team Kanban Board               [+ New Task]   |
| - Tasks        |  +------------+  +--------------+  +----------+ |
| - Attendance   |  |   TO DO    |  | IN PROGRESS  |  |   DONE   | |
| - Leave Req    |  | [Task A]   |  | [Task C]     |  | [Task E] | |
| - My Salary    |  | [Task B]   |  | [Task D]     |  |          | |
|                |  +------------+  +--------------+  +----------+ |
|                |-------------------------------------------------|
|                |  Employee Leave Requests (My Team Only)         |
|                |  [A. Kumar — 1 Day Sick Leave]   [Approve] [No] |
+----------------+-------------------------------------------------+
```

## 4. Employee Dashboard
```text
+------------------------------------------------------------------+
| WorkSphere          [Search...]       [Role: Employee] [Logout]  |
+----------------+-------------------------------------------------+
|                |  My Overview                                    |
| > Dashboard    |  [Assigned: 5] [In Progress: 2] [Completed: 3]  |
| - My Tasks     |-------------------------------------------------|
| - Attendance   |  My Task Kanban Board                           |
| - Leave Req    |  +------------+  +--------------+  +----------+ |
| - My Salary    |  |   TO DO    |  | IN PROGRESS  |  |   DONE   | |
| - Resignation  |  | [API Doc]  |  | [Login UI]   |  | [DB Map] | |
|                |  +------------+  +--------------+  +----------+ |
|                |-------------------------------------------------|
|                |  Quick Actions                                  |
|                |  [Log Attendance Today]  [Request Leave]        |
|                |  [View Salary Slip]      [Submit Resignation]   |
+----------------+-------------------------------------------------+
```