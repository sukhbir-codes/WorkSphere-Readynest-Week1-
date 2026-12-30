package com.worksphere.backend.dto.member;

import com.worksphere.backend.model.ApprovalStatus;
import com.worksphere.backend.model.Role;
import com.worksphere.backend.model.TeamMember;

public record MemberResponse(
        Long id,
        String name,
        String email,
        Role role,
        String department,
        ApprovalStatus approvalStatus,
        Long managerId
) {
    public static MemberResponse from(TeamMember m) {
        return new MemberResponse(
                m.getId(),
                m.getName(),
                m.getEmail(),
                m.getRole(),
                m.getDepartment(),
                m.getApprovalStatus(),
                m.getManager() != null ? m.getManager().getId() : null
        );
    }
}