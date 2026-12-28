package com.worksphere.backend.service;

import com.worksphere.backend.dto.member.MemberResponse;
import com.worksphere.backend.exception.ResourceNotFoundException;
import com.worksphere.backend.model.TeamMember;
import com.worksphere.backend.repository.TeamMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TeamMemberService {

    private final TeamMemberRepository memberRepository;
    private final AuditLogService auditLogService;

    public TeamMemberService(TeamMemberRepository memberRepository, AuditLogService auditLogService) {
        this.memberRepository = memberRepository;
        this.auditLogService = auditLogService;
    }

    public List<MemberResponse> getActiveMembers() {
        return memberRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(MemberResponse::from)
                .toList();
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