package com.worksphere.backend.service;

import com.worksphere.backend.dto.member.CreateMemberRequest;
import com.worksphere.backend.dto.member.MemberResponse;
import com.worksphere.backend.exception.ResourceNotFoundException;
import com.worksphere.backend.model.Role;
import com.worksphere.backend.model.TeamMember;
import com.worksphere.backend.repository.TeamMemberRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TeamMemberService {

    private final TeamMemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    public TeamMemberService(
            TeamMemberRepository memberRepository,
            PasswordEncoder passwordEncoder,
            AuditLogService auditLogService
    ) {
        this.memberRepository = memberRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> getMembersForUser(String email) {
        TeamMember current = memberRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        if (current.getRole() == Role.ADMIN) {
            return memberRepository.findByActiveTrueOrderByNameAsc().stream()
                    .map(MemberResponse::from)
                    .toList();
        }
        if (current.getRole() == Role.MANAGER) {
            return memberRepository
                    .findByActiveTrueAndRoleAndManagerIdOrderByNameAsc(Role.EMPLOYEE, current.getId())
                    .stream()
                    .map(MemberResponse::from)
                    .toList();
        }
        // Employees only see themselves
        return List.of(MemberResponse.from(current));
    }

    @Transactional
    public MemberResponse createMember(CreateMemberRequest req, String actorEmail) {
        TeamMember actor = memberRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + actorEmail));

        String normalizedEmail = req.email().trim().toLowerCase();
        if (memberRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email is already registered: " + normalizedEmail);
        }

        // Managers can only create EMPLOYEEs directly under themselves
        Role targetRole = (actor.getRole() == Role.MANAGER) ? Role.EMPLOYEE : req.role();

        TeamMember member = new TeamMember(
                req.name().trim(),
                normalizedEmail,
                passwordEncoder.encode(req.password()),
                targetRole,
                req.department().trim()
        );

        if (actor.getRole() == Role.MANAGER) {
            member.setManager(actor);
        } else if (req.managerId() != null) {
            TeamMember manager = memberRepository.findById(req.managerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found: " + req.managerId()));
            member.setManager(manager);
        }

        TeamMember saved = memberRepository.save(member);
        auditLogService.record(
                actorEmail,
                "CREATE",
                "TeamMember",
                saved.getId(),
                "Added " + saved.getRole() + ": " + saved.getEmail()
        );
        return MemberResponse.from(saved);
    }

    @Transactional
    public void deactivateMember(Long id, String actorEmail) {
        TeamMember member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team member not found: " + id));
        member.setActive(false);
        memberRepository.save(member);
        auditLogService.record(actorEmail, "DEACTIVATE", "TeamMember", id, "Deactivated " + member.getEmail());
    }
}