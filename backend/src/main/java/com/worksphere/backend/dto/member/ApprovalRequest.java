package com.worksphere.backend.dto.member;

import com.worksphere.backend.model.ApprovalStatus;
import jakarta.validation.constraints.NotNull;

public record ApprovalRequest(@NotNull ApprovalStatus status) {}