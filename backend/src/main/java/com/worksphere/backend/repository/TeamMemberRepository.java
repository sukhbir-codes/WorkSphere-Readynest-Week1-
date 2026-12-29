package com.worksphere.backend.repository;

import com.worksphere.backend.model.ApprovalStatus;
import com.worksphere.backend.model.Role;
import com.worksphere.backend.model.TeamMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TeamMemberRepository extends JpaRepository<TeamMember, Long> {
    Optional<TeamMember> findByEmail(String email);
    boolean existsByEmail(String email);
    List<TeamMember> findByActiveTrueOrderByNameAsc();
    List<TeamMember> findByActiveTrueAndApprovalStatusOrderByNameAsc(ApprovalStatus approvalStatus);
    List<TeamMember> findByActiveTrueAndApprovalStatusAndRoleAndManagerIdOrderByNameAsc(
            ApprovalStatus approvalStatus, Role role, Long managerId
    );
}