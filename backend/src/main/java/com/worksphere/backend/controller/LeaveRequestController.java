package com.worksphere.backend.controller;

import com.worksphere.backend.dto.leave.CreateLeaveRequest;
import com.worksphere.backend.dto.leave.LeaveResponse;
import com.worksphere.backend.dto.leave.UpdateLeaveStatusRequest;
import com.worksphere.backend.service.LeaveRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
public class LeaveRequestController {

    private final LeaveRequestService leaveService;

    public LeaveRequestController(LeaveRequestService leaveService) {
        this.leaveService = leaveService;
    }

    @GetMapping
    public List<LeaveResponse> getLeaves(Authentication auth) {
        return leaveService.getLeaveRequests(auth.getName());
    }

    @PostMapping
    public ResponseEntity<LeaveResponse> submit(@Valid @RequestBody CreateLeaveRequest req, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(leaveService.submitLeave(req, auth.getName()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<LeaveResponse> review(
            @PathVariable Long id,
            @Valid @RequestBody UpdateLeaveStatusRequest req,
            Authentication auth
    ) {
        return ResponseEntity.ok(leaveService.reviewLeave(id, req.status(), auth.getName()));
    }
}