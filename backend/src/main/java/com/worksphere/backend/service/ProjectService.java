package com.worksphere.backend.service;

import com.worksphere.backend.dto.project.CreateProjectRequest;
import com.worksphere.backend.dto.project.ProjectResponse;
import com.worksphere.backend.exception.ResourceNotFoundException;
import com.worksphere.backend.model.Project;
import com.worksphere.backend.model.ProjectStatus;
import com.worksphere.backend.model.TeamMember;
import com.worksphere.backend.repository.ProjectRepository;
import com.worksphere.backend.repository.TeamMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final TeamMemberRepository memberRepository;
    private final AuditLogService auditLogService;

    public ProjectService(
            ProjectRepository projectRepository,
            TeamMemberRepository memberRepository,
            AuditLogService auditLogService
    ) {
        this.projectRepository = projectRepository;
        this.memberRepository = memberRepository;
        this.auditLogService = auditLogService;
    }
    @Transactional(readOnly = true)
    public List<ProjectResponse> getAllProjects() {
        return projectRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(ProjectResponse::from)
                .toList();
    }

    @Transactional
    public ProjectResponse createProject(CreateProjectRequest request, String actorEmail) {
        Project project = new Project();
        project.setName(request.name());
        project.setDescription(request.description());
        project.setStatus(request.status() != null ? request.status() : ProjectStatus.ACTIVE);

        if (request.ownerId() != null) {
            TeamMember owner = memberRepository.findById(request.ownerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + request.ownerId()));
            project.setOwner(owner);
        }

        Project saved = projectRepository.save(project);
        auditLogService.record(actorEmail, "CREATE", "Project", saved.getId(), "Created project: " + saved.getName());
        return ProjectResponse.from(saved);
    }

    @Transactional
    public void deleteProject(Long id, String actorEmail) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + id));
        projectRepository.delete(project);
        auditLogService.record(actorEmail, "DELETE", "Project", id, "Deleted project: " + project.getName());
    }
}