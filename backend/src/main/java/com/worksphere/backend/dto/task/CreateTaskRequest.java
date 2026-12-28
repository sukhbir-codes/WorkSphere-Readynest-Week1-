package com.worksphere.backend.dto.task;

import com.worksphere.backend.model.Priority;
import com.worksphere.backend.model.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateTaskRequest(
        @NotBlank @Size(max = 160) String title,
        String description,
        TaskStatus status,
        Priority priority,
        LocalDate dueDate,
        Long projectId,
        Long assignedToId
) {}

