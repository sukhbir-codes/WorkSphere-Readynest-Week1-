package com.worksphere.backend.dto.task;

import com.worksphere.backend.model.TaskStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateTaskStatusRequest(@NotNull TaskStatus status) {}

