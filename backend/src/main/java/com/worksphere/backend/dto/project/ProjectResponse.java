package com.worksphere.backend.dto.project;

import com.worksphere.backend.model.Project;
import com.worksphere.backend.model.ProjectStatus;

public record ProjectResponse(
        Long id,
        String name,
        String description,
        ProjectStatus status,
        Long ownerId,
        String ownerName
) {
    public static ProjectResponse from(Project p) {
        return new ProjectResponse(
                p.getId(),
                p.getName(),
                p.getDescription(),
                p.getStatus(),
                p.getOwner() != null ? p.getOwner().getId() : null,
                p.getOwner() != null ? p.getOwner().getName() : null
        );
    }
}