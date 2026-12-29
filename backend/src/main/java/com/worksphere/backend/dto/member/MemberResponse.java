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
        boolean active,
        ApprovalStatus approvalStatus
) {
    public static MemberResponse from(TeamMember m) {
        return new MemberResponse(
                m.getId(),
                m.getName(),
                m.getEmail(),
                m.getRole(),
                m.getDepartment(),
                m.isActive(),
                m.getApprovalStatus()
        );
    }
}