package com.worksphere.backend.controller;

import com.worksphere.backend.dto.member.ApprovalRequest;
import com.worksphere.backend.dto.member.CreateMemberRequest;
import com.worksphere.backend.dto.member.MemberResponse;
import com.worksphere.backend.service.TeamMemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/members")
public class TeamMemberController {

    private final TeamMemberService memberService;

    public TeamMemberController(TeamMemberService memberService) {
        this.memberService = memberService;
    }

    @GetMapping
    public List<MemberResponse> getAllMembers(Authentication auth) {
        return memberService.getMembersForUser(auth.getName());
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public List<MemberResponse> getPendingMembers(Authentication auth) {
        return memberService.getPendingMembersForUser(auth.getName());
    }

    @PatchMapping("/{id}/approval")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<MemberResponse> reviewMember(
            @PathVariable Long id,
            @Valid @RequestBody ApprovalRequest req,
            Authentication auth
    ) {
        return ResponseEntity.ok(memberService.reviewMember(id, req.status(), auth.getName()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<MemberResponse> createMember(
            @Valid @RequestBody CreateMemberRequest req,
            Authentication auth
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(memberService.createMember(req, auth.getName()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deactivateMember(@PathVariable Long id, Authentication auth) {
        memberService.deactivateMember(id, auth.getName());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/manager")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<MemberResponse> assignManager(
            @PathVariable Long id,
            @RequestParam(required = false) Long managerId,
            Authentication auth
    ) {
        return ResponseEntity.ok(memberService.assignManager(id, managerId, auth.getName()));
    }
}