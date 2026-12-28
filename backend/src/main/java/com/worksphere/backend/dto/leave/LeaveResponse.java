package com.worksphere.backend.dto.leave;

import com.worksphere.backend.model.LeaveRequest;
import com.worksphere.backend.model.LeaveStatus;

import java.time.LocalDate;

public record LeaveResponse(
        Long id,
        Long memberId,
        String memberName,
        LocalDate startDate,
        LocalDate endDate,
        String reason,
        LeaveStatus status,
        String reviewedByName
) {
    public static LeaveResponse from(LeaveRequest l) {
        return new LeaveResponse(
                l.getId(),
                l.getMember().getId(),
                l.getMember().getName(),
                l.getStartDate(),
                l.getEndDate(),
                l.getReason(),
                l.getStatus(),
                l.getReviewedBy() != null ? l.getReviewedBy().getName() : null
        );
    }
}