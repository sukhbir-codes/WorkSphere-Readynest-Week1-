package com.worksphere.backend.repository;

import com.worksphere.backend.model.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    List<LeaveRequest> findByMemberIdOrderByCreatedAtDesc(Long memberId);
    List<LeaveRequest> findAllByOrderByCreatedAtDesc();
}