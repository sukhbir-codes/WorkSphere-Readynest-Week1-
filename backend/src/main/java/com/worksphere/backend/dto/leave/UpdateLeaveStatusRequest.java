package com.worksphere.backend.dto.leave;

import com.worksphere.backend.model.LeaveStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateLeaveStatusRequest(@NotNull LeaveStatus status) {}

