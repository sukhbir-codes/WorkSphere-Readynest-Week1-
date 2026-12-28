package com.worksphere.backend.service;

import com.worksphere.backend.dto.task.CreateTaskRequest;
import com.worksphere.backend.dto.task.TaskResponse;
import com.worksphere.backend.exception.ResourceNotFoundException;
import com.worksphere.backend.model.*;
import com.worksphere.backend.repository.ProjectRepository;
import com.worksphere.backend.repository.TaskRepository;
import com.worksphere.backend.repository.TeamMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final TeamMemberRepository memberRepository;
    private final AuditLogService auditLogService;

    public TaskService(
            TaskRepository taskRepository,
            ProjectRepository projectRepository,
            TeamMemberRepository memberRepository,
            AuditLogService auditLogService
    ) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.memberRepository = memberRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasksForUser(String email) {
        TeamMember user = memberRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        List<Task> tasks = (user.getRole() == Role.EMPLOYEE)
                ? taskRepository.findByAssignedToIdOrderByCreatedAtDesc(user.getId())
                : taskRepository.findAllByOrderByCreatedAtDesc();

        return tasks.stream().map(TaskResponse::from).toList();
    }

    @Transactional
    public TaskResponse createTask(CreateTaskRequest request, String actorEmail) {
        Task task = new Task();
        task.setTitle(request.title());
        task.setDescription(request.description());
        task.setStatus(request.status() != null ? request.status() : TaskStatus.TODO);
        task.setPriority(request.priority() != null ? request.priority() : Priority.MEDIUM);
        task.setDueDate(request.dueDate());

        if (request.projectId() != null) {
            Project project = projectRepository.findById(request.projectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + request.projectId()));
            task.setProject(project);
        }

        if (request.assignedToId() != null) {
            TeamMember assignee = memberRepository.findById(request.assignedToId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found: " + request.assignedToId()));
            task.setAssignedTo(assignee);
        }

        Task saved = taskRepository.save(task);
        auditLogService.record(actorEmail, "CREATE", "Task", saved.getId(), "Created task: " + saved.getTitle());
        return TaskResponse.from(saved);
    }

    @Transactional
    public TaskResponse updateStatus(Long id, TaskStatus status, String actorEmail) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + id));
        task.setStatus(status);
        Task saved = taskRepository.save(task);
        auditLogService.record(actorEmail, "UPDATE_STATUS", "Task", id, "Status changed to " + status);
        return TaskResponse.from(saved);
    }

    @Transactional
    public void deleteTask(Long id, String actorEmail) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + id));
        taskRepository.delete(task);
        auditLogService.record(actorEmail, "DELETE", "Task", id, "Deleted task: " + task.getTitle());
    }
}