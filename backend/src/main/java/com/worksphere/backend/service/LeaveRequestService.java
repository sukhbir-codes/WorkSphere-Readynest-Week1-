package com.worksphere.backend.service;

import com.worksphere.backend.dto.leave.CreateLeaveRequest;
import com.worksphere.backend.dto.leave.LeaveResponse;
import com.worksphere.backend.exception.ResourceNotFoundException;
import com.worksphere.backend.model.LeaveRequest;
import com.worksphere.backend.model.LeaveStatus;
import com.worksphere.backend.model.Role;
import com.worksphere.backend.model.TeamMember;
import com.worksphere.backend.repository.LeaveRequestRepository;
import com.worksphere.backend.repository.TeamMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRepository;
    private final TeamMemberRepository memberRepository;
    private final AuditLogService auditLogService;

    public LeaveRequestService(
            LeaveRequestRepository leaveRepository,
            TeamMemberRepository memberRepository,
            AuditLogService auditLogService
    ) {
        this.leaveRepository = leaveRepository;
        this.memberRepository = memberRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<LeaveResponse> getLeaveRequests(String email) {
        TeamMember user = memberRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        List<LeaveRequest> list = (user.getRole() == Role.EMPLOYEE)
                ? leaveRepository.findByMemberIdOrderByCreatedAtDesc(user.getId())
                : leaveRepository.findAllByOrderByCreatedAtDesc();

        return list.stream().map(LeaveResponse::from).toList();
    }

    @Transactional
    public LeaveResponse submitLeave(CreateLeaveRequest request, String email) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException("End date cannot be before start date");
        }
        TeamMember member = memberRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        LeaveRequest leave = new LeaveRequest();
        leave.setMember(member);
        leave.setStartDate(request.startDate());
        leave.setEndDate(request.endDate());
        leave.setReason(request.reason());
        leave.setStatus(LeaveStatus.PENDING);

        LeaveRequest saved = leaveRepository.save(leave);
        auditLogService.record(email, "CREATE", "LeaveRequest", saved.getId(), "Submitted leave request");
        return LeaveResponse.from(saved);
    }

    @Transactional
    public LeaveResponse reviewLeave(Long id, LeaveStatus status, String reviewerEmail) {
        LeaveRequest leave = leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found: " + id));
        TeamMember reviewer = memberRepository.findByEmail(reviewerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found: " + reviewerEmail));

        leave.setStatus(status);
        leave.setReviewedBy(reviewer);
        LeaveRequest saved = leaveRepository.save(leave);
        auditLogService.record(reviewerEmail, "REVIEW_LEAVE", "LeaveRequest", id, "Marked as " + status);
        return LeaveResponse.from(saved);
    }
}