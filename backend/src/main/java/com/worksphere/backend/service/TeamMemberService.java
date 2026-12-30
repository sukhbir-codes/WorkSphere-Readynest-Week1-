package com.worksphere.backend.service;

import com.worksphere.backend.dto.member.CreateMemberRequest;
import com.worksphere.backend.dto.member.MemberResponse;
import com.worksphere.backend.exception.ResourceNotFoundException;
import com.worksphere.backend.model.ApprovalStatus;
import com.worksphere.backend.model.Role;
import com.worksphere.backend.model.TeamMember;
import com.worksphere.backend.repository.TeamMemberRepository;
import org.springframework.security.access.AccessDeniedException;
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
            return memberRepository
                    .findByActiveTrueAndApprovalStatusOrderByNameAsc(ApprovalStatus.APPROVED)
                    .stream()
                    .map(MemberResponse::from)
                    .toList();
        }
        if (current.getRole() == Role.MANAGER) {
            return memberRepository
                    .findByActiveTrueAndApprovalStatusAndRoleAndManagerIdOrderByNameAsc(
                            ApprovalStatus.APPROVED, Role.EMPLOYEE, current.getId()
                    )
                    .stream()
                    .map(MemberResponse::from)
                    .toList();
        }
        return List.of(MemberResponse.from(current));
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> getPendingMembersForUser(String email) {
        TeamMember current = memberRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        List<TeamMember> pending = memberRepository
                .findByActiveTrueAndApprovalStatusOrderByNameAsc(ApprovalStatus.PENDING);

        if (current.getRole() == Role.ADMIN) {
            return pending.stream().map(MemberResponse::from).toList();
        }
        if (current.getRole() == Role.MANAGER) {
            return pending.stream()
                    .filter(m -> m.getRole() == Role.EMPLOYEE)
                    .map(MemberResponse::from)
                    .toList();
        }
        return List.of();
    }

    @Transactional
    public MemberResponse reviewMember(Long id, ApprovalStatus status, String actorEmail) {
        if (status == ApprovalStatus.PENDING) {
            throw new IllegalArgumentException("Approval status must be APPROVED or REJECTED");
        }
        TeamMember actor = memberRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + actorEmail));

        TeamMember member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team member not found: " + id));

        if (actor.getRole() == Role.MANAGER && member.getRole() != Role.EMPLOYEE) {
            throw new AccessDeniedException("Managers can only approve or reject EMPLOYEE accounts");
        }

        member.setApprovalStatus(status);
        if (status == ApprovalStatus.REJECTED) {
            member.setActive(false);
        } else if (actor.getRole() == Role.MANAGER && member.getManager() == null) {
            member.setManager(actor);
        }

        TeamMember saved = memberRepository.save(member);
        auditLogService.record(
                actorEmail,
                "APPROVAL_" + status.name(),
                "TeamMember",
                id,
                "Marked " + member.getEmail() + " (" + member.getRole() + ") as " + status
        );
        return MemberResponse.from(saved);
    }

    @Transactional
    public MemberResponse createMember(CreateMemberRequest req, String actorEmail) {
        TeamMember actor = memberRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + actorEmail));

        String normalizedEmail = req.email().trim().toLowerCase();
        if (memberRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email is already registered: " + normalizedEmail);
        }

        Role targetRole = (actor.getRole() == Role.MANAGER) ? Role.EMPLOYEE : req.role();

        TeamMember member = new TeamMember(
                req.name().trim(),
                normalizedEmail,
                passwordEncoder.encode(req.password()),
                targetRole,
                req.department().trim()
        );
        member.setApprovalStatus(ApprovalStatus.APPROVED);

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

    @Transactional
    public MemberResponse assignManager(Long memberId, Long managerId, String actorEmail) {
        TeamMember actor = memberRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + actorEmail));

        TeamMember member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Team member not found: " + memberId));

        if (member.getRole() != Role.EMPLOYEE) {
            throw new IllegalArgumentException("Only EMPLOYEE accounts can be assigned to a manager");
        }

        if (actor.getRole() == Role.MANAGER) {
            if (member.getManager() != null && !member.getManager().getId().equals(actor.getId())) {
                throw new AccessDeniedException("Employee is already assigned to another manager");
            }
            member.setManager(actor);
        } else {
            if (managerId == null) {
                member.setManager(null);
            } else {
                TeamMember manager = memberRepository.findById(managerId)
                        .orElseThrow(() -> new ResourceNotFoundException("Manager not found: " + managerId));
                if (manager.getRole() != Role.MANAGER) {
                    throw new IllegalArgumentException("Selected user is not a MANAGER");
                }
                member.setManager(manager);
            }
        }

        TeamMember saved = memberRepository.save(member);
        auditLogService.record(
                actorEmail,
                "ASSIGN_MANAGER",
                "TeamMember",
                saved.getId(),
                "Assigned " + saved.getEmail() + " to manager " +
                        (saved.getManager() != null ? saved.getManager().getEmail() : "NONE")
        );
        return MemberResponse.from(saved);
    }
}