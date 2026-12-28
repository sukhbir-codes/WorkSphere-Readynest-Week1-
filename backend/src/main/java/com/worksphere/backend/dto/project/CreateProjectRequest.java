package com.worksphere.backend.dto.project;

import com.worksphere.backend.model.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateProjectRequest(
        @NotBlank @Size(max = 140) String name,
        String description,
        ProjectStatus status,
        Long ownerId
) {}

