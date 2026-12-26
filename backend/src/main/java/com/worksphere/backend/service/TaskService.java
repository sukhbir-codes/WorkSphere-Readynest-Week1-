package com.worksphere.backend.service; // keep your existing package line

import com.worksphere.backend.model.Task;
import com.worksphere.backend.repository.TaskRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    // Seed 3 starter tasks only if the database table is completely empty
    @PostConstruct
    public void seedDatabaseIfEmpty() {
        if (taskRepository.count() == 0) {
            taskRepository.saveAll(List.of(
                new Task("Design ER Diagram", "Finalize WorkSphere relational schema", "DONE", "HIGH", "Sukhbir Singh", "2026-12-25"),
                new Task("Build Spring Boot REST API", "Connect JPA and Neon PostgreSQL", "IN_PROGRESS", "HIGH", "Sukhbir Singh", "2026-12-27"),
                new Task("Build React Kanban UI", "Wire frontend to live backend API", "TODO", "MEDIUM", "Sukhbir Singh", "2026-12-28")
            ));
        }
    }

    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    public Task createTask(Task task) {
        if (task.getTitle() == null || task.getTitle().isBlank()) {
            throw new IllegalArgumentException("Task title is required");
        }
        if (task.getStatus() == null || task.getStatus().isBlank()) {
            task.setStatus("TODO");
        }
        if (task.getPriority() == null || task.getPriority().isBlank()) {
            task.setPriority("MEDIUM");
        }
        return taskRepository.save(task);
    }
}